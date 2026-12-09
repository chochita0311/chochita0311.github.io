---
id: 66
slug: jackson-json-date-formatting
title: "Formatting JSON Dates"
summary: "날짜 형식은 필드별로 `@JsonFormat`에, 공통 규칙은 Boot가 쓰는 매퍼의 타입별 설정에 두며, 오프셋을 보낼 때는 이를 담는 시간 타입을 선택함"
tags:
  - technology
  - spring
  - java
  - jackson
  - json
  - datetime
created: 2026-04-20
updated: 2026-12-07
---

# Formatting JSON Dates

연락처의 생일은 `"2000-03-04"`, 마지막 수정 시각은 `"2026-06-01 09:15:07"`로 보내야 한다고 하자. 생일에는 시각이 필요 없고, 이 응답의 수정 시각에는 초가 필요하다. DTO에 두 표현을 각각 선언할 수 있다.

## 1. 필드 단위 포맷을 `@JsonFormat`으로 지정하기

```java
public class Contact {

    @JsonFormat(pattern = "yyyy-MM-dd")
    public LocalDate birthday;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    public LocalDateTime lastUpdate;
}
```

## 2. Java Time API에서 날짜·시각·시간대를 고르는 기준

이 예제의 `LocalDateTime`과 패턴에는 시간대나 UTC 오프셋이 없다. `09:15`가 서로 다른 지역에서 같은 순간을 뜻해야 한다면 `Instant`나 오프셋을 담은 `OffsetDateTime`을 쓰고 JSON 표현에도 `Z` 또는 `+09:00` 등을 남긴다. 지역 시간대 자체가 계약이라면 `ZonedDateTime`을 선택하고 지역 ID도 전송할지 정한다. 포맷만 바꿔서는 원래 값에 없던 시간대를 복원할 수 없다.

생일은 어디서 읽어도 같은 달력 날짜여야 하므로 `LocalDate`에 맞는다. 반면 미래의 현지 영업 시작 시각처럼 어느 지역인지 별도 문맥으로 정하는 값에는 `LocalDateTime`이 맞을 수 있다. 서버의 기본 시간대를 암묵적으로 쓰면 테스트와 배포에서 같은 문자열을 다르게 해석할 수 있으므로, 순간을 주고받을 때는 입력과 응답 양쪽에서 시간대 계약을 정한다.

## 3. 모든 DTO에서 같은 타입을 같은 형식으로 보내기

Boot 4의 기본 매퍼는 Jackson 3의 `tools.jackson.databind.json.JsonMapper`다. 다음 빈을 구성 클래스에 등록하면 Boot가 생성하는 매퍼에서 별도 필드 형식이 없는 `LocalDateTime`에도 같은 패턴을 적용할 수 있다.

```java
@Bean
JsonMapperBuilderCustomizer localDateTimeFormat() {
    return builder -> builder.withConfigOverride(LocalDateTime.class,
        overrides -> overrides.setFormat(JsonFormat.Value.forPattern("yyyy-MM-dd HH:mm:ss")));
}
```

`JsonMapperBuilderCustomizer`는 `org.springframework.boot.jackson.autoconfigure`, `JsonFormat`은 `com.fasterxml.jackson.annotation`에 있다. 예를 들어 `2026-06-01T09:15:07.987`을 쓰면 JSON에는 `"2026-06-01 09:15:07"`이 남고, 다시 읽은 값의 소수 초는 0이다. 날짜 형식 하나로 표현되지 않는 변환이라면 타입용 serializer와, 그 형식의 요청도 받아야 할 때 deserializer를 모듈에 함께 등록한다.

공통 포맷이면 같은 어노테이션을 모든 DTO에 반복하기보다 매퍼 한 곳을 설정한다. 예외 응답을 확인할 때는 선택한 필드 외에 같은 타입의 다른 DTO도 직렬화해 전역 설정이 의도한 범위에만 적용됐는지 본다.

## 4. Boot 3에서 `spring.jackson.date-format`을 바꿨는데 그대로라면

```properties
spring.jackson.date-format=yyyy-MM-dd HH:mm:ss
spring.jackson.time-zone=Asia/Seoul
```

Boot 3와 Jackson 2에서 이 설정은 `java.util.Date`와 `Calendar`에 사용하는 `DateFormat`과 시간대를 설정한다. `LocalDate`·`LocalDateTime`은 Java Time 모듈의 serializer를 사용하므로 이 설정만으로 `LocalDateTime`의 구분자가 `T`에서 공백으로 바뀌지 않는다. 한 필드만 다르면 위 `@JsonFormat`으로 지정한다. 공통 규칙이라면 `DateTimeFormatter`를 쓰는 타입별 serializer와 필요한 deserializer를 Boot의 `ObjectMapper`에 등록한다.

기존 응답에 `Date`와 `LocalDateTime`이 섞여 있다면 대표 값을 하나씩 같은 HTTP 매퍼로 써 본다. 전자에서만 `Asia/Seoul`이 반영됐다고 해서 후자의 값에 오프셋이 생기는 것은 아니다.

Boot 3의 기본 Jackson 2 구성을 유지하면서 위 포맷을 적용하려면 설정 클래스에 다음 빈을 둔다. `Jackson2ObjectMapperBuilderCustomizer`는 `org.springframework.boot.autoconfigure.jackson`에서, 두 변환기는 Jackson 2의 `com.fasterxml.jackson.datatype.jsr310` 아래 `ser`와 `deser` 패키지에서 가져온다.

```java
@Bean
Jackson2ObjectMapperBuilderCustomizer localDateTimeFormat() {
    var format = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    return builder -> {
        builder.serializers(new LocalDateTimeSerializer(format));
        builder.deserializers(new LocalDateTimeDeserializer(format));
    };
}
```

별도 필드 포맷이 없는 DTO에 앞의 수정 시각을 넣고 Boot가 주입한 `ObjectMapper`로 왕복한다. 출력 문자열은 `2026-06-01 09:15:07`이고 다시 읽은 값에는 원래의 `.987`이 남지 않는다. 초 단위 포맷으로 정한 API라면 입력과 출력 양쪽에서 같은 정밀도를 확인할 수 있다.

## References

- [Spring Boot 3.5 · 자동 구성된 Jackson 2 매퍼 사용자화](https://docs.spring.io/spring-boot/3.5/how-to/spring-mvc.html#howto.spring-mvc.customize-jackson-objectmapper)
- [Spring Boot 4의 Jackson 자동 구성](https://docs.spring.io/spring-boot/reference/features/json.html)
- [JsonMapperBuilderCustomizer](https://docs.spring.io/spring-boot/api/java/org/springframework/boot/jackson/autoconfigure/JsonMapperBuilderCustomizer.html)
- [LocalDateTime이 표현하는 날짜와 시각](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDateTime.html)
- [Boot 3의 JSON 날짜 포맷 예제](https://www.baeldung.com/spring-boot-formatting-json-dates)
- [Date와 LocalDateTime의 사용 예](https://velog.io/@yevini118/SpringBoot-Date-%EB%8C%80%EC%8B%A0-LocalDateTime-%EC%9D%84-%EC%82%AC%EC%9A%A9%ED%95%98%EC%9E%90)
