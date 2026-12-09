---
id: 79
slug: spring-data-jpa-findbyid-vs-getreferencebyid
title: "findById vs. getReferenceById"
summary: "실제 값이나 존재 여부는 `findById`로 확인하고, 연관관계에 참조만 필요하면 `getReferenceById`를 씀"
tags:
  - technology
  - spring
  - java
  - spring-data-jpa
  - entity
created: 2026-04-20
updated: 2026-12-07
---

# findById vs. getReferenceById

주문의 회원을 바꿀 때 회원 데이터까지 읽어야 하는지, 이미 아는 ID로 관계만 연결하면 되는지에 따라 조회 방법이 달라진다. 참조를 얻었다는 사실만으로 그 회원이 DB에 존재한다고 판단할 수는 없다.

## 조회가 필요한 주문과 참조만 필요한 회원

주문의 회원을 교체하는 서비스 트랜잭션을 생각해 보자. 주문은 내용을 읽고 변경해야 하지만 회원은 이미 알고 있는 ID로 관계만 연결할 수도 있다.

```java
Order order = orderRepository.findById(orderId)
    .orElseThrow();

Member memberRef = memberRepository.getReferenceById(memberId);
order.changeMember(memberRef);
```

### findById로 값과 존재 여부 확인하기

이 서비스 트랜잭션에서 `findById`는 값이 있으면 관리 상태의 엔티티를 담은 `Optional`을, 없으면 `Optional.empty()`를 돌려준다. 영속성 컨텍스트에 이미 엔티티가 있으면 새 `SELECT`가 필요하지 않을 수 있다. 예제의 `orElseThrow()`는 주문이 없을 때 후속 작업을 중단한다.

### getReferenceById와 이전 getById의 계약

`getReferenceById`는 지정한 ID를 가진 엔티티의 참조를 요청한다. 기존 `getById`도 참조를 주는 API이며 deprecated됐다. 비식별자 상태를 읽지 않고 관계만 만들 때는 대상 행을 미리 읽지 않아도 될 수 있다. 참조를 돌려받았다는 사실은 해당 행이 존재한다는 증거가 아니다.

따라서 반드시 존재해야 하는 회원이라도 지금 없는 경우를 처리해야 한다면 `findById`를 고른다. ID를 외래 키로 연결하는 단계에서 회원의 다른 상태를 읽지 않을 때 참조의 이점이 생긴다.

## 회원 ID가 잘못됐다면 언제 알 수 있을까?

| 그다음에 하는 일 <!-- row-header --> | 실패를 볼 수 있는 시점 |
| --- | --- |
| 회원 없음에 즉시 대응해야 해서 `findById`를 사용 | 조회 결과가 비어 있을 때 서비스가 직접 처리 |
| 열린 영속성 컨텍스트에서 대상 행이 없는 참조의 `getName()`을 처음 호출 | 늦어도 이때 `EntityNotFoundException`이 발생한다. JPA는 참조를 얻는 시점에 더 일찍 예외를 내는 구현도 허용한다. |
| 이름을 읽지 않고 주문의 외래 키만 변경 | DB에 외래 키 제약이 있으면 쓰기를 flush하거나 제약을 검사하는 커밋 시점에 실패할 수 있다. |

### 영속성 컨텍스트가 닫힌 뒤 프록시를 읽을 때

유효한 ID여도 열린 세션 밖에서 아직 초기화되지 않은 Hibernate 프록시의 상태를 읽으면 지연 로딩 예외가 날 수 있다. 회원 이름을 응답에 넣거나 없는 회원을 도메인 오류로 알려야 한다면 그 목적에 맞는 조회를 트랜잭션 안에서 수행한다.

대상 행이 없어 `EntityNotFoundException`이 나는 경우와 프록시를 초기화할 세션이 없어 `LazyInitializationException`이 나는 경우는 원인이 다르다. 후자의 예외만 보고 회원이 삭제됐다고 결론 내릴 수 없다.

## References

- [Jakarta Persistence · getReference의 존재 확인과 예외 계약](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html)
- https://www.baeldung.com/spring-data-findbyid-vs-getbyid
- [JpaRepository](https://docs.spring.io/spring-data/jpa/docs/current/api/org/springframework/data/jpa/repository/JpaRepository.html)
