---
id: 70
slug: jackson-annotations
title: "Jackson Annotations"
summary: "DTO의 필드명·null 생략은 `@JsonProperty`·`@JsonInclude`로 정하고, 공통 규칙은 `ObjectMapper`에 둠"
tags:
  - technology
  - spring
  - java
  - jackson
  - json
created: 2026-04-20
updated: 2026-12-07
---

# Jackson Annotations

Java 필드 이름과 API의 JSON 키는 서로 다를 수 있고, 값이 없을 때 `null`을 보내는 것과 키를 생략하는 것도 다른 계약이다. 한 DTO의 예외는 어노테이션으로, 여러 DTO가 공유하는 기본값은 매퍼 설정으로 표현한다.

## @JsonProperty와 @JsonInclude의 직렬화 결과

외부 API가 사용자 이름을 `user_name`으로 받고, 이메일이 없으면 키 자체를 생략한다고 하자. Java에서 `name`이라는 이름을 그대로 쓰면서 이 계약을 DTO에 표현할 수 있다.

```java
public record UserResponse(
    @JsonProperty("user_name") String name,
    @JsonInclude(JsonInclude.Include.NON_NULL) String email
) {
}
```

| 직렬화할 값 <!-- row-header --> | 기본 매퍼에 위 어노테이션을 적용한 JSON |
| --- | --- |
| `new UserResponse("kim", null)` | `{"user_name":"kim"}` |
| `new UserResponse("kim", "")` | `{"user_name":"kim","email":""}` |

`@JsonProperty`는 JSON에서 사용할 이름을 지정한다. `@JsonInclude(NON_NULL)`의 기준은 값이 `null`인지다. 빈 문자열도 생략하는 계약이면 문자열 속성에 `NON_EMPTY`를 쓴다. 포함 여부는 직렬화 규칙이므로 요청에서 필수 값을 검사하는 일은 별도로 처리한다.

## 자주 쓰는 Jackson 어노테이션

| JSON 계약에서 바꿀 부분 <!-- row-header --> | 어노테이션 | 적용할 때 볼 점 |
| --- | --- | --- |
| 외부 필드 이름 | `@JsonProperty("user_name")` | Java 이름 `name`을 유지한 채 JSON에서 읽고 쓸 이름을 정한다. |
| 특정 속성 제외 | `@JsonIgnore` | 요청에서도 읽지 않고 응답에도 내보내지 않을 속성에 쓴다. |
| 값에 따라 응답에서 생략 | `@JsonInclude` | `null`, 빈 문자열 등을 구분한다. 같은 Java 속성이 입력에서 허용되는지는 별도 계약이다. |
| 날짜·시간 표현 | `@JsonFormat` | 예를 들어 `LocalDate` 속성 하나만 `yyyyMMdd`로 주고받는다면 그 속성에 패턴을 선언한다. |
| 불변 DTO 생성 | `@JsonCreator` | 역직렬화에 쓸 생성자 또는 정적 팩토리를 지정한다. JSON 객체의 각 키를 인자에 연결해야 하면 인자에도 `@JsonProperty`를 붙일 수 있다. |

## DTO 예외와 전역 기본값

한 제휴 API에서만 `user_name`을 요구한다면 해당 DTO에 이름을 명시하면 된다. 여러 API가 같은 이름 규칙이나 날짜 형식을 공유하면 공통 `ObjectMapper`의 naming strategy와 직렬화 설정에 둔다. 이렇게 하면 기본 형식을 바꿀 때 같은 어노테이션이 붙은 필드를 DTO마다 찾아 수정할 필요가 줄어든다.

Spring Boot 4의 기본 JSON 라이브러리인 Jackson 3에서는 `JsonMapper`를 빌더로 구성한다. 데이터 바인딩 클래스는 `tools.jackson.databind`에 있지만, 위의 속성 어노테이션은 `com.fasterxml.jackson.annotation` 패키지를 그대로 쓴다.

## References

- [Jackson annotations · 이름 지정과 직렬화 계약](https://github.com/FasterXML/jackson-annotations)
- [Jackson · NON_NULL과 NON_EMPTY](https://github.com/FasterXML/jackson-annotations/blob/2.21/src/main/java/com/fasterxml/jackson/annotation/JsonInclude.java)
- [Spring Boot · 기본 JSON 매퍼](https://docs.spring.io/spring-boot/reference/features/json.html)
- [Jackson 3 마이그레이션 가이드](https://github.com/FasterXML/jackson/blob/main/jackson3/MIGRATING_TO_JACKSON_3.md)

- https://www.baeldung.com/jackson-annotations
