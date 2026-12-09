---
id: 61
slug: spring-data-jpa-bootstrap-mode
title: "BootstrapMode in Spring Data JPA"
summary: "`DEFAULT`는 보통 기동 중, `LAZY`는 첫 사용 때, `DEFERRED`는 컨텍스트 갱신 시점에 저장소를 검증함"
tags:
  - technology
  - spring
  - java
  - spring-data-jpa
  - startup
  - bootstrap
created: 2026-04-20
updated: 2026-12-07
---

# BootstrapMode in Spring Data JPA

`User` 엔티티의 `email`을 저장소 JPQL에 `u.emali`로 잘못 적었다. 저장소를 스캔해 등록하는 과정은 같아도, 인스턴스를 만들고 쿼리를 검증하는 시점은 모드마다 다르다. `DEFAULT`는 보통 기동 중에, `LAZY`는 첫 호출 때 오류가 드러난다. `DEFERRED`는 먼저 호출되지 않은 저장소까지 컨텍스트 갱신 때 검증하므로 첫 사용자 요청 전에 오타를 발견할 수 있다.

## 1. 저장소 초기화가 기동 시간에 영향을 주는 이유

Spring Data는 저장소 인터페이스를 스캔해 빈 정의를 등록한다. 실제 저장소를 인스턴스화할 때에는 `EntityManager`를 통해 엔티티 메타데이터를 분석하고 선언한 쿼리를 검증할 수 있다. 저장소가 많거나 `EntityManagerFactory`를 만드는 데 오래 걸리면 이 과정이 다른 빈의 초기화까지 기다리게 할 수 있다.

## 2. 잘못된 저장소가 처음 드러나는 시점

| 모드 <!-- row-header --> | 클라이언트가 준비될 때 | 저장소를 먼저 사용하는 코드가 없다면 |
| --- | --- | --- |
| `DEFAULT` | 일반적으로 저장소를 즉시 초기화한다. 명시적 `@Lazy`도 즉시 인스턴스가 필요한 빈이 있으면 초기화가 필요하다. | 컨텍스트 기동 중 오타가 드러난다. |
| `LAZY` | 저장소를 지연 초기화하고 클라이언트에 지연 프록시를 주입한다. 필드에 보관만 해도 초기화되지는 않는다. | `@Query("select u from User u where u.emali = :email")`의 오류를 첫 저장소 호출자가 만날 수 있다. |
| `DEFERRED` | 먼저 지연 프록시를 주입한다. 일찍 호출하면 그때 초기화한다. | 아무도 호출하지 않아도 `ContextRefreshedEvent` 때 남은 저장소를 초기화해 준비 완료 전에 오류가 드러난다. |

### `DEFAULT`에서 오류를 먼저 발견하는 경우

세 모드에서 검사하는 속성은 같다. `DEFAULT`는 대체로 이 검사를 기동 경로에서 끝내므로 서비스가 올라오면 검증 비용을 첫 사용자에게 넘기지 않는다. 모든 저장소를 기동 직후 써야 하는 서비스에는 단순한 출발점이다.

### `LAZY` 저장소를 기동 중에 처음 호출하는 경우

클라이언트가 주입받은 지연 프록시를 필드에 보관하기만 하면 저장소는 여전히 초기화되지 않는다. 그런데 그 빈의 초기화 메서드가 저장소 메서드를 **호출**하면 그 시점에 저장소를 초기화하고 선언 쿼리를 검증한다. 이 경우 `LAZY`에서도 첫 HTTP 요청이 오기 전, 애플리케이션이 준비되기 전에 `u.emali` 오타가 드러날 수 있다.

### `DEFERRED`에서 준비 완료 전에 확인하는 범위

컨텍스트 갱신 이벤트는 아직 호출되지 않은 저장소도 검증한다. 따라서 오타가 든 JPQL을 쓰는 테스트라면 `LAZY`로 기동만 성공한 경우와 `DEFERRED`로 준비 완료까지 진행한 경우의 결과가 다를 수 있다. 이 검증이 실제 DB의 모든 실행 조건을 검사하는 것은 아니다. 올바른 네이티브 SQL `select total from sales_report`라도 배포 계정에 권한이 없으면 해당 문장이 실행될 때 실패할 수 있다.

## 3. 초기화 시점을 어디에서 설정할까?

Boot 자동 구성에서는 다음 속성을 사용하고, 저장소를 직접 활성화하는 구성에서는 `@EnableJpaRepositories`의 속성으로 지정한다.

```properties
spring.data.jpa.repositories.bootstrap-mode=default
```

```java
@EnableJpaRepositories(bootstrapMode = BootstrapMode.DEFAULT)
```

필요한 저장소만 초기화할 테스트라면 테스트 단위로 바꿀 수 있다.

```java
@DataJpaTest(bootstrapMode = BootstrapMode.LAZY)
class RepositoryTest {
}
```

## 4. 운영과 테스트에서 어떤 모드를 고를까?

`EntityManagerFactory`를 비동기로 준비하지 않는 일반 서비스는 기본 모드에서 시작한다. 기동이 느리면 먼저 저장소 초기화가 실제 병목인지 확인한다. 팩토리를 백그라운드에서 준비한다면 `DEFERRED`로 다른 빈 초기화와 겹치게 하면서 준비 완료 전 검증도 마칠 수 있다. `LAZY`는 일부 저장소만 쓰는 테스트나 로컬 실행에서 유용하지만, 운영에서 적용하면 첫 호출이 초기화 비용과 오류를 부담할 수 있다.

테스트만 `LAZY`로 실행하고 해당 저장소를 한 번도 호출하지 않으면 운영의 기동 검증에서 드러날 오류를 놓칠 수 있다. 기동 속도와 첫 사용 지연을 비교할 때는 동일한 저장소가 초기화된 시점까지 측정했는지도 확인한다.

## References

- https://www.baeldung.com/jpa-bootstrap-mode
- [Spring Data JPA bootstrap modes](https://docs.spring.io/spring-data/jpa/reference/repositories/create-instances.html)
- [DataJpaTest에서 지정할 수 있는 bootstrapMode](https://docs.spring.io/spring-boot/4.1/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html)
