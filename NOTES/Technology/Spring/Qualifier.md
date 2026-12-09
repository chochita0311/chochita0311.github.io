---
id: 77
slug: spring-qualifier-and-primary
title: "@Qualifier and @Primary"
summary: "같은 타입의 빈이 여럿이면 `@Primary`로 기본 후보를 정하고, `@Qualifier`로 주입 후보를 좁힘"
tags:
  - technology
  - spring
  - java
  - bean
  - di
created: 2026-04-20
updated: 2026-12-07
---

# @Qualifier and @Primary

결제 구현이 둘일 때 대부분의 호출이 쓸 기본 빈, 정산 작업이 쓸 특정 빈, 요청마다 선택할 전략 목록은 주입 방식이 다르다. `@Primary`와 `@Qualifier`는 애플리케이션이 빈을 조립할 때 후보를 고르는 기준이다.

## 같은 타입의 빈에서 기본 후보를 정하는 @Primary

`PayClient` 구현이 두 개이고 대부분의 결제는 카드로 처리하지만 정산 작업만 계좌이체를 사용한다고 하자. 기본 후보는 빈을 등록할 때, 특정 결제 방식이 필요한 곳에는 주입 지점에 표시할 수 있다.

```java
@Configuration
class PaymentConfig {
    @Bean @Primary
    PayClient cardClient() { return new CardClient(); }

    @Bean @Qualifier("transfer")
    PayClient transferClient() { return new TransferClient(); }
}
```

`@Primary`는 한 주입 지점에서 하나의 빈을 받을 때 쓸 기본 후보를 정한다. 위 등록에서 한정자 없는 `CheckoutService(PayClient client)`는 `cardClient`를 받는다. 구현체 둘에 `@Primary`가 없고 이름 매칭 등 다른 선택 근거도 없으면 Spring은 필수 `PayClient` 한 개를 결정할 수 없어 컨텍스트 생성이 실패한다.

## @Qualifier로 주입 지점의 역할 지정하기

```java
@Service
class SettlementService {
    private final PayClient client;

    SettlementService(@Qualifier("transfer") PayClient client) {
        this.client = client;
    }
}
```

정산 서비스가 요구하는 `transfer`는 `PayClient` 타입에 맞는 후보를 먼저 좁힌다. 카드 빈이 기본 후보여도 이 생성자에는 `transferClient`가 들어간다. 빈 이름을 한정자로 사용할 수도 있다. `transfer`처럼 별도의 역할 이름을 쓰면 구현 클래스나 빈 등록 이름이 바뀌어도 선택 기준을 유지할 수 있다. 프로젝트 안에서 같은 역할의 이름을 일관되게 쓴다.

| 생성자에 요청한 의존성 <!-- row-header --> | 주입 결과 |
| --- | --- |
| `PayClient client` | 단일 값의 후보 중 유일한 `@Primary`인 `cardClient` |
| `@Qualifier("transfer") PayClient client` | 한정자를 통과한 `transferClient` |
| `List<PayClient> clients` | 두 구현체 모두 |

## 모든 전략을 주입해 요청마다 고르는 경우

요청의 결제 수단을 받은 뒤에야 구현체가 결정된다면 생성자에서 한 빈을 고정할 수 없다. 이때는 `List<PayClient>` 등으로 후보를 받아 각 수단을 담당할 전략을 찾는 로직을 한곳에 둔다. 주입 지점마다 같은 분기가 반복되면 전략 등록부나 팩토리가 그 선택을 맡을 수 있다. `@Primary`는 컬렉션에서 나머지 빈을 빼지 않으며, 한정자가 같은 빈도 여럿 있을 수 있다.

## References

- [Spring Framework · 한정자로 후보 좁히기](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired-qualifiers.html)
- [Spring Framework · 단일 값에서 @Primary 선택](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired-primary.html)
- https://mungto.tistory.com/458
