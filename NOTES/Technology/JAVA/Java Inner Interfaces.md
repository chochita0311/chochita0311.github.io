---
id: 45
slug: nested-interfaces
title: "Nested Interfaces"
summary: "한 타입에 귀속된 콜백은 공개 호출자가 여러 패키지에 있어도 그 타입 안에 두고, 독립된 계약을 여러 타입이 공유하면 최상위 인터페이스로 분리함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Nested Interfaces

`JobRunner.Callback`이라는 이름은 누가 그 콜백을 호출하는지 알려 준다. 외부 패키지에서도 구현할 수 있게 할지와, 여러 타입이 공유하는 독립 계약으로 분리할지는 서로 다른 설계 결정이다.

## 어디에 잘 맞나

특정 타입이 호출할 내부 콜백, 그 타입 전용의 전략이나 확장 포인트는 소유 타입 가까이에 두면 누가 그 계약을 호출하는지 이름만으로 알 수 있다. 다음 완료 콜백은 `JobRunner`가 작업을 마치는 시점에 사용한다.

```java
public class JobRunner {
    public interface Callback {
        void onComplete(String result);
    }

    public void run(Callback callback) {
        callback.onComplete("done");
    }
}
```

다른 패키지에서도 `new JobRunner().run(System.out::println)`을 호출하면 `done`이 출력된다. 구현 타입을 명시할 때는 `JobRunner.Callback`을 쓴다. 멤버 인터페이스는 암묵적으로 `static`이다. `run`을 호출할 때는 `JobRunner` 인스턴스가 필요하지만, `Callback`을 구현하거나 콜백 값을 만드는 데는 바깥 인스턴스가 필요하지 않다.

## 언제 분리해야 하나

공개된 `JobRunner`의 완료를 기다리는 호출자가 여러 패키지에 생겨도 콜백을 호출하는 주체와 `result`의 의미는 그대로다. 이때 `JobRunner.Callback`이라는 이름은 여전히 계약의 소유자를 알려 준다.

반대로 주문·환불·정산이 각각 같은 결제 게이트웨이와 통신한다면 `PaymentGateway`에는 어느 한 구현에서 독립한 의미가 있다. 이를 한 구현 안에 중첩하면 다른 모듈도 계약을 쓰기 위해 그 구현의 이름을 거쳐야 한다. 독립된 계약을 공유하는 경우에는 최상위 인터페이스로 분리하면 각 모듈이 공통 타입에 직접 의존할 수 있다.

## 접근 제어도 같이 생각해야 한다

`JobRunner`처럼 **클래스**의 멤버 인터페이스는 `private`, 패키지 전용, `protected`, `public` 중에서 고른다. 예제에서는 다른 패키지에서도 공개 `run`에 콜백을 넘길 수 있도록 매개변수 타입도 공개했다. 같은 패키지만 호출한다면 메서드와 타입의 접근 범위를 함께 줄일 수 있다.

### 소유 타입을 인터페이스로 바꾸면

```java
public interface JobApi {
    interface Callback {           // 암묵적으로 public static
        void onComplete(String result);
    }
}
```

`JobApi`에 접근할 수 있는 호출자는 `JobApi.Callback`에도 접근할 수 있다. 여기에 `private interface Callback`이나 `protected interface Callback`을 선언하면 컴파일되지 않는다. 구현 안에 감춰야 하는 계약이라면 구현 클래스의 비공개 멤버나 패키지 전용 최상위 타입에 두고, 공개 메서드가 그 숨긴 타입을 매개변수로 요구하지 않게 설계한다.

## 과하게 중첩하면 생기는 문제

중첩이 여러 겹이면 외부 호출자가 원하는 계약을 찾을 때마다 소유 타입의 계층을 따라가야 한다. 공개 라이브러리에서는 다른 구현에서도 그 이름만으로 의미가 통하는지 살펴본다. 특정 러너가 호출하는 `Callback`은 러너 옆에서 찾기 쉽고, 여러 서비스가 사용하는 `PaymentGateway`는 독립된 공개 타입으로 검색하고 구현하기 쉽다.

## References

- [Java 언어 명세 · 인터페이스의 멤버 타입](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.5)
- [Baeldung: A Guide to Inner Interfaces in Java](https://www.baeldung.com/java-inner-interfaces)
