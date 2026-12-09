---
id: 25
slug: bean-validation-vs-jpa-column-constraints
title: "@NotNull and @Size vs. @Column"
summary: "`@NotNull`·`@Size`는 검증 시점의 입력을 검사하며, `@Column`은 저장할 열의 길이와 null 허용 여부를 매핑함"
tags:
  - java
  - validation
  - hibernate
  - notnull
  - size
created: 2026-04-05
updated: 2026-12-07
---

# @NotNull and @Size vs. @Column

닉네임 길이를 제한하는 필드에는 두 번의 검사 기회가 있다. 요청 검증에서는 `@Size`가 길이를 보고 `@NotNull`이 누락을 잡는다. 직접 SQL로 쓰는 경우에도 같은 규칙이 필요하면 실제 테이블의 열 정의를 확인해야 한다.

## 먼저 레이어를 나눠서 봐야 한다

```java
@Entity
public class UserProfile {
    @Id
    private Long id;

    @NotNull
    @Size(max = 20)
    @Column(length = 20, nullable = false)
    private String nickname;
}
```

같은 닉네임에 붙인 세 선언은 적용되는 시점이 다르다. `@NotNull`은 검증할 때 값이 `null`인지 보고, `@Size`는 값이 있을 때 길이를 검사한다. Java `String`은 `length()`가 세는 UTF-16 코드 단위가 기준이다. 사용자가 화면에서 한 글자로 보는 이모지나 조합 문자는 여러 단위를 쓸 수 있다. 컬렉션·맵·배열에서는 원소 수가 기준이다. `@Column`은 영속성 제공자가 사용할 열 매핑으로, 문자열 열의 길이와 null 허용 여부를 스키마 생성에 전달한다.

## 왜 `@NotNull`이 중요한가

DB에 쓰기 전에 필수 입력을 거절하려면 요청 객체에 제약을 선언하고 검증을 실행한다. 예를 들어 `Validator` 인스턴스에서 `validator.validate(request)`를 호출하면 위반 항목을 얻는다. 프레임워크가 요청을 받을 때 검증하도록 설정할 수도 있다.

```java
public class SignupRequest {
    @NotNull
    @Size(min = 2, max = 20)
    private String nickname;
}
```

| 입력 <!-- row-header --> | 위반하는 제약 | 이유 |
| --- | --- | --- |
| `null` | `@NotNull` | `@Size`는 `null`을 허용함 |
| `"a"` | `@Size` | 길이 1은 최솟값보다 작음 |
| ASCII 문자 20개 | 없음 | 양쪽 경계값을 포함함 |
| 공백 두 개 `"  "` | 없음 | 값이 존재하고 길이가 2다. 공백만 있는 이름까지 거절하려면 `@NotBlank`가 필요함 |
| ASCII 문자 21개 | `@Size` | 최댓값을 초과함 |
| `"😀".repeat(11)` | `@Size` | 이 이모지는 UTF-16 코드 단위 두 개를 사용하므로 길이는 22 |

검증 제공자가 등록된 환경에서는 `validator.validateValue(SignupRequest.class, "nickname", input)`에 표의 값을 하나씩 넣어 이 속성의 위반 집합을 확인할 수 있다. 빈 집합이면 선언한 입력 제약을 통과한 것이다. 이 호출은 DB에 쓰기를 수행하지 않는다.

`@Column(nullable = false)`만 두면 요청 바인딩이 끝나도 누락된 입력이 그대로 남을 수 있다. DTO에서 먼저 검증하면 저장을 시도하기 전에 어떤 필드를 고쳐야 할지 돌려줄 수 있다. 엔티티 자체에도 지켜야 할 규칙이라면 영속화 시점의 엔티티 검증에 별도로 적용할 수 있다.

## `@Size`와 컬럼 길이를 같은 의미로 보면 안 되는 이유

ASCII 닉네임이라면 API가 50자까지 받고 DB는 255자 열을 유지할 수 있다. 반대로 저장 열은 50자여도 새 요청을 20자로 제한할 수 있다. 후자의 경우 ASCII 21자는 DB 열에 들어가도 요청의 `@Size(max = 20)`에서 거절된다. 정책을 좁히기 위해 이미 저장된 데이터까지 잘라 내거나, DB 열을 넓히면서 API의 허용 범위까지 바꿀 필요는 없다.

## Hibernate 자동 DDL 반영은 보너스로 보는 편이 낫다

Hibernate ORM과 Hibernate Validator가 연동된 스키마 생성에서는 엔티티의 `@NotNull`이 `NOT NULL`에, 문자열의 `@Size(max = ...)`가 열 길이에 영향을 줄 수 있다. 이 동작은 스키마를 생성할 때 적용된다. DTO 제약을 수정하는 것만으로 운영 DB의 기존 열이 바뀌지는 않으므로 적용된 DDL을 확인한다.

### 같은 값이 데이터베이스에 직접 들어오면

SQL로 `NULL`을 쓰는 배치에는 가입 DTO의 validator가 관여하지 않는다. 그 쓰기를 거절하는 것은 실제 열에 적용한 `NOT NULL` 제약이다. 요청에는 사용자에게 알려 줄 입력 규칙을, 엔티티에는 영속 모델의 제약과 매핑을, DB에는 어느 경로로 써도 지켜야 할 무결성 조건을 둔다.

## References

- [Jakarta Validation · @Size의 길이 기준과 null 처리](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta/validation/constraints/Size.html)
- [Jakarta Persistence · Column](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Column.html)
- [Hibernate Validator · DB 스키마 생성 연동](https://docs.hibernate.org/validator/8.0/reference/en-US/html_single/#validator-checkconstraints-db)
- [Hibernate는 `@Column`과 `@Size` 사용 시 길이를 어떻게 판단할까](https://melonturtle.netlify.app/hibernate-column-size/)
- [Jakarta Validation · @NotNull의 검증 대상](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta/validation/constraints/NotNull.html)
