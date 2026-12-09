---
id: 58
slug: primitive-void-and-boxed-void
title: "Void vs void"
summary: "반환값 없는 메서드는 `void`로, 결과 없이 완료만 알리는 비동기 작업은 `CompletableFuture<Void>`로 표현함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Void vs void

메일을 보내는 메서드의 호출 결과를 변수에 담는 것과, 메일을 보내는 비동기 작업이 끝나기를 기다리는 것은 다른 요구다. Java는 메서드가 값을 돌려주지 않음을 `void`로 표현한다. 비동기 작업의 완료를 나타내는 제네릭 타입에는 `Void`를 넣을 수 있다.

## 일반 메서드에서 반환값이 없는 경우

```java
static void sendEmail() {
    // 메일 전송
}
```

`void`는 메서드가 호출자에게 값을 돌려주지 않는다는 언어 키워드다. `sendEmail();`은 완전한 호출 문장이지만 `var result = sendEmail();`은 대입할 값이 없어 컴파일 오류가 난다. 결과를 주고받을 필요가 없는 메서드는 이 선언으로 의도가 드러난다.

## `Void`가 필요한 제네릭 타입 자리

제네릭 인자에는 클래스·인터페이스·배열 같은 참조 타입을 넣을 수 있다. `CompletableFuture<void>`는 컴파일되지 않는다. `java.lang.Void`는 인스턴스화할 수 없는 클래스이며, `CompletableFuture<Void>`처럼 타입은 지정해야 하지만 유의미한 결과값은 없는 곳에 쓴다.

### `Void`를 값처럼 다루는 경우는 드물다

반환 타입을 `Void`로 선언한 일반 메서드는 참조 값을 반환하는 계약이므로 정상적으로 끝내려면 보통 `null`을 반환한다. 호출자가 그 값을 활용할 수는 없다. 제네릭 인터페이스를 구현하는 등의 이유로 참조 타입이 꼭 필요한지를 보고 `Void`를 선택한다.

### 비동기 작업의 완료와 실패 받기

```java
CompletableFuture<Void> sent = CompletableFuture.runAsync(() -> sendEmail());
Void result = sent.join(); // 정상 완료하면 null
```

`runAsync`는 결과값이 없는 전송 작업을 실행하고 기다리거나 다음 작업을 연결할 수 있는 `CompletableFuture<Void>`를 반환한다. 정상 완료 후 `join()`은 `null`을 돌려준다. 전송 중 `IllegalStateException`이 발생하면 `join()`은 그 예외를 원인으로 갖는 `CompletionException`을 던진다. 호출자가 받는 정보는 `Void` 인스턴스가 아니라 이 작업의 완료 여부와 실패 원인이다.

## 리플렉션에서 반환 타입 확인

`sendEmail`의 `Method.getReturnType()`은 `void.class`이며 `Void.TYPE`과 같은 `Class` 객체다. 메서드를 `Void sendEmail()`로 선언하고 `null`을 반환하도록 바꾸면 `getReturnType()`은 참조 클래스인 `Void.class`가 된다. 리플렉션으로 반환값 없는 메서드를 선별할 때는 `getReturnType() == void.class`로 두 선언을 구분할 수 있다.

## References

- [JDK · CompletableFuture.runAsync와 join](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html#runAsync%28java.lang.Runnable%29)
- [JDK · java.lang.Void와 TYPE](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Void.html)
- [Baeldung: Void Type in Java](https://www.baeldung.com/java-void-type)
- [JDK Method.getReturnType](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Method.html#getReturnType%28%29)
