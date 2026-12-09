---
id: 86
slug: unit-tests-vs-spring-context-tests
title: "Unit Tests vs. Spring Context Tests"
summary: "서비스 로직은 테스트 대역으로 검증하고, 빈 연결·설정 바인딩·트랜잭션 프록시를 확인할 때는 Spring 컨텍스트를 사용함"
tags:
  - technology
  - spring
  - java
  - test
  - unit-test
created: 2026-04-20
updated: 2026-12-07
---

# Unit Tests vs. Spring Context Tests

주문 시각을 잘못 기록하는 문제는 서비스를 직접 호출해 재현할 수 있다. 반면 트랜잭션 프록시가 빠졌거나 다른 빈이 주입되는 문제는 Spring이 실제로 객체를 조립한 환경에서 드러난다.

## 서비스 로직을 컨텍스트 없이 검증하기

주문을 저장하는 테스트라도 확인하려는 실패가 다르면 준비할 환경도 달라진다. “지정한 시각의 주문이 저장되는가?”라면 저장소와 시계를 테스트 대역으로 넘긴 뒤 반환값과 저장된 주문을 비교하면 된다.

예를 들어 주문 결과와 저장소에 남긴 주문이 각각 `createdAt()`을 제공하고, 테스트 저장소의 `saved()`가 마지막으로 저장한 주문을 돌려준다고 하자.

```java
Instant expected = Instant.parse("2026-01-01T00:00:00Z");
Clock fakeClock = Clock.fixed(expected, ZoneOffset.UTC);
OrderService service = new OrderService(fakeRepository, fakeClock);
OrderResult result = service.create(command);

assertEquals(expected, result.createdAt());
assertEquals(expected, fakeRepository.saved().createdAt());
```

`fakeClock`의 시각만 바꿨을 때 주문 시각도 바뀌는지, 반환한 `result`와 `fakeRepository`에 저장한 주문이 일치하는지 검사한다. 이 테스트는 서비스의 계산과 분기를 직접 실행한다. 컨테이너 시작과 DB를 기다릴 필요가 없어 빠르게 실행할 수 있고, 실패 범위도 서비스 로직과 테스트 대역으로 좁혀진다.

### 컨텍스트 없이 쓰는 ReflectionTestUtils

기존 코드가 private 필드로 의존성을 받거나 공개되지 않은 설정·생명주기 메서드를 호출해야 할 때는 Spring Test의 `ReflectionTestUtils`를 일반 객체에 사용할 수 있다. 생성자로 의존성을 넘길 수 있으면 테스트에서도 그 경로를 우선한다. 리플렉션으로 필드 이름을 지정하면 내부 필드명을 바꿨을 때 공개 동작이 그대로여도 테스트가 깨질 수 있다.

## 빈 연결·프로퍼티·프록시에 컨텍스트가 필요한 이유

어떤 빈이 주입됐는지, 프로퍼티가 바인딩됐는지, 어노테이션을 읽은 빈 후처리기가 프록시를 만들었는지는 컨테이너가 실행해야 관찰할 수 있다. 필요한 빈과 설정만 넣은 컨텍스트에서 확인하면 시작 비용을 줄이고 빈 연결 문제와 계산 오류를 구분하기 쉽다.

### 같은 서비스의 트랜잭션 롤백 검증

“첫 INSERT 뒤 예외가 나면 둘 다 저장되지 않는가?”라는 질문은 실제 DB 상태와 트랜잭션 프록시를 거친 호출을 요구한다. 아래 조건을 맞춰야 서비스의 `@Transactional`이 효과가 있었는지 구분할 수 있다.

1. 서비스 빈, 해당 데이터 소스와 트랜잭션 매니저, 어노테이션 기반 트랜잭션 관리를 갖춘 테스트 컨텍스트를 준비한다. 테스트 메서드 자체에는 트랜잭션을 시작하지 않는다.
2. 컨텍스트에서 가져온 빈의 공개 메서드를 호출해 첫 쓰기 뒤 `RuntimeException`을 서비스 밖으로 내보낸다. 기본 롤백 규칙이라면 프록시가 트랜잭션을 롤백한다.
3. 예외를 확인한 뒤 별도 조회로 첫 행이 남지 않았는지 본다. 객체를 `new`로 직접 만들어 부르면 프록시 경로를 건너뛴다. 테스트 전체를 별도 트랜잭션으로 감싸면 서비스 경계의 누락을 가릴 수 있다.

예를 들어 빈 테이블에 ID 1을 INSERT한 직후 항상 같은 예외를 던지는 서비스를 준비한다. 프록시를 통해 호출하면 첫 INSERT도 롤백돼 행 수는 0이다. 같은 데이터 소스와 JDBC 코드를 쓰되 바깥 트랜잭션이 없고 연결이 auto-commit인 상태에서 직접 생성한 서비스를 호출하면, 예외는 똑같이 나도 ID 1이 남는다. 매번 빈 테이블에서 시작하고 호출이 끝난 뒤 조회해야 두 호출이 어디까지 저장했는지 비교할 수 있다. 예외 타입만 단언하는 테스트는 두 경우 모두 통과한다.

## References

- [Spring Framework · 트랜잭션 프록시를 통한 호출](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)
- https://docs.spring.io/spring-framework/reference/testing/unit.html#unit-testing-support-classes
