---
id: 75
slug: storing-json-with-jpa-and-hibernate
title: "Storing JSON with JPA and Hibernate"
summary: "저장·복원만 하면 `AttributeConverter`로 문자열에 매핑하고, DB의 JSON 기능이 필요하면 Hibernate 6 이상의 JSON 매핑을 검토함"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Storing JSON with JPA and Hibernate

설정 객체 `{"enabled":true}`를 ID로 저장하고 통째로 다시 읽는다면 JSON 문자열을 담는 열이면 충분하다. 요구가 “`enabled`가 참인 행만 DB에서 찾기”로 바뀌면 열 타입, DB의 JSON 연산자와 인덱스까지 선택에 들어온다. Java 필드가 `Map`이라는 사실만으로 둘 중 어느 계약인지 결정되지 않는다.

## AttributeConverter로 문자열 열에 저장하고 복원하기

Jakarta Persistence의 `AttributeConverter<X,Y>`에서 `X`는 엔티티 속성, `Y`는 DB에 넘길 Java 타입이다. 다음은 Jackson 3로 맵을 문자열에 매핑하는 예다. 이 변환기가 만든 매퍼는 웹 응답용 매퍼와 설정을 공유하지 않는다.

```java
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.Map;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Converter
public class JsonMapConverter implements AttributeConverter<Map<String, Object>, String> {
    private static final JsonMapper MAPPER = JsonMapper.builder().build();
    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {};

    @Override
    public String convertToDatabaseColumn(Map<String, Object> value) {
        if (value == null) return null;
        try {
            return MAPPER.writeValueAsString(value);
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Cannot encode JSON column", e);
        }
    }

    @Override
    public Map<String, Object> convertToEntityAttribute(String stored) {
        if (stored == null) return null;
        try {
            return MAPPER.readValue(stored, MAP_TYPE);
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Cannot decode JSON column", e);
        }
    }
}
```

```java
@Convert(converter = JsonMapConverter.class)
private Map<String, Object> settings;
```

`Map.of("enabled", true)`는 `{"enabled":true}`로 저장되고 읽을 때 `enabled`가 불리언인 맵으로 돌아온다. Java `null`과 SQL `NULL`은 양쪽에서 그대로 유지한다. 문자 `{`만 저장한 행은 유효한 JSON이 아니므로 변환기가 원인을 담은 예외를 낸다. 스키마에는 직렬화 결과를 담을 크기의 문자열 열을 준비한다.

객체 전체만 저장하고 ID로 다시 읽는다면 `VARCHAR`나 `TEXT`를 사용하는 이 방식이 단순하다. 변환 계약은 JPA 표준이고 DB에는 문자열이 전달된다.

### ObjectMapper 설정과 Map·값 객체의 선택

Jackson 2를 쓰는 프로젝트에서는 `com.fasterxml.jackson.databind.ObjectMapper`와 `com.fasterxml.jackson.core.type.TypeReference`를 사용하고 `JsonProcessingException`을 처리한다. 웹 응답의 매퍼만 바꿨다면 예제 변환기의 매퍼는 여전히 자체 설정으로 쓴다.

`Map<String, Object>`에서는 키의 철자나 값의 타입이 달라져도 호출자가 캐스팅할 때까지 오류를 놓칠 수 있다. 구조가 고정돼 있다면 값 객체나 DTO에 필드를 선언하고 날짜·시간이 어떤 문자열이나 숫자로 저장되는지, 숫자 타입을 어떻게 복원하는지, 알 수 없는 필드를 허용할지를 정한다. 설정을 바꿀 때는 이전 형식으로 저장한 행을 새 코드로도 읽어 본다.

## Hibernate JSON 타입 매핑과 조건 검색

Hibernate 6 이상에서는 변환기 대신 속성에 `@JdbcTypeCode(SqlTypes.JSON)`을 붙여 JSON 매핑을 선택할 수 있다. MySQL의 `JSON`, PostgreSQL의 `jsonb`처럼 해당 DB와 방언이 지원하는 열 타입에 맞춰 스키마를 준비한다. 문자열 열을 JSON으로 변환해 검색할 수 있는 DB도 있지만, 어떤 연산자와 인덱스를 쓸 수 있는지는 열 타입과 벤더에 달려 있다. PostgreSQL의 `jsonb` 열은 올바른 JSON 구문만 받아들이므로 직접 SQL로 쓸 때도 잘못된 JSON을 거절한다. `enabled`가 필수인지처럼 문서 안의 구조를 제한하려면 별도 제약을 둔다. 어노테이션 자체가 인덱스를 생성하지는 않는다.

