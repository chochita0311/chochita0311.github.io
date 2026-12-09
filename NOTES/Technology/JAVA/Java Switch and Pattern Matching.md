---
id: 56
slug: switch-expressions-and-patterns-in-java-14-and-21
title: "Switch Expressions and Patterns in Java 14 and 21"
summary: "`switch` 식은 분기 결과를 반환하며, 가드가 없거나 컴파일 타임 상수 `true`인 상위 타입 패턴보다 하위 타입을 먼저 두고 null은 `case null`로 처리함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Switch Expressions and Patterns in Java 14 and 21

이전의 `switch` 문으로 상태에 따라 같은 지역 변수에 값을 대입하던 코드는 `switch` 식으로 옮길 수 있다. 소스가 단순해지는 이유는 각 분기가 만들 결과와 처리해야 할 입력을 한곳에서 볼 수 있기 때문이다.

## Java 14부터 표준인 switch 식

```java
enum Status { READY, RUNNING }

static String label(Status status) {
    return switch (status) {
        case READY -> "ready";
        case RUNNING -> "running";
    };
}
```

`label(Status.READY)`는 `"ready"`를 반환한다. 콜론(`case READY:`)을 쓰는 전통적인 문에서는 `break` 등이 없으면 뒤의 분기로 실행이 이어질 수 있다. 화살표(`->`) 분기는 다음 `case`로 넘어가지 않는다. 여러 문장이 필요할 때는 `case READY -> { yield "ready"; }`처럼 블록에서 `yield`로 **해당 식의 값**을 지정할 수 있다.

### enum의 모든 값을 다루는 경우와 default

위 식은 `READY`와 `RUNNING`을 모두 다룬다. `Status`에 `PAUSED`를 추가한 뒤 다시 컴파일하면 결과를 만들 분기가 부족해 컴파일 오류가 난다. 새 상태마다 표시를 결정해야 한다면 이 검사가 도움이 된다. 나머지 상태 모두를 `"unknown"`으로 표시하는 것이 정책이라면 `default -> "unknown"`을 두어 그 결정을 코드에 담는다.

## Java 21부터 표준인 타입 패턴과 `case null`

```java
static String describe(Object value) {
    return switch (value) {
        case null -> "null";
        case String s -> "string: " + s;
        case Integer i -> "int: " + i;
        case Number n -> "number: " + n;
        default -> "other";
    };
}
```

`case String s`는 타입을 검사하면서 그 분기에서 사용할 `String` 변수도 얻는다. `instanceof`로 확인하고 다시 캐스팅할 필요가 없다. 문자열, 정수, 다른 숫자, 그 밖의 객체를 서로 다른 설명으로 바꾸는 규칙을 위에서 아래로 읽을 수 있다.

### 패턴 순서와 null 처리에서 주의할 점

`describe(7)`은 `"int: 7"`을 반환한다. 아무 조건이 없는 `case Number n`을 `case Integer i` 위로 옮기면 모든 `Integer`를 앞 분기가 이미 다룬다. 이런 분기 지배(dominance) 관계에서는 뒤의 분기에 도달할 수 없어 컴파일러가 거부한다. 넓은 타입을 아래에 놓으면 다른 `Number`를 위한 처리와 구체적인 정수 처리가 공존한다.

상위 패턴에 추가 조건이 있으면 순서의 의미가 달라진다. 예를 들어 `case Number n when n.doubleValue() < 0 -> "negative";`를 `case Integer i` 앞에 두면 `-1`은 `"negative"`, `7`은 `"int: 7"`이 된다. `when true`처럼 **컴파일 타임 상수 식**의 값이 `true`이면 조건 없는 패턴과 같이 뒤의 하위 패턴을 지배한다. `when Boolean.TRUE`는 실행 때 참이어도 이 상수 식에 해당하지 않는다. 이 경우 뒤의 `Integer` 분기는 컴파일되지만 앞 조건이 먼저 참이어서 실행되지 않는다.

`describe(null)`은 현재 `"null"`을 반환한다. `case null`을 지우면 `default`가 남아 있어도 같은 호출은 `NullPointerException`을 일으킨다. null 입력의 표시와 일반 객체의 기본 표시가 각각 무엇인지 따로 결정한다.

## switch 식과 타입별 동작을 고르는 기준

열거형, 상태 코드, 작은 타입 집합을 한 결과에 대응시키는 일은 `switch` 식으로 모으면 변경 지점을 찾기 쉽다. 여러 서비스가 같은 타입 분기를 복제하고 타입을 추가할 때마다 모든 `switch`를 고쳐야 한다면 각 타입의 메서드나 별도 전략 객체에 그 동작을 두는 편이 나을 수 있다. 분기 수와 함께 한 변경이 실제로 몇 곳에 퍼지는지를 본다.

## References

- [JDK 21 · switch 패턴의 순서·완전성·null](https://docs.oracle.com/en/java/javase/21/language/pattern-matching-switch.html)
- [Baeldung: Java Switch Statement](https://www.baeldung.com/java-switch)
- [Looking at Java 21: Switch Pattern Matching](https://belief-driven-design.com/looking-at-java-21-switch-pattern-matching-14648/)
- [GeeksforGeeks: Switch Statements in Java](https://www.geeksforgeeks.org/java/switch-statement-in-java/)
- [Java language changes](https://docs.oracle.com/en/java/javase/21/language/java-language-changes-summary.html)
