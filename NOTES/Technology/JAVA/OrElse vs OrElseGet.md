---
id: 50
slug: optional-orelse-vs-orelseget
title: "Optional.orElse() vs. orElseGet()"
summary: "기본값이 이미 있으면 `orElse()`를, 계산 비용이나 부작용이 있으면 값이 비었을 때만 계산하는 `orElseGet()`을 씀"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Optional.orElse() vs. orElseGet()

`Optional`에 이름이 있으면 두 메서드 모두 그 이름을 반환한다. 둘 중 어느 쪽을 쓸지 결정하려면 반환값과 기본값을 **계산한 횟수**를 따로 살펴야 한다.

## `orElse`와 `orElseGet`의 평가 시점

`orElse(value)`는 기본값 자체를 인자로 받는다. Java는 호출 전에 인자를 먼저 평가하므로 `orElse(fallback())`에서는 이름이 이미 있어도 `fallback()`을 실행한다. `orElseGet(supplier)`는 기본값을 만들 함수를 받고, `Optional`이 비었을 때 그 함수의 `get()`을 호출한다.

### 같은 반환값에 로그가 몇 번 남을까?

기본값을 만드는 함수가 호출될 때마다 로그 한 줄을 남긴다고 하자.

```java
static String fallback() {
    System.out.println("fallback");
    return "guest";
}
```

```java
Optional<String> name = Optional.of("kim");
String eager = name.orElse(fallback());
String lazy  = name.orElseGet(() -> fallback());
```

아래는 호출식을 각각 한 번 실행할 때의 결과다.

| `name`의 값 <!-- row-header --> | `orElse(fallback())` | `orElseGet(() -> fallback())` |
| --- | --- | --- |
| `Optional.of("kim")` | `"kim"` 반환, 로그 1회 | `"kim"` 반환, 로그 없음 |
| `Optional.empty()` | `"guest"` 반환, 로그 1회 | `"guest"` 반환, 로그 1회 |

## 계산 비용과 부작용이 달라지는 경우

기본값이 DB 조회 결과이거나 새로 만들어야 하는 객체라면 이름이 이미 있는 요청에서도 조회·생성 비용이 발생할 수 있다. 로그 기록, 외부 호출, 상태 변경은 반환 문자열만 확인하는 테스트로 놓치기 쉽다. 예를 들어 기본값 조회가 예외를 던지면 `orElse(fallback())`는 이미 있는 `"kim"`을 반환하기도 전에 실패한다. 같은 상황에서 `orElseGet(() -> fallback())`는 이름이 있으면 조회 함수를 호출하지 않는다.

## 준비된 기본값과 필요할 때 만드는 기본값

상수나 이미 들고 있는 값은 `name.orElse("guest")`처럼 넘기면 된다. 값을 구하는 작업을 빈 경우로 한정하려면 DB 조회나 객체 생성을 `orElseGet`에 건네는 함수 **안에** 둔다. 먼저 `String value = fallback();`를 실행해 두고 `orElseGet(() -> value)`를 쓰면 함수가 나중에 값을 반환하더라도 비용과 부작용은 이미 발생한 뒤다.

## References

- [JDK · Optional.orElse와 orElseGet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
- [Baeldung: `orElse()` vs `orElseGet()`](https://www.baeldung.com/java-optional-or-else-vs-or-else-get)