```java
@JdbcTypeCode(SqlTypes.JSON)
private Map<String, Object> settings;
```

이 경로에서는 Hibernate의 `FormatMapper`가 Java 값과 JSON 사이를 변환한다. 앞에서 만든 `JsonMapConverter`의 매퍼는 이 속성에 사용되지 않는다. Hibernate 6.4.1.Final과 H2의 JSON 열로 같은 맵을 저장하고 다시 읽었을 때, JSON 라이브러리가 Jackson 3.1.8뿐이면 Hibernate가 호환 매퍼를 찾지 못했고 Jackson 2.15.3을 둔 실행에서는 불리언 `true`가 복원됐다. 사용하는 Hibernate 릴리스가 인식하는 JSON 라이브러리를 두거나 `hibernate.type.json_format_mapper`로 호환 구현을 지정한 뒤, 실제 속성의 저장과 재조회를 확인한다.

Hibernate ORM 7.3에는 Jackson 3용 JSON 매퍼가 추가됐다. Jackson 2와 3을 모두 두면 기본 선택은 Jackson 2다. 7.3에서 Jackson 3을 명시하려면 Hibernate 속성 `hibernate.type.json_format_mapper=jackson3`를 지정한다. 업그레이드를 검증할 때는 새 객체를 쓰는 경우와 이전 버전이 남긴 행을 읽는 경우를 각각 확인한다. HTTP 응답의 Jackson 버전만 확인해서는 DB 속성에 쓰인 매퍼를 알 수 없다.

예를 들어 PostgreSQL의 `settings`가 `jsonb`라면 다음 조건은 객체 안에 불리언 `true`인 `enabled`가 있는 행을 찾는다. 이 조건에서 JSON 문자열 `"true"`와 불리언 `true`는 다른 값이다.

```sql
SELECT id
FROM preference
WHERE settings @> '{"enabled": true}'::jsonb;
```

DB가 문서 타입과 연산자를 이해하면 조건에 맞는 인덱스를 설계할 수 있다. 여기서는 `@>`를 지원하는 GIN 인덱스가 후보이며, 실제 데이터에서 선택되는지는 실행 계획으로 확인한다. MySQL로 옮긴다면 대상 방언, JSON 함수, 인덱스 설계도 바뀐다. 문자열 변환기의 왕복 테스트만으로는 이 검색 경로를 검증하기 어렵다.

### 추가 타입이 필요한 경우와 Hypersistence Utils

Hibernate에서 JSON이나 배열·사용자 정의 타입의 기본 지원이 부족하던 버전에서는 `hibernate-types`가 이를 보완했다. 현재 프로젝트 이름은 Hypersistence Utils다. 기본 JSON 매핑이 요구를 충족하면 그 경로를 쓰고, 추가 타입이나 매핑 기능이 필요할 때 사용하는 Hibernate 릴리스와 호환되는 모듈을 고른다.

## References

- [Hibernate ORM 7.3 · Jackson 2와 3의 선택 규칙](https://docs.hibernate.org/orm/7.3/whats-new/#jackson-3-support)
- [Baeldung: Persist a JSON Object Using Hibernate](https://www.baeldung.com/hibernate-persist-json-object)
- [Baeldung: Hibernate Types Library](https://www.baeldung.com/hibernate-types-library)
- [JPA에서 MySQL JSON 타입 사용하기](https://velog.io/@happyjamy/JPA-%EC%97%90%EC%84%9C-MySql-Json-%ED%83%80%EC%9E%85-%EC%82%AC%EC%9A%A9%ED%95%98%EA%B8%B0-hibernate-6-%EC%9D%B4%EC%83%81)
- [Hibernate ORM 6.4 · JSON 라이브러리 선택과 매퍼 설정](https://docs.hibernate.org/orm/6.4/userguide/html_single/#basic-mapping-json)
- [Hibernate ORM · JSON 매핑](https://docs.hibernate.org/orm/7.1/userguide/html_single/#basic-mapping-json)
- [Baeldung: Jackson ObjectMapper Tutorial](https://www.baeldung.com/jackson-object-mapper-tutorial)
- [Jackson 2와 3의 패키지·예외 차이](https://github.com/FasterXML/jackson/blob/main/jackson3/MIGRATING_TO_JACKSON_3.md)
- [Hypersistence Utils · Hibernate 버전별 모듈](https://github.com/vladmihalcea/hypersistence-utils)
- [PostgreSQL 18 · jsonb 포함 연산과 GIN 인덱스](https://www.postgresql.org/docs/18/datatype-json.html#JSON-CONTAINMENT)
