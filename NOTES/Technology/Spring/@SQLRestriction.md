---
id: 27
slug: hibernate-sql-restriction
title: "@SQLRestriction"
summary: "고정 조회 조건은 `@SQLRestriction`에 두고, 목록 조건을 세션별로 바꾸려면 `@Filter`를 씀"
tags:
  - java
  - hibernate
  - sqlrestriction
created: 2026-04-05
updated: 2026-12-07
---

# @SQLRestriction

DB의 `status` 열에 `ACTIVE`와 `DELETED`가 들어 있고 삭제된 문서는 일반 문서 목록에서 숨겨야 한다고 하자. Hibernate ORM 6.3 이상에서는 엔티티 매핑에 네이티브 SQL 조건을 적을 수 있다.

## 삭제 상태를 숨기는 고정 조회 조건

```java
@Entity
@Table(name = "document")
@SQLRestriction("status <> 'DELETED'")
class Document {
    @Id Long id;
    @Column(nullable = false) String status;

    protected Document() {}
}
```

Hibernate가 이 매핑으로 문서 목록을 조회하면 `DELETED` 행은 빠진다. 조건에는 실제 DB 열 이름을 쓴다. 예제는 `status`가 null이 될 수 없는 스키마를 전제로 한다. null을 허용하는 기존 열에서는 `NULL <> 'DELETED'`가 참이 아니므로 그 행도 빠진다. `@SQLRestriction` 자체에는 삭제 요청을 상태 변경으로 바꾸는 기능이 없다. Hibernate 6.4 이상에서는 삭제 표시 열의 쓰기·읽기까지 묶는 `@SoftDelete`도 선택할 수 있다.

## 엔티티·컬렉션·연결 테이블 중 어디에 조건을 둘까?

| 요구 사항 <!-- row-header --> | 매핑과 결과 |
| --- | --- |
| 이 엔티티의 일반 조회에서 같은 상태를 항상 숨긴다 | 엔티티에 `@SQLRestriction`을 둔다. 리포지터리 메서드마다 조건을 반복할 필요가 없다. |
| 특정 연관 컬렉션을 읽을 때만 대상 행을 제한한다 | 컬렉션 매핑에 `@SQLRestriction`을 둔다. 연결 테이블 자체의 열을 검사할 때는 `@SQLJoinTableRestriction`을 쓴다. |
| 같은 매핑에서 관리자는 삭제된 행도 보거나 사용자별로 조건값이 달라진다 | `@SQLRestriction`은 세션에서 끄거나 매개변수를 줄 수 없다. 활성화와 매개변수를 제어할 수 있는 Hibernate `@Filter`가 맞는다. |

### 관리자 조회나 요청별 필터가 필요한 경우

운영자가 조건에 맞지 않는 행을 복구해야 한다면 같은 매핑으로 목록 조건만 바꾸어도 고정 제약은 계속 붙는다. 먼저 숨김 규칙이 일반 사용자에게만 필요한지, 모든 조회에 필요한지 구분한다. 요청마다 상태나 사용자 값이 달라지면 매핑에는 `@Filter`를 정의하고 해당 세션에서 사용할 조건을 정할 수 있다.

앞 예제의 `Document`에서 `@SQLRestriction`을 지우고 같은 위치에 다음 두 애너테이션을 붙인다. 테이블에는 ID 1이 `ACTIVE`, ID 2가 `DELETED`인 행을 준비한다.

```java
@FilterDef(name = "byStatus", parameters = @ParamDef(name = "state", type = String.class))
@Filter(name = "byStatus", condition = "status = :state")
```

```java
Session session = entityManager.unwrap(Session.class);
session.enableFilter("byStatus").setParameter("state", "ACTIVE");
List<Document> visible = session.createSelectionQuery("from Document", Document.class).list();
```

필터를 켠 세션에서 목록을 조회하면 1만 남는다. 직접 연 `EntityManager`를 계속 사용하거나, Spring의 트랜잭션 범위 `EntityManager`를 주입받았다면 활성 트랜잭션 하나 안에서 설정과 조회를 모두 실행한다. 필터는 그 Hibernate 세션에만 속한다. 또 다른 새 세션에서 필터를 켜지 않고 조회하면 관리자는 같은 매핑으로 1과 2를 모두 읽을 수 있다.

필터를 켠 새 세션에서 목록과 `entityManager.find(Document.class, id)`를 차례로 비교해 보자. Hibernate 7.4에서 일반 `@Filter`는 기본 키로 읽는 경로에 기본 적용되지 않는다. 삭제 문서가 목록에서 빠져도 `find`로는 보일 수 있다. ID 조회와 to-one 연관의 대상 로딩에도 적용하려면 `@FilterDef`에서 `applyToLoadByKey = true`를 지정한다. 이때 필터로 숨긴 행을 to-one 연관이 가리키면 Hibernate가 `EntityFilterException`을 던질 수 있다. 각 경로는 1차 캐시에 대상이 없는 상태에서 검사한다.

이 조건은 Hibernate가 매핑으로 생성하는 SQL에 적용된다. 독립적으로 작성한 네이티브 SQL이나 다른 DB 클라이언트까지 제어해야 한다면 그 경로에도 별도 정책이 필요하다.

## Hibernate 6.3에서 7로 옮길 때

Hibernate 6.3은 `@Where`를 deprecated로 표시했고 ORM 7.0은 `@Where`와 `@WhereJoinTable`을 제거했다. 옮길 때는 조건이 엔티티·컬렉션의 대상 테이블에 있는지, 연결 테이블에 있는지부터 확인한다.

예전 `@Where`로 문서의 `status`를 검사했다면 대상 매핑에 `@SQLRestriction`을 둔다. 참여 관계 자체의 활성 여부를 `@WhereJoinTable`로 검사했다면 연결 테이블의 열을 대상으로 `@SQLJoinTableRestriction`을 둔다.

## References

- [Hibernate ORM 7.4 · 필터를 기본 키 조회에도 적용하는 조건](https://docs.hibernate.org/orm/7.4/javadocs/org/hibernate/annotations/FilterDef.html#applyToLoadByKey())
- [Hibernate SQLRestriction API](https://docs.hibernate.org/stable/orm/javadocs/org/hibernate/annotations/SQLRestriction.html)
- [Hibernate ORM 7.0 마이그레이션 가이드](https://docs.hibernate.org/orm/7.0/migration-guide/)
- [Hibernate 6.3 @Where](https://docs.hibernate.org/orm/6.3/javadocs/org/hibernate/annotations/Where.html)
- [Hibernate 6.4의 SoftDelete 매핑](https://docs.hibernate.org/orm/6.4/javadocs/org/hibernate/annotations/SoftDelete.html)
