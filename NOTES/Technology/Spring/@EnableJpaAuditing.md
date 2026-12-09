---
id: 23
slug: spring-data-jpa-auditing
title: "@EnableJpaAuditing"
summary: "생성·수정 시각을 자동 기록하고, 작성자나 수정자도 남기려면 `AuditorAware`로 현재 사용자를 제공함"
tags:
  - java
  - spring-data-jpa
  - auditing
  - jpa
created: 2026-04-05
updated: 2026-12-07
---

# @EnableJpaAuditing

글을 작성한 사람과 마지막으로 수정한 사람이 다르면 두 이름은 어디서 올까? JPA 제공자는 새 엔티티를 저장하기 전과 변경된 엔티티를 갱신하기 전에 등록된 `AuditingEntityListener`를 호출한다. 이 리스너가 Spring Data의 감사 처리기에 엔티티를 넘긴다. 감사 시각은 시간 제공자에서, 사용자 값은 애플리케이션이 제공하는 `AuditorAware<T>`에서 얻는다.

## 1. 감사 리스너와 현재 사용자 등록하기

설정 클래스에서 `@EnableJpaAuditing`으로 감사 기능을 활성화한다. 아래 `CurrentUser`는 현재 사용자 이름을 `Optional<String> username()`으로 제공하는 애플리케이션 빈이다. 엔티티의 사용자 필드 타입도 `String`이므로 `AuditorAware<String>`을 등록한다. 시각만 기록하면 이 빈은 생략할 수 있다.

```java
@Configuration
@EnableJpaAuditing
class Config {

    @Bean
    AuditorAware<String> auditorProvider(CurrentUser currentUser) {
        return currentUser::username;
    }
}
```

## 2. 공통 감사 필드를 상속하는 엔티티

감사 대상에는 `AuditingEntityListener`를 연결한다. 여러 엔티티가 같은 필드를 쓴다면 다음처럼 `@MappedSuperclass`에 모을 수 있다. JPA 감사 기능은 클래스패스에 `spring-aspects`가 필요하다.

```java
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
abstract class AuditedEntity {
    @CreatedDate
    Instant createdAt;
    @LastModifiedDate
    Instant updatedAt;
    @CreatedBy
    String createdBy;
    @LastModifiedBy
    String modifiedBy;
}

@Entity
class Article extends AuditedEntity {
    @Id @GeneratedValue
    Long id;
    String title;

    protected Article() {}
}
```

`protected Article()`은 JPA가 조회한 행으로 엔티티를 복원할 때 사용할 수 있는 인자 없는 생성자다. 업무용 생성자가 필요하면 이 생성자를 유지한 채 따로 둔다.

### 작성자와 수정자가 기록되는 시점

한 사용자가 새 `Article`을 저장하고 다른 사용자가 뒤에 제목을 수정해 flush하면, `createdBy`는 처음 사용자이고 `modifiedBy`는 두 번째 사용자가 된다. 기본 `modifyOnCreate=true`에서는 최초 저장 때에도 수정 시각과 수정자를 채운다. `AuditorAware`가 빈 `Optional`을 반환하면 그 시점의 사용자 값은 새로 설정하지 않는다.

## 3. 배치 작업에서 수정자를 정하는 곳

도메인 메서드가 `modifiedBy`를 직접 바꿔도 flush 때 리스너가 현재 사용자를 다시 쓸 수 있다. 감사 필드를 누가 기록할지 한 곳에서 정해야 요청과 배치가 같은 의미로 남는다. 배치 작업을 시스템 계정으로 남기려면 그 실행 문맥에서 쓸 주체를 제공한다. 배치 실행 ID처럼 다른 의미의 값은 별도 필드에 둔다.

### 벌크 갱신에서 리스너를 건너뛰는 경우

JPQL 벌크 `update`는 엔티티 갱신 콜백을 거치지 않는다. 같은 테이블을 변경해도 이 리스너가 `updatedAt`이나 `modifiedBy`를 채우지 않으므로, 벌크 경로에도 감사가 필요하면 해당 열을 변경문에 포함하는 등의 처리가 필요하다.

## References

- [AuditingEntityListener의 생성·갱신 처리](https://docs.spring.io/spring-data/jpa/reference/api/java/org/springframework/data/jpa/domain/support/AuditingEntityListener.html)
- [Spring Data JPA 감사 필드와 리스너 등록](https://docs.spring.io/spring-data/jpa/reference/auditing.html)
- [EnableJpaAuditing의 modifyOnCreate 기본값](https://docs.spring.io/spring-data/jpa/reference/api/java/org/springframework/data/jpa/repository/config/EnableJpaAuditing.html)
- [Jakarta Persistence의 벌크 갱신·삭제](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html)
- [JPA에서 변경 이력을 기록하는 방법](https://www.baeldung.com/database-auditing-jpa)
- [공통 감사 속성 예제](https://jizero-study.tistory.com/43) · [JPA 감사 설정 예제](https://web-km.tistory.com/42) · [Enable auditing using Spring Data JPA](https://medium.com/@manika09singh/enable-auditing-using-spring-data-jpa-2f62587ccb23)
- [Spring Data JPA 1.7 계열의 XML 감사 설정](https://docs.spring.io/spring-data/jpa/docs/1.7.0.DATAJPA-580-SNAPSHOT/reference/html/auditing.html)
