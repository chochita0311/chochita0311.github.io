---
id: 48
slug: multiline-strings-with-text-blocks
title: "Multiline Strings with Text Blocks"
summary: "여러 줄 SQL·JSON은 Java 15부터 텍스트 블록으로 쓰고, 들여쓰기와 마지막 줄바꿈을 확인함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Multiline Strings with Text Blocks

여러 줄 JSON이 기대값과 같은지 테스트할 때는 닫는 `}` 뒤의 줄바꿈 한 글자도 결과에 영향을 준다. 먼저 같은 내용을 기존 문자열 리터럴과 텍스트 블록으로 각각 써 보자.

## 기존 방식이 왜 불편했나

일반 문자열 리터럴에서는 줄 사이에 넣을 `\n`을 적고, JSON의 따옴표를 `\"`로 이스케이프한 다음 `+`로 줄을 이어 붙인다. `String.join`으로 줄 사이에 구분자를 넣거나 `StringBuilder`에 한 줄씩 붙일 수도 있다. SQL이나 JSON이 길어지면 실제 데이터에서 바뀐 부분과 Java 문법상 필요한 기호를 따로 읽어야 한다.

## Java 15부터 표준인 텍스트 블록

```java
String escaped = "{\n" +
    "  \"name\": \"kim\",\n" +
    "  \"age\": 30\n" +
    "}";

String block = """
    {
      "name": "kim",
      "age": 30
    }""";

System.out.println(escaped.equals(block)); // true
```

텍스트 블록에서는 JSON의 따옴표와 줄바꿈을 눈에 보이는 대로 적는다. 공통으로 들여쓴 왼쪽 네 칸은 제거되고 `"name"`과 `"age"` 앞에 추가한 두 칸은 남는다. 닫는 `"""`를 마지막 `}` 바로 뒤에 두었으므로 두 문자열 모두 `}`로 끝난다. 구분자를 다음 줄의 `}`와 같은 열로 옮기면 블록은 `}\n`으로 끝나고 위의 `equals`는 `false`가 된다.

### 닫는 구분자의 열도 들여쓰기에 포함된다

```java
String sql = """
    SELECT 1
""";
System.out.println(sql.equals("    SELECT 1\n")); // true
```

닫는 구분자가 첫 열에 있으므로 공통으로 제거할 들여쓰기가 0칸이다. 구분자를 `SELECT`와 같은 열로 옮기면 값은 `"SELECT 1\n"`이 된다. 두 경우 모두 마지막 줄바꿈은 남는다. 일정한 들여쓰기와 마지막 줄바꿈은 각각 별도로 확인해야 한다.

## SQL·JSON·HTML과 테스트 예상값에 쓰기

정해진 SQL 쿼리, JSON 예제, HTML 템플릿 조각은 줄 단위 구조가 데이터의 일부다. 여러 줄을 소스 안에 그대로 유지하면 컬럼 하나, 속성 하나를 고쳤을 때 변경한 줄이 바로 보인다. 한 줄짜리 짧은 값에는 일반 문자열 리터럴로 충분하다.

### 테스트에서 예상 문자열을 비교할 때

테스트에서는 응답 JSON, SQL fixture, 예상 로그처럼 저장하려는 모양을 먼저 정한다. 로그 한 줄의 끝에 줄바꿈까지 있어야 한다면 닫는 구분자를 다음 줄에 두고, 바이트나 문자를 그대로 비교하는 응답에서는 끝문자와 들여쓰기를 실제 계약에 맞춘다. 구조가 보이는 덕분에 테스트 실패가 값의 차이인지 공백의 차이인지 추적하기도 쉽다.

## References

- [JDK · 텍스트 블록의 줄바꿈과 들여쓰기](https://docs.oracle.com/en/java/javase/21/text-blocks/index.html)
- [Baeldung: Java Multi-line String](https://www.baeldung.com/java-multiline-string)
- [Java language changes](https://docs.oracle.com/en/java/javase/21/language/java-language-changes-summary.html)
