---
id: 24
slug: spring-data-jpa-modifying-queries
title: "@Modifying"
summary: "`@Modifying`을 붙인 `@Query`로 일괄 변경하면 DB와 이미 읽어 둔 엔티티의 상태가 어긋날 수 있음"
tags:
  - java
  - spring-data-jpa
  - modifying
  - jpa
  - flushautomatically
created: 2026-04-05
updated: 2026-12-07
---

# @Modifying

`User`를 조회한 뒤 같은 트랜잭션에서 장기 미접속 사용자를 일괄 비활성화한다고 하자. DB의 `active`가 `false`로 바뀌어도 먼저 읽은 자바 객체에는 `true`가 남을 수 있다. JPQL 벌크 갱신은 조건에 맞는 행을 직접 바꾸기 때문이다.

## 어떤 저장소 메서드에 `@Modifying`이 필요한가?

저장소에서 `@Query`로 `update`·`delete` 또는 쓰기용 네이티브 쿼리·DDL을 선언할 때 `@Modifying`을 붙인다. 이 표시는 Spring Data가 조회 결과를 읽는 대신 변경 쿼리로 실행하도록 한다. 트랜잭션은 별도로 설정한다. 아래 메서드는 쓰기 트랜잭션 안에서 실행하고 영향받은 엔티티 수를 반환한다. 서비스가 이미 쓰기 트랜잭션을 열었다면 그 경계에 참여한다.

```java
@Transactional
@Modifying(flushAutomatically = true, clearAutomatically = true)
@Query("update User u set u.active = false where u.lastLoginDate < :date")
int deactivateUsers(@Param("date") LocalDate date);
```

### 일괄 갱신과 엔티티 변경 감지

관리 중인 `User`의 setter를 호출하면 JPA가 변경을 감지해 flush 때 반영할 수 있다. 위 메서드는 엔티티를 하나씩 읽지 않고 조건에 맞는 대상에 변경 쿼리를 실행한다. 반환값은 갱신된 엔티티 수다. 예를 들어 마지막 로그인일이 기준일보다 이른 행이 정확히 하나이고 그 회원이 활성 상태라면 `1`을 기대할 수 있다. 조건절은 날짜만 검사하므로 비활성 사용자의 행도 일치할 수 있다. `0`이 나오면 다른 날짜가 바인딩됐는지, 대상의 마지막 로그인일이 실제로 기준일보다 이전인지 살핀다. 벌크문이 갱신한 각 행에는 `@PreUpdate` 같은 엔티티 콜백이 호출되지 않는다. 앞선 flush에서 별도로 반영되는 관리 엔티티의 변경에는 해당 콜백이 실행될 수 있다.

## 벌크 쿼리 앞에서 flush하고 뒤에서 clear하는 이유

1. `flushAutomatically = true`이면 실행 전에 보류 중인 엔티티 변경을 DB로 보낸다. flush 이후에도 트랜잭션은 계속된다.
2. 벌크 갱신은 `lastLoginDate < date`에 해당하는 사용자를 한 번에 바꾼다. 기준일과 같은 날에 로그인한 사용자는 그대로다.
3. `clearAutomatically = true`이면 실행 뒤 영속성 컨텍스트 전체를 비운다. 이전 객체 참조의 값은 그대로지만, 같은 ID를 다시 조회하면 바뀐 상태를 읽는다.

두 옵션의 기본값은 모두 `false`다. clear를 생략하면 같은 컨텍스트의 재조회가 예전 객체를 돌려줄 수 있다. 반대로 flush되지 않은 다른 변경까지 남아 있는 상태에서 clear하면 그 변경도 잃을 수 있다.

### `clearAutomatically`만 켜면 어떻게 될까?

예를 들어 이미 읽은 만료 토큰을 일괄 삭제한 뒤의 재조회를 새 상태로 시작하려면, 쓰기 트랜잭션에서 다음과 같이 선언할 수 있다.

```java
@Modifying(clearAutomatically = true)
@Query("delete from SessionToken t where t.expiresAt < :cutoff")
int deleteExpired(@Param("cutoff") Instant cutoff);
```

