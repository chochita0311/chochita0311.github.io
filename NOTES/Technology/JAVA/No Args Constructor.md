---
id: 49
slug: no-arg-constructors-in-jpa-entities
title: "No-Arg Constructors in JPA Entities"
summary: "JPA용 기본 생성자는 보통 `protected`로 두고, 도메인 규칙은 공개 생성자나 정적 팩토리에서 검사함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# No-Arg Constructors in JPA Entities

`new Member("kim")`으로 새 회원을 만드는 경로와 데이터베이스에서 기존 회원을 복원하는 경로는 시작할 때 가진 정보가 다르다. 전자는 이름을 검증해야 하고, 후자는 이미 저장된 값을 엔티티에 채워야 한다.

## JPA가 인자 없는 생성자를 요구하는 이유

Jakarta Persistence 3.2는 엔티티에 `public` 또는 `protected`인 인자 없는 생성자를 요구한다. 구현체는 그 생성자를 호출해 엔티티를 만든 뒤 매핑된 상태를 복원할 수 있다. 이렇게 하면 구현체가 엔티티마다 어떤 업무용 생성자에 어떤 열을 넘겨야 하는지 알 필요가 없다.

리플렉션으로 생성자를 호출하거나 엔티티를 상속하는 프록시가 상위 생성자를 호출하는 것은 구현에서 볼 수 있는 경로다. 스펙이 공유하는 것은 생성자 계약이고, 특정 `find`가 언제나 프록시 서브클래스를 만든다는 뜻은 아니다. Spring의 JPA 입문 예제도 프레임워크가 쓸 인자 없는 생성자와 애플리케이션용 생성자를 함께 둔다.

## `protected` 생성자와 공개 생성자의 역할

```java
@Entity
public class Member {
    @Id
    @GeneratedValue
    private Long id;
    private String name;

    protected Member() {
    }

    public Member(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("name is required");
        }
        this.name = name;
    }

    public String getName() { return name; }
}
```

`new Member(" ")`는 공개 생성자에서 실패한다. 다른 패키지의 일반 호출자는 `new Member()`를 쓸 수 없으므로 이름을 받는 생성자나 같은 검사를 수행하는 정적 팩토리를 거친다. 프레임워크는 `protected Member()`를 사용할 수 있다.

이 예제는 `@Id`를 필드에 두어 필드 접근을 사용한다. 기존 행을 조회할 때는 구현체가 공개 생성자의 이름 검사를 거치지 않고 생성한 객체의 필드에 매핑 값을 채운다. 이 경로까지 유효한 이름을 요구하려면 기존 데이터와 데이터베이스 제약을 별도로 살펴야 한다.

### 인자 없는 생성자를 지우거나 private으로 바꾸면?

Java는 생성자를 하나도 선언하지 않은 클래스에만 기본 생성자를 자동으로 만든다. `Member(String)`만 남기면 `Member()`는 자동으로 생기지 않는다. `private`으로 바꾸면 특정 구현체에서 조회할 수 있어도 Jakarta Persistence가 요구하는 접근 수준을 충족하지 못한다.

Hibernate ORM 7.4.15.Final과 H2 2.4.240에서 생성자 호출 횟수를 기록하고 회원을 저장한 뒤 `EntityManager.clear()`로 1차 캐시를 비웠다. 다음 `find`에서 `protected` 생성자가 한 번 호출되고 저장한 이름이 복원됐다. `private`으로 바꾼 실험도 이 구현체의 같은 조회 경로에서는 성공했다. Hibernate 7.4 가이드에서는 런타임 프록시를 생성하려면 생성자에 적어도 패키지 접근 권한이 있어야 한다고 설명한다. 이 `find` 실험은 그 프록시 경로나 다른 JPA 구현체에서의 호환성까지 확인하지 않는다.

같은 조회를 재현하려면 활성 트랜잭션에서 `persist(member) → flush() → clear() → find(Member.class, id)` 순서로 실행한다. `id`는 flush를 마친 회원의 식별자다. `flush()`로 INSERT를 DB에 보낸 뒤 `clear()`로 1차 캐시를 비운다. 실제 SELECT까지 관찰하려면 2차 캐시를 끄거나 이 조회에서 캐시 읽기를 우회하고 SQL 로그를 확인한다. 두 생성자의 호출을 구분하려면 공개 생성자로 새 회원을 만드는 단계가 끝난 후 조회 전후의 호출 횟수를 비교한다.

### 메모리 DB에서 재조회 경로 실행하기

Jakarta Persistence 3.2, Hibernate ORM 7.4.15.Final, H2 2.4.240이 클래스패스에 있으면 다음과 같이 예제 엔티티만 등록할 수 있다. 빈 메모리 DB에 스키마를 만들고, 2차 캐시를 끈다.

```java
var config = new PersistenceConfiguration("constructor-demo")
    .managedClass(Member.class)
    .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:constructor_demo")
    .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create")
    .property("hibernate.cache.use_second_level_cache", false)
    .property("hibernate.show_sql", true);

try (var factory = config.createEntityManagerFactory()) {
    factory.runInTransaction(em -> {
        Member original = new Member("Kim");
        em.persist(original);
        em.flush();
        Object id = factory.getPersistenceUnitUtil().getIdentifier(original);
        em.clear();
        Member loaded = em.find(Member.class, id);
        System.out.println(loaded.getName());
    });
}
```

`em.clear()` 뒤의 SELECT와 출력 `Kim`을 함께 확인한다. 조회 직전에 인자 없는 생성자에 중단점을 두면 DB 행으로 객체를 다시 만드는 경로를 따라갈 수 있다. 비교할 때는 그 생성자의 접근 수준만 바꾸고 DB와 호출 순서는 그대로 둔다.

## Lombok을 쓸 때의 접근 수준

`@NoArgsConstructor(access = AccessLevel.PROTECTED)`는 예제의 인자 없는 생성자를 생성한다. 이름 검증은 여전히 공개 생성자나 정적 팩토리가 맡는다. 엔티티에 어떤 생성자가 실제로 공개되는지를 보면 손으로 작성한 경우와 같은 기준을 적용할 수 있다.

## References

- [Jakarta Persistence 3.2 · 코드로 영속성 단위 구성하기](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/PersistenceConfiguration.html)
- [Hibernate ORM 7.4 · 인자 없는 생성자와 런타임 프록시](https://docs.hibernate.org/orm/7.4/userguide/html_single/Hibernate_User_Guide.html#entity-pojo-constructor)
- [JLS §8.8.9 · 기본 생성자가 생기는 조건](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
- [Project Lombok · 생성자 생성](https://projectlombok.org/features/constructor)
- [Jakarta Persistence 3.2 · 엔티티 생성자 계약](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2#a18)
- [Spring Guide: Accessing Data with JPA](https://github.com/spring-guides/gs-accessing-data-jpa)
- [Spring, JPA에 기본 생성자가 필요한 이유](https://velog.io/@yebali/Spring-JPA%EC%97%90-%EA%B8%B0%EB%B3%B8-%EC%83%9D%EC%84%B1%EC%9E%90%EA%B0%80-%ED%95%84%EC%9A%94%ED%95%9C-%EC%9D%B4%EC%9C%A0)
- [인프런: no args constructor를 개발자에게 강제하는 이유](https://www.inflearn.com/community/questions/482663/no-args-constructor%EB%A5%BC-%EA%B0%9C%EB%B0%9C%EC%9E%90%EC%97%90%EA%B2%8C-%EA%B0%95%EC%A0%9C%ED%95%98%EB%8A%94-%EC%9D%B4%EC%9C%A0)
