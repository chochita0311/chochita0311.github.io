---
id: 30
slug: lombok-with-copying-values
title: "Copying Values with @With"
summary: "기존 불변 객체의 일부만 바꿀 때는 `withXxx()`를, 처음부터 여러 필드를 채울 때는 빌더를 씀"
tags:
  - java
  - lombok
  - immutable
  - with
created: 2026-04-05
updated: 2026-12-07
---

# Copying Values with @With

메일 포트만 바꾼 설정이 필요할 때 `withPort(…)`를 쓰면 원본도 계속 사용할 수 있다. 새 설정을 만들 때 Lombok은 바뀐 포트와 나머지 생성자 인자를 넘긴다. 컬렉션의 내용도 이어지는지는 그 필드를 생성자로 받는지, 선언할 때 새로 초기화하는지에 달려 있다.

## 언제 특히 유용한가

메일 설정에서 서버 주소를 유지하고 포트와 TLS 여부만 다른 구성을 만들 때, 원본 설정도 계속 쓸 수 있어야 한다. 아래 클래스는 바꾼 버전이 필요한 두 필드에만 `@With`를 붙인다.

```java
@Value
public class MailSettings {
    String host;
    @With int port;
    @With boolean tlsEnabled;
}
```

```java
MailSettings original = new MailSettings("smtp.example.com", 25, false);
MailSettings secure = original.withPort(587).withTlsEnabled(true);

original.getPort();              // 25
secure.getPort();                // 587
secure.isTlsEnabled();           // true
boolean unchanged = original.withPort(25) == original;  // true
```

`withPort(587)`는 같은 `host`와 `tlsEnabled`, 새 포트를 생성자에 넘긴다. 이어서 `withTlsEnabled(true)`는 이미 포트가 587인 설정을 바탕으로 결과를 만든다. 호출자는 원본에 setter를 호출하지 않고 설정·DTO·작은 값 객체의 변형을 보관할 수 있다.

### 값이 같으면 새 객체가 생기는가

생성된 메서드는 인자와 현재 필드를 `==`로 비교한다. `original.withPort(25)`는 `this`를 돌려주므로 결과와 원본의 참조도 같다. 참조형 필드에서는 같은 인스턴스를 넘기면 이 경로로 간다. `null`을 허용하는 필드는 현재 값과 인자가 둘 다 `null`이어도 원본을 반환한다. `equals()`로 내용이 같은 서로 다른 인스턴스를 넘기면 새 객체를 만든다.

## 생성자가 복사하는 범위

구체 클래스에는 인스턴스 필드를 **선언 순서대로** 받는 생성자가 필요하다. `static` 필드와 선언 때 초기화한 `final` 필드는 이 인자에서 빠진다. 예제는 `@Value`가 생성자를 제공한다. 직접 생성자를 정의할 때도 인자 구성을 맞춰야 컴파일된다. 추상 클래스에서 `@With`가 생성하는 메서드는 추상 메서드다. 어느 구체 타입을 만들지는 하위 타입이 구현한다.

### 가변 필드를 공유할 때

다음 두 리스트는 모두 `final`이지만 포트를 바꾸면 서로 다른 결과가 나온다. `@Value`가 만드는 생성자는 포트와 수신자 목록만 받는다.

```java
@Value
class MailRoute {
    @With int port;
    List<String> recipients;
    final List<String> labels = new ArrayList<>();
}
```

```java
var first = new MailRoute(25, new ArrayList<>());
first.getLabels().add("primary");
var next = first.withPort(587);

next.getRecipients().add("ops");
System.out.println(first.getRecipients());  // [ops]
System.out.println(first.getLabels());      // [primary]
System.out.println(next.getLabels());       // []
```

Lombok 1.18.48에서 새 생성자에 전달되는 `recipients`는 같은 리스트다. 반면 `labels`는 새 객체가 생성될 때 `new ArrayList<>()`가 다시 실행된다. 원본까지 불변으로 유지하려면 생성자로 받은 리스트도 외부에서 바꿀 수 없게 관리해야 한다. `final`이 고정하는 대상은 필드에 저장한 참조다.

## builder와의 차이

| 출발점 <!-- row-header --> | 호출 방식 | 선택할 때의 기준 |
| --- | --- | --- |
| 새 객체를 처음 조립함 | 빌더에서 필요한 값을 채운 뒤 `build()` | 여러 초기값을 이름으로 지정할 때 |
| 기존 설정에서 포트만 바꿈 | `original.withPort(587)` | 나머지 생성자 인자를 그대로 쓸 때 |

처음에는 빌더로 만들고 이미 생성된 값의 일부만 바꿀 때 `withXxx()`를 쓰는 방식으로 함께 사용할 수 있다. 주문 상태처럼 같은 객체가 제자리에서 바뀌어야 하는 모델은 명시적 변경 메서드가 호출 후의 동작을 더 잘 드러낸다.

## References

- [Lombok 1.18.48 · with 메서드가 생성자에 넘기는 필드](https://github.com/projectlombok/lombok/blob/v1.18.48/src/core/lombok/javac/handlers/HandleWith.java#L243-L264)
- [Baeldung: Lombok Using `@With`](https://www.baeldung.com/lombok-with-annotations)
- [Lombok 정리](https://yeoooo.github.io/java/Lombok/)
- [KapreSoft: Using `@With` to Clone Immutable Objects](https://www.kapresoft.com/java/2022/08/29/lombok-cloning-immutable-objects-using-with.html)
- [Lombok @With](https://projectlombok.org/features/With)
