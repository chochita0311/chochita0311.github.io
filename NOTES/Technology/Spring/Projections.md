---
id: 76
slug: interface-vs-dto-projections-in-spring-data-jpa
title: "Interface vs. DTO Projections in Spring Data JPA"
summary: "닫힌 인터페이스는 속성 getter로, DTO는 생성자로 결과를 받으며 중첩 연관이나 열린 projection에서는 실제 조회 범위를 확인함"
tags:
  - technology
  - spring
  - java
  - spring-data-jpa
  - projection
created: 2026-04-20
updated: 2026-12-07
---

# Interface vs. DTO Projections in Spring Data JPA

이름과 성만 읽는 화면이라면 결과를 인터페이스의 getter로 받거나 DTO 생성자에 담을 수 있다. 반환형에 보이는 필드 수와 DB에서 읽는 열 수는 다를 수 있으므로, 중첩 속성이나 계산식을 쓸 때는 실제 SQL을 확인한다.

## 인터페이스 projection에서 getter로 결과 받기

`Person` 목록에서 이름과 성만 필요하다고 하자. 저장소 메서드 `List<NamesOnly> findByLastname(String lastname)`의 반환형을 다음처럼 선언하면 Spring Data JPA가 결과에 접근할 인터페이스 프록시를 만든다.

```java
interface NamesOnly {
    String getFirstname();
    String getLastname();
}
```

두 getter가 엔티티의 최상위 속성과 일치하므로 Spring Data가 필요한 속성을 알아낼 수 있는 **닫힌 projection**이다. 호출자가 회원 엔티티를 그대로 받아 모든 속성과 연관관계를 탐색할 필요 없이, 목록에서 쓸 값에만 접근할 수 있다.

## 같은 필드를 반환하는 DTO projection

결과를 다음 계층까지 전달할 값 타입으로 고정하려면 생성자 기반 DTO를 반환할 수 있다. 이 record의 생성자는 두 문자열을 순서대로 받는다.

```java
public record NameDto(String firstname, String lastname) {}
```

직접 작성한 JPQL에서는 `select new com.example.NameDto(p.firstname, p.lastname) from Person p`처럼 DTO의 전체 클래스 이름과 생성자 인자 순서를 맞춘다. 두 인자가 모두 문자열이면 순서를 뒤집어도 타입 검사를 통과해 성과 이름이 바뀔 수 있다. 생성자 표현식의 인자에 `as firstname` 같은 별칭을 붙이면 이식 가능한 JPQL이 아니다.

## getter 두 개면 SQL도 두 열만 읽을까?

엔티티 전체를 참조하는 `@Value` SpEL을 추가한 열린 projection에서는 Spring Data가 식에 필요한 속성을 미리 확정할 수 없다. 중첩 연관 속성을 탐색하면 조인 대상 전체가 조회될 수 있다. Spring Data JPA 3.2.2와 Hibernate 6.4.1로 닫힌 이름 projection을 조회하자 `SELECT`에는 이름과 성만 포함됐다. 주문의 회원을 중첩 projection으로 바꾼 조회에서는 이름 getter가 요청하지 않은 회원 상태 열도 선택됐다. 같은 조건으로 두 저장소의 파생 쿼리를 실행하고 SQL의 `SELECT` 목록과 조인을 비교하면 차이를 볼 수 있다.

```java
interface OrderWithMember {
    NamesOnly getMember();
}

interface PersonRepository extends Repository<Person, Long> {
    List<NamesOnly> findByLastname(String lastname);
}

interface PurchaseOrderRepository extends Repository<PurchaseOrder, Long> {
    List<OrderWithMember> findByMember_Lastname(String lastname);
}
```

여기서 `PurchaseOrder.member`는 `Person`을 가리키는 다대일 연관이고 `Person`에는 이름·성 외에 상태 속성도 있다. 같은 성의 회원과 주문을 준비하고 두 메서드에 같은 성을 넘긴다. 첫 쿼리에는 이름·성이, 둘째 쿼리에는 조인한 회원의 상태 열까지 있는지 SQL 로그에서 확인한다.

## 읽기 전용 API와 저장소 메서드 설계

| 조회 요구 <!-- row-header --> | 선택과 확인할 점 |
| --- | --- |
| 단순 목록에 최상위 속성 몇 개만 표시 | 엔티티 속성과 일치하는 닫힌 인터페이스로 시작할 수 있다. 중첩 연관을 노출한다면 실제 SQL의 조회 범위를 다시 확인한다. |
| API가 주고받는 값의 모양을 고정 | DTO의 생성자와 쿼리 결과를 맞춘다. 엔티티를 응답으로 넘기지 않고도 해당 값들을 다른 계층에서 사용할 수 있다. |
| 쓰기 경로 또는 복잡한 조회 | 변경 감지에 의존해 저장하려면 관리 상태의 엔티티가 필요하다. 목록 변형·조인이 늘어 projection마다 저장소 시그니처가 늘어난다면 조회 전용 구현으로 모은다. |

## References

- https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html
