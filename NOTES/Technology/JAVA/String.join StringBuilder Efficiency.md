---
id: 55
slug: string-concatenation-builder-join-and-plus
title: "StringBuilder, String.join(), and +"
summary: "반복 누적은 `StringBuilder`, 구분자가 있는 목록은 `String.join()`, 짧은 문자열 연결은 `+`를 씀"
tags:
  - technology
  - java
  - string-concatenation-efficiency
created: 2026-04-20
updated: 2026-12-07
---

# StringBuilder, String.join(), and +

`red`와 `blue`를 합쳐도 목록을 표시할 때는 `"red, blue"`, 구분자 없이 누적할 때는 `"redblue"`가 된다. 연결할 횟수, 값이 처음부터 모여 있는지, 구분자가 어디에 들어가는지가 API를 고르는 기준이다.

## 가장 흔한 세 가지 선택

| 입력과 결과 <!-- row-header --> | 선택하는 이유 |
| --- | --- |
| 문자열 목록이 있고 원소 사이에 구분자가 필요하다 | `String.join()`이 빈 목록과 마지막 원소의 경계까지 처리한다. |
| 반복하는 동안 붙일 부분이 새로 생긴다 | `StringBuilder`에 누적하고 완성된 시점에 문자열로 만든다. |
| 메시지의 몇 조각을 한 번 연결한다 | `+` 식 한 줄로 각 조각을 바로 읽을 수 있다. |

## `String.join()`이 더 좋은 경우

```java
var parts = List.of("red", "blue");
String label = String.join(", ", parts); // "red, blue"
```

`String.join`은 원소 **사이**에만 구분자를 넣는다. 목록이 `List.of("red")`면 결과는 `"red"`, 비어 있으면 `""`다. 이미 문자열 목록이 있으면 첫 원소인지 확인하거나 마지막 쉼표를 지울 필요가 없다.

구분자로 쉼표를 쓴다고 CSV의 필드 인용 규칙까지 적용되지는 않는다. 예를 들어 필드 값 자체가 `"red,blue"`라면 CSV에는 그 값을 하나의 필드로 읽도록 따옴표로 감싸야 한다. 값 안의 따옴표도 CSV 규칙에 맞춰 이스케이프해야 한다. 단순한 표시 문자열과 파일 형식의 요구사항을 먼저 구별한다.

## 반복해서 누적할 때 `StringBuilder`를 쓰는 이유

```java
StringBuilder builder = new StringBuilder();
for (String part : parts) {
    builder.append(part);
}
String result = builder.toString(); // "redblue"
```

조건에 따라 다른 내용이나 형식을 붙일 때는 같은 빌더를 반복해서 사용하고 마지막에 `toString()`을 호출한다. `String`은 불변이므로 `result = result + part`를 되풀이하면 다음 문자열을 만들 때 이전 내용이 다시 필요하다. 앞서 누적한 접두사가 길어질수록 같은 앞부분을 여러 중간 문자열에 복사하는 비용이 커질 수 있다.

## `+`는 언제 괜찮나

```java
String message = "Hello, " + name;
```

`name`이 변수여도 인사말 한 번을 만드는 짧은 식은 `+`로 충분하다. 이 한 줄과 반복문에서 지금까지의 결과를 매번 `+`의 피연산자로 쓰는 코드는 작업 형태가 다르다. 처리 시간이 선택 기준이라면 실제 반복 횟수와 입력 크기를 맞춰 측정하고, 구분자를 넣은 결과와 넣지 않은 결과를 같은 연산으로 비교하지 않는다.

## References

- [RFC 4180 §2 · CSV 필드의 쉼표와 따옴표](https://www.rfc-editor.org/rfc/rfc4180#section-2)
- [JDK · String.join](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#join%28java.lang.CharSequence,java.lang.Iterable%29)
- [JDK · StringBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
- [Baeldung: Java String Concatenation Methods](https://www.baeldung.com/java-string-concatenation-methods)
