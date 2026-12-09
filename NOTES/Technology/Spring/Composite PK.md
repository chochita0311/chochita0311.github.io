---
id: 62
slug: jpa-composite-keys-idclass-and-embeddedid
title: "Composite Keys with @IdClass and @EmbeddedId"
summary: "키 필드를 엔티티에 직접 두려면 `@IdClass`를, 값 객체 하나로 묶으려면 `@EmbeddedId`를 씀"
tags:
  - technology
  - spring
  - java
  - jpa
  - primary-key
  - entity-design
  - pk
created: 2026-04-20
updated: 2026-12-07
---

# Composite Keys with @IdClass and @EmbeddedId

한 계좌를 `(accountNumber, accountType)`으로 식별한다면 계좌 번호만 같은 두 행을 다른 계좌로 구분해야 한다. 레거시 테이블, 여러 열로 이루어진 자연 키, 연결 테이블처럼 스키마가 이런 식별 규칙을 가질 때 JPA는 그 키를 두 모양으로 표현한다.

## 1. 복합 키가 필요한 스키마

같은 `accountNumber`에 다른 `accountType`을 허용하는 기존 테이블에서 번호 하나만 `@Id`로 선언하면 서로 다른 계좌를 같은 식별자로 다루게 된다. 회원과 그룹의 연결을 표현하는 테이블도 한 회원이 여러 그룹에 속하고 한 그룹에 여러 회원이 있으므로, 같은 가입을 두 번 허용하지 않는다면 두 ID의 조합에 유일성이 필요하다. 이 유일성이 곧 기본 키인지, 별도 대리 키와 유일 제약으로 표현할지는 스키마 설계에서 정한다.

## 2. 키 필드를 엔티티에서 직접 읽는 `@IdClass`

```java
public record AccountId(String accountNumber, String accountType) {}
```

```java
@Entity
@IdClass(AccountId.class)
public class Account {
    @Id
    private String accountNumber;

    @Id
    private String accountType;
}
```

두 타입은 별도 파일에 둔다. 위처럼 기본 타입으로 이루어진 키는 엔티티의 각 `@Id`에 식별자 타입의 이름과 타입이 대응해야 한다. JPQL에서 계좌 유형은 `a.accountType`이다. 식별자 속성을 두 곳에 선언하므로 하나를 바꾸면 다른 쪽도 맞춰야 한다. 예제의 record 식별자는 Jakarta Persistence 3.2와 이를 지원하는 구현체를 전제로 한다.

## 3. 키를 하나의 값으로 다루는 `@EmbeddedId`

```java
@Embeddable
public class BookId implements Serializable {
    private String title;
    private String language;

    public BookId() {}

    public BookId(String title, String language) {
        this.title = title;
        this.language = language;
    }

    @Override
    public boolean equals(Object other) {
        if (!(other instanceof BookId id)) return false;
        return Objects.equals(title, id.title)
            && Objects.equals(language, id.language);
    }

    @Override
    public int hashCode() {
        return Objects.hash(title, language);
    }
}
```

```java
@Entity
public class Book {
    @EmbeddedId
    private BookId bookId;
}
```

`Book`은 `bookId` 하나로 식별된다. JPQL에서 언어를 조건에 넣을 때는 `b.bookId.language`처럼 키 안의 속성으로 들어간다. `new BookId("Guide", "en")` 두 개는 값이 같고, 두 번째 인자만 `"ko"`로 바꾸면 다른 키다. 매핑을 바꿔도 테이블에서 식별자를 구성하는 컬럼 수는 같다.

## 4. 동등성과 규격 버전

두 방식 모두 키 값으로 `equals`와 `hashCode`를 정의해야 한다. `AccountId` record의 기본 동등성에는 계좌 번호와 유형이 모두 포함되고, `BookId`의 구현 역시 제목과 언어를 함께 사용한다. 자바에서의 동등성은 키를 저장하는 DB 열의 동등성 규칙과 일치해야 한다. 위 `BookId`와 record 예제는 대소문자가 다른 문자열을 구별하는 키를 전제로 한다. DB가 대소문자를 무시하고 같은 값으로 취급한다면 단순 문자열 동등성을 그대로 쓸 수 없다.

| 적용 규격 <!-- row-header --> | 사용할 수 있는 복합 키 타입 |
| --- | --- |
| Jakarta Persistence 3.1 | public 클래스에 public 무인자 생성자가 있어야 하며 `Serializable`을 구현한다. |
| Jakarta Persistence 3.2 | 일반 클래스는 비추상 타입이고 public 또는 protected 무인자 생성자가 필요하다. record는 무인자 생성자를 요구하지 않는다. 모든 키 타입에 public 선언이나 `Serializable` 구현을 요구하지 않는다. |

## 5. `@IdClass`와 `@EmbeddedId` 중 어떤 방식을 고를까?

| 코드에서 필요한 표현 <!-- row-header --> | 선택에 영향을 주는 점 |
| --- | --- |
| 엔티티에서 계좌 유형처럼 키 구성 요소를 직접 읽는다 | `@IdClass`는 `a.accountType`처럼 속성 경로가 짧다. 이름과 타입을 ID 클래스와 엔티티 양쪽에 맞춰야 한다. |
| 엔티티 안에서도 식별자 전체를 값 객체로 다룬다 | `@EmbeddedId`는 엔티티에 키 속성 하나를 두고 `b.bookId.language`처럼 탐색한다. 키 내부의 구성을 한 타입에서 볼 수 있다. |

두 방식 모두 식별자 객체 전체를 조회 인자로 쓸 수 있다. 차이는 엔티티 안에서도 그 객체로 소유하는지, 각 속성을 펼쳐 소유하는지다. 새 스키마라면 해당 조합이 실제 식별 규칙인지 확인하고, 단일 대리 키를 쓸 때와 비교해 조회·다른 엔티티의 외래 키에 몇 개의 값을 전달해야 하는지 살핀다. 부모와의 연관관계가 키의 일부라면 일반 필드의 이름·타입 대응만으로는 설명되지 않는 파생 식별자 규칙도 확인해야 한다.

## References

- https://www.baeldung.com/jpa-composite-primary-keys
- [Jakarta Persistence 3.2 §2.4.1](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html)
- [Jakarta Persistence 3.1, Primary Keys and Entity Identity](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html)