이 설정은 삭제 뒤에 컨텍스트 전체를 비우지만 Spring Data가 쿼리 전에 별도의 `flush()`를 요청하지는 않는다. JPA 제공자의 일반 자동 flush 규칙은 여전히 적용된다. 같은 트랜잭션에서 수정한 다른 엔티티에 아직 DB로 보내지 않은 값이 있으면 clear와 함께 잃을 수 있다. 그 변경도 보존해야 한다면 위 사용자 예제처럼 먼저 flush한 다음 clear한다. 반대로 개별 엔티티의 콜백까지 필요하면 벌크 삭제와 다른 경로를 골라야 한다.

다음은 Spring Data JPA 4.1.3, Hibernate ORM 7.4.15.Final, H2 2.4.240에서 서로 다른 두 저장소 메서드를 실행한 결과다. 각 쓰기 트랜잭션의 JPA flush 모드를 `COMMIT`으로 두고, 먼저 다른 테이블의 관리 중인 문서 이름을 `old`에서 `pending`으로 바꿨다.

| 이어서 실행한 저장소 메서드 <!-- row-header --> | 벌크문 실행 뒤 같은 문서를 재조회한 결과 |
| --- | --- |
| `deleteExpired`로 토큰 1건 삭제, clear만 요청 | 원래 문서 객체는 분리되고, DB에서 다시 읽은 문서의 이름은 `old`였다. 쿼리 전에 DB로 보내지 않은 변경이 사라졌다. |
| `deactivateUsers`로 사용자 1명 갱신, flush와 clear 모두 요청 | 다시 읽은 문서의 이름은 `pending`이었다. 먼저 읽은 사용자 객체는 여전히 `active=true`였고 재조회한 객체만 `false`였다. |

표에서는 flush 옵션과 함께 JPQL과 대상 테이블도 바뀐다. **flush 옵션만 바꾼 비교**에서는 매번 문서 이름을 `old`로 복원하고 같은 사용자를 활성 상태로 준비했다. 두 실행 모두 `COMMIT` 모드의 쓰기 트랜잭션에서 문서 이름을 `pending`으로 바꾼 뒤 같은 JPQL과 기준일로 `deactivateUsers`를 실행했다. `clearAutomatically=true`를 유지하고 `flushAutomatically`만 바꿨다. 끈 실행에서는 벌크문만 실행됐고 재조회한 문서의 이름은 `old`였다. 켠 실행에서는 문서 `UPDATE`가 같은 벌크문보다 먼저 나갔고 재조회 결과는 `pending`이었다. 두 실행 모두 clear 앞에서 들고 있던 자바 참조에는 `pending`이 남았다. JPA의 `COMMIT` 모드 자체는 질의 전에 미반영 변경이 보일지를 보장하지 않는다.

## 이름 기반 `deleteBy…`와 벌크 삭제의 콜백

이름 기반 `deleteBy…`는 대상 엔티티를 읽어 개별 삭제하므로 `@PreRemove`를 실행할 수 있다. 많은 대상을 읽으면 메모리와 처리 비용도 커진다. `@Modifying @Query("delete …")`는 DB에서 일괄 삭제해 각 엔티티의 `@PreRemove`를 호출하지 않는다. 파생 삭제 메서드와 직접 구현한 저장소 메서드에는 `@Modifying`을 붙일 필요가 없다.

## References

- [Spring Data JPA 변경 쿼리와 이름 기반 삭제](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html#jpa.modifying-queries)
- [Spring Data JPA 4.1.3 · 변경 쿼리의 flush·실행·clear 순서](https://github.com/spring-projects/spring-data-jpa/blob/4.1.3/spring-data-jpa/src/main/java/org/springframework/data/jpa/repository/query/JpaQueryExecution.java)
- [Modifying의 flushAutomatically와 clearAutomatically](https://docs.spring.io/spring-data/jpa/reference/api/java/org/springframework/data/jpa/repository/Modifying.html)
- [저장소 메서드의 트랜잭션 경계](https://docs.spring.io/spring-data/jpa/reference/jpa/transactions.html)
- [@Modifying 사용 예](https://www.baeldung.com/spring-data-jpa-modifying-annotation)
