---
id: 68
slug: spring-data-jpa-query-methods
title: "Spring Data JPA Query Methods"
summary: "읽기 쉬운 조건은 메서드 이름으로, 명시적인 조인·서브쿼리나 DB 전용 SQL은 선언 쿼리로 표현하고, 변경할 엔티티와 조회용 결과 타입을 구분함"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Spring Data JPA Query Methods

활성 사용자만 고르는 것과 그 사용자의 어떤 필드를 돌려줄지는 별개의 결정이다. 같은 저장소 메서드에서 조회 조건은 `@Query`에 쓰고, 결과는 ID와 이름을 담은 DTO로 제한할 수 있다.

## `@Query`가 필요한 경우

명시적인 조인이나 서브쿼리, 메서드 이름으로 읽기 어려운 조건은 `@Query`의 JPQL에 적을 수 있다. DB 전용 SQL을 실행하려면 `@Query(nativeQuery = true)`로 선언한다. JPQL에서는 결과의 어떤 값을 어느 생성자에 넘길지도 직접 적을 수 있다. 다음 예제에서는 조건은 하나지만 DTO의 두 속성을 명시하려고 JPQL을 쓴다.

```java
package com.example.user;

public record UserSummary(Long id, String name) {}
```

```java
interface UserRepository extends JpaRepository<User, Long> {
    @Query("select new com.example.user.UserSummary(u.id, u.name) from User u where u.active = :active")
    List<UserSummary> findSummaries(@Param("active") boolean active);
}
```

`findSummaries(true)`는 활성 사용자의 `id`와 `name`으로 `UserSummary`를 만든다. `false`를 주면 같은 두 필드로 비활성 사용자의 요약을 만든다. JPQL의 `select new`에는 DTO의 패키지까지 적고, 생성자가 받는 값의 순서와 타입을 선택 항목에 맞춘다. 반환된 record는 값을 읽기 위한 객체다. 다른 값의 `UserSummary`를 만들어도 사용자 엔티티의 변경 감지는 일어나지 않는다.

## Query Derivation

단순한 조건에서 DTO를 반환할 때는 저장소에 `List<UserSummary> findByActive(boolean active);`만 선언해도 된다. 예제의 record 생성자 매개변수 `id`와 `name`은 `User`의 같은 이름 속성에 대응한다. 예를 들어 활성 사용자 `(7, "Kim")`과 비활성 사용자 `(9, "Lee")`만 있다면, `findByActive(true)`와 위의 `findSummaries(true)`는 모두 첫 사용자의 요약 한 건을 반환한다. 파생 방식에서는 메서드 이름이 조건을, 반환 타입이 읽을 속성을 정한다. 조회 조건을 그대로 둔 채 두 필드의 조합이나 계산식을 직접 지정해야 할 때는 선언 쿼리의 선택 목록이 유용하다.

`findByStatusAndCreatedAtAfterOrderByIdDesc`는 상태가 일치하고 생성 시각이 기준보다 늦은 행을 ID 내림차순으로 정렬한다. `After`는 엄격한 `>`이므로 기준과 같은 시각은 제외된다. Spring Data는 파생 쿼리를 만들 때 엔티티의 속성 경로를 해석한다. 연관 속성을 따라가는 간단한 조회도 이름으로 쓸 수 있다.

이름의 조건과 정렬을 읽을 때마다 쿼리를 다시 조립해야 할 정도로 길어지면 의도를 설명하는 메서드 이름과 선언 쿼리를 함께 둔다. 조건이 실행 중에 많이 바뀐다면 별도 쿼리 DSL이나 직접 구현을 검토한다.

## Repository 프록시와 메서드 해석

Spring Data가 만드는 저장소 프록시는 호출된 인터페이스 메서드의 시그니처와 쿼리 메타데이터를 해석한다. 위 `findSummaries`는 이름만으로 조건을 유도할 수 없어도 선언된 `@Query`를 실행하고, `findByStatusAndCreatedAtAfterOrderByIdDesc`는 메서드 이름 속 속성과 키워드로 쿼리를 구성한다. 둘 다 최종 반환 타입에는 호출자가 필요한 데이터의 모양을 선언한다.

## Projection 선택 기준

| 필요한 결과 <!-- row-header --> | 선택 기준 |
| --- | --- |
| 트랜잭션 안에서 변경할 대상이나 연관 탐색 | 관리되는 엔티티를 읽으면 변경 감지를 사용할 수 있다. |
| 단순 getter로 읽을 몇 개의 속성 | 닫힌 인터페이스 projection을 쓸 수 있다. Spring Data JPA는 보통 `Tuple`을 바탕으로 프록시를 만든다. |
| 고정된 읽기 모델이나 API 응답 | 예제처럼 DTO·record 생성자에 선택한 열을 전달한다. 엔티티를 수정할 수 있는 객체를 노출하지 않는다. |
| 호출자마다 다른 결과 형태 | 제네릭 메서드의 `Class<T>` 인자로 동적 projection을 고를 수 있다. 호출부가 반환 타입을 정한다. |

### 대량 조회에서 인터페이스와 DTO의 비용 확인하기

속성을 적게 선언해도 연관 경로까지 내려가면 조인이 생길 수 있다. 파생 projection의 중첩 속성이 조인으로 해석되면 그 중첩 속성 전체가 선택될 수 있다. Arnold Galovics는 MySQL 5.7, 최대 힙 1GB, JIT 비활성 환경에서 1,000행 조회를 5회 예열한 뒤 1,000회 반복했다. 평균은 엔티티가 약 311ms, 당시 Spring Data projection이 약 745ms, 같은 속성을 선택한 Criteria API projection이 약 48ms였다. SQL 모양은 비슷했지만 `DefaultConversionService`가 반복 생성됐다. Spring Data의 해당 경로를 수정한 뒤 같은 글에서 측정한 Spring Data projection은 약 159ms였다. 글에서 저자가 밝힌 수정 반영 버전은 당시 Spring Data의 1.12.12(Hopper SR12), 1.13.5(Ingalls SR5), 2.0 RC1(Kay)이다. 이 수치는 특정 구현과 부하에서 잰 과거 결과다. 인터페이스·DTO 중 어느 쪽이 빠를지는 사용하는 버전과 데이터량에서 생성된 SQL의 열·조인 및 실제 조회 시간으로 확인한다.

같은 응답을 반복해 내보내는 대량 읽기 경로라면 필요한 열을 명시한 DTO를 비교 기준으로 잡을 수 있다. 인터페이스 프록시를 만드는 비용, 가져온 데이터의 양, 호출자가 엔티티를 변경할 필요가 있는지는 각각 다른 선택 기준이다.

## References

- [Spring Data JPA의 파생·선언 쿼리](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html)
- [Spring Data JPA의 projection과 중첩 속성](https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html)
- [저장소 인터페이스와 프록시](https://pingpongdev.tistory.com/25)
- [구체적인 조회 조건에서 비교한 projection 비용](https://arnoldgalovics.com/jpa-projections-comparison/)
- [@Query 사용 예](https://www.baeldung.com/spring-data-jpa-query) · [특정 환경의 인터페이스 projection 성능 사례](https://stackoverflow.com/questions/53347063/why-are-interface-projections-much-slower-than-constructor-projections-and-entit)
