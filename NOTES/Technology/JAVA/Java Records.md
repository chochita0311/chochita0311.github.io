---
id: 51
slug: records-as-data-carriers
title: "Records as Data Carriers"
summary: "응답 DTO·조회 모델에는 `record`를 우선 검토하고, 같은 객체 안에서 상태를 계속 바꿔야 하면 일반 클래스를 씀"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Records as Data Carriers

회원 요약처럼 어떤 데이터를 공개하는지만으로 역할을 설명할 수 있는 타입은 `record`로 표현할 수 있다. 공개한 컴포넌트는 생성, 조회, 값 비교의 기준이 된다.

## 기본 예제와 record가 만들어 주는 메서드

```java
public record UserSummary(Long id, String name, String email) {
}
```

`id`, `name`, `email` 각각에 `private final` 필드와 `id()`, `name()`, `email()` 접근자가 생긴다. 모든 컴포넌트를 받는 표준 생성자(canonical constructor)와 컴포넌트에 기반한 `equals`, `hashCode`, `toString`도 제공된다.

### record가 좋은 이유

별도로 생성한 두 `UserSummary`의 `id`, `name`, `email` 값이 모두 같으면 기본 `equals`는 `true`를 반환한다. 컴포넌트를 추가하면 생성자·동등성·해시·문자열 표현도 같은 선언을 기준으로 바뀐다. 개발자가 생성자에는 필드를 추가하면서 동등성 계산에서는 빠뜨리는 실수를 줄이고, 어떤 데이터를 한 값으로 묶었는지 헤더에서 확인할 수 있다.

### 어디에 잘 맞나

API 응답 DTO와 조회 전용 프로젝션은 외부로 보낼 필드의 조합이 타입을 설명한다. 설정 값 객체나 테스트의 예상값은 같은 구성으로 만든 두 값이 동등하다는 점을 활용한다. 이때 레코드 헤더의 이름과 타입은 호출자가 의존하는 공개 계약이므로 공개할 데이터만 컴포넌트로 고른다.

## 응답을 만든 뒤 원본 리스트가 바뀐다면

```java
record SharedRoles(List<String> roles) {}

record RoleSnapshot(List<String> roles) {
    RoleSnapshot {
        roles = List.copyOf(roles);
    }
}

var input = new ArrayList<>(List.of("reader"));
var shared = new SharedRoles(input);
var snapshot = new RoleSnapshot(input);
input.add("editor");

System.out.println(shared.roles());   // [reader, editor]
System.out.println(snapshot.roles()); // [reader]
```

`SharedRoles`의 필드는 처음 받은 리스트를 계속 가리킨다. 참조를 다시 대입할 수 없어도 호출자가 그 리스트에 `"editor"`를 추가하면 이미 만들어 둔 응답에서 변경이 보인다. `RoleSnapshot`은 축약형 표준 생성자(compact constructor)에서 매개변수를 바꾼 뒤 그 값을 필드에 저장한다. `List.copyOf`는 원소 구성을 고정하고 여기서는 `String` 자체도 불변이라 생성 시점의 권한을 보존한다. 원소가 가변 객체라면 리스트를 복사한 뒤에도 그 객체의 상태는 바뀔 수 있다.

## 커스텀 생성자에서 검증하기

```java
public record Money(int amount) {
    public Money {
        if (amount < 0) {
            throw new IllegalArgumentException("amount must be non-negative");
        }
    }
}
```

`new Money(0)`은 허용하고 `new Money(-1)`은 필드가 채워지기 전에 거절한다. 컴포넌트에 적용할 검증·정규화는 생성자에, 해당 값으로부터 계산하는 동작은 메서드에 둘 수 있다. 이런 규칙이 있다는 사실만으로 일반 클래스를 써야 하는 것은 아니다.

## 어디에 안 맞나

같은 주문을 접수에서 배송으로 전이시키고 그때마다 불변식을 지켜야 하는 도메인 객체는 상태 변경과 그 변경을 허용하는 동작이 모델의 중심이다. 공개할 데이터와 내부 표현을 다르게 유지해야 하는 경우에도 일반 클래스가 자연스럽다. 프레임워크가 인자 없는 생성자나 상속을 요구하는지 확인하고, 생성·조회·동등성의 기준이 실제로 레코드 헤더와 일치할 때 응답·조회 모델에 `record`를 우선 검토한다.

예를 들어 Java 16에서 정식 도입된 `record`로 주문 금액을 표현할 수 있어도, 그 타입을 어디에 매핑할지는 별개의 문제다. Jakarta Persistence 3.2에서 주문처럼 독립된 ID와 생명주기를 갖는 `@Entity`는 record로 선언할 수 없다. 반면 주문 안에 포함되는 금액처럼 소유 엔티티의 일부로 저장할 값은 `@Embeddable` record로 선언할 수 있다. 주문 번호와 금액만 조회해 반환하는 DTO는 영속 타입으로 등록할 필요가 없다.

## References

- [OpenJDK · JDK 16의 Records](https://openjdk.org/jeps/395)
- [Jakarta Persistence 3.2 · 엔티티와 임베디드 값 타입](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2)
- [JLS §8.10 · 레코드의 구성 요소와 생성자](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
- [JDK · List.copyOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf%28java.util.Collection%29)
- [Baeldung: Java Record Keyword](https://www.baeldung.com/java-record-keyword)
- [A Comprehensive Guide to Java Records](https://medium.com/@mak0024/a-comprehensive-guide-to-java-records-2e8edcbd9c75)
