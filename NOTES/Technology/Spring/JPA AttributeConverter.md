---
id: 59
slug: jpa-attribute-converters
title: "JPA AttributeConverter"
summary: "DB에 남길 값이 enum 이름·순번과 다르면 명시적 코드값 매핑을 쓰고, 레거시 값 복원이나 오류 처리가 필요하면 `AttributeConverter`로 양방향 규칙을 정의함"
tags:
  - technology
  - spring
  - java
  - jpa
  - hibernate
  - attribute-converter
created: 2026-04-20
updated: 2026-12-07
---

# JPA AttributeConverter

`Status.APPROVED`를 기존 테이블에는 `"A"`로 써야 한다. `APPROVED`를 `ACCEPTED`로 바꿔도 DB와 다른 애플리케이션이 주고받는 값은 여전히 `"A"`여야 한다. 이때 무엇을 저장 계약으로 삼았는지가 중요하다.

## 1. `@Enumerated`와 `AttributeConverter`의 차이

| 매핑 <!-- row-header --> | 무엇이 저장되나? | 무엇을 바꾸면 기존 행의 의미가 달라지나? |
| --- | --- | --- |
| `@Enumerated(ORDINAL)` | `@EnumeratedValue`를 지정하지 않으면 enum 선언 순번 | 앞이나 중간에 상수를 추가하거나 순서를 바꾸는 경우 |
| `@Enumerated(STRING)` | `@EnumeratedValue`를 지정하지 않으면 상수 이름 | 기존 상수의 이름을 변경하는 경우 |
| `AttributeConverter<Status, String>` | 변환기가 반환한 문자열 | 변환기가 쓰거나 읽는 코드의 대응을 바꾸는 경우 |

순번은 작은 정수 열에 저장할 수 있어 공간을 아낄 여지가 있다. 실제 저장 크기는 DB의 열 타입에 달려 있고, 상수 순서를 바꾸면 과거 행의 의미도 바뀐다. DB에서 사람이 읽을 이름이 곧 계약이고 그 이름을 유지할 수 있으면 `@Enumerated(STRING)`으로 충분하다. 반면 짧은 코드나 숫자를 다른 시스템과 공유한다면 자바 상수의 이름·순번과 저장값을 독립적으로 유지하는 편이 낫다.

## 2. enum 코드값을 쓰고 읽는 두 변환 메서드

`@Converter`가 양방향 변환을 구현하고 엔티티의 해당 속성이 `@Convert`로 이를 선택한다. 같은 속성에 `@Enumerated`까지 함께 지정하는 방식은 이식 가능한 JPA 매핑이 아니다.

```java
@Converter
public class StatusConverter implements AttributeConverter<Status, String> {

    @Override
    public String convertToDatabaseColumn(Status attribute) {
        return attribute == null ? null : attribute.getCode();
    }

    @Override
    public Status convertToEntityAttribute(String dbData) {
        if (dbData == null) {
            return null;
        }
        return Status.fromCode(dbData);
    }
}
```

```java
enum Status {
    APPROVED("A"), REJECTED("R");

    private final String code;
    Status(String code) { this.code = code; }
    String getCode() { return code; }

    static Status fromCode(String code) {
        for (Status status : values()) {
            if (status.code.equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown status code: " + code);
    }
}
```

```java
@Convert(converter = StatusConverter.class)
private Status status;
```

`APPROVED`를 저장하면 `A`가 된다. 읽을 때 `A`는 `APPROVED`로, `R`은 `REJECTED`로 복원된다. null은 양방향 모두 null이다.

### 신규 상태·레거시 코드·알 수 없는 값

이 예제의 변환기에 `X`를 직접 넘기면 `IllegalArgumentException`이 발생한다. JPA가 변환기를 호출하다 예외를 받으면 제공자는 이를 `PersistenceException`으로 감싸고, 영속성 컨텍스트가 트랜잭션에 참여 중이면 해당 트랜잭션을 롤백 대상으로 표시한다. 예전 코드도 계속 읽어야 한다면 배포 전에 기존 코드 목록을 확인하고 그 값만 명시적으로 대응시킨다. 모르는 값을 모두 null로 바꾸면 데이터 오류와 실제 미입력을 구분할 수 없다.

새 상태에 코드를 부여할 때는 이전 버전의 애플리케이션도 그 값이 든 행을 읽는지 살핀다. 여러 버전이 동시에 읽는 동안에는 새 값을 쓰기 전에 읽는 쪽이 그 코드를 처리할 수 있어야 한다.

## 3. Jakarta Persistence 3.2의 `@EnumeratedValue`

Jakarta Persistence 3.2 이상에서는 enum 자체의 `final` 필드에 `@EnumeratedValue`를 붙여 저장 코드를 지정할 수도 있다. 각 상수의 코드는 null이 아니어야 하고 서로 달라야 한다. `STRING` 매핑에는 `String`을, `ORDINAL` 매핑의 명시적 코드에는 `byte`·`short`·`int` 중 하나를 쓴다. 3.2를 지원하는 구현체에서 각 상수와 한 코드가 대응하면 이 방식으로 충분하다. 구형 JPA에 적용하거나 여러 레거시 코드를 같은 상태로 읽어야 한다면 변환기가 그 규칙을 표현할 수 있다.

## 4. 값 객체를 단일 컬럼으로 저장하는 경우

변환기는 enum 이외에도 값 객체 하나를 한 열의 문자열 등으로 저장할 때 쓸 수 있다. 내부 항목별로 검색·정렬·집계해야 한다면 별도 열이나 엔티티, DB가 제공하는 타입으로 표현했을 때의 질의 비용도 비교한다.

예를 들어 외부 식별자를 접두어와 번호로 구성하고 DB에서는 문자열 하나로 주고받는다면 변환기가 양쪽 표현을 오갈 수 있다. 반대로 DB에서 번호별로 범위 검색하거나 각 항목의 통계를 내야 한다면 하나의 문자열이나 JSON에 묶은 뒤 매번 분해하는 비용이 생길 수 있다. 각 값의 사용처까지 보고 열을 나눈다.

## References

- [Jakarta Persistence 3.2의 속성 변환과 enum 매핑](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html)
- [Jakarta Persistence 3.2 EnumeratedValue](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EnumeratedValue.html)
- [JPA enum 저장 방식 비교](https://www.baeldung.com/jpa-persisting-enums-in-jpa)
