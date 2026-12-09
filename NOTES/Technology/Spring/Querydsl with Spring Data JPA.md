---
id: 78
slug: querydsl-with-spring-data-jpa
title: "Querydsl with Spring Data JPA"
summary: "고정 조회는 보통 `@Query`로 충분하고, 동적 조건은 Q 타입과 `JPAQueryFactory`로 조합함"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Querydsl with Spring Data JPA

회원 검색에 상태가 들어올 때만 `WHERE` 조건을 붙이려면 필드와 조건을 조합할 수 있어야 한다. Querydsl의 Q 타입은 필드 변경을 컴파일할 때 드러내 준다. 조건이 고정된 조회라면 같은 작업을 `@Query` 한 곳에 표현할 수 있다.

## Q 타입으로 동적 WHERE 조건 조립하기

회원 검색에서 상태를 생략하면 전체를, 상태를 주면 그 상태만 ID순으로 반환한다고 하자. Querydsl은 JPA 위에서 조건식·조인·정렬·페이징을 Java 코드로 조립할 수 있게 한다. `Member` 엔티티의 필드를 나타내는 `QMember`는 빌드의 JPA annotation processor가 생성한다.

```java
List<Member> search(MemberStatus status) {
    QMember member = QMember.member;
    var query = queryFactory.selectFrom(member);
    if (status != null) {
        query.where(member.status.eq(status));
    }
    return query.orderBy(member.id.asc()).fetch();
}
```

ID 1·3이 `ACTIVE`, ID 2가 `INACTIVE`라면 `search(null)`의 예상 순서는 `1, 2, 3`이고 `search(ACTIVE)`는 `1, 3`이다. `null`일 때 조건을 생략한다는 계약을 메서드가 정했다. DB에서 상태가 `NULL`인 행만 찾으려면 `member.status.isNull()`이라는 별도 조건이 필요하다.

문자열 JPQL 안에 적은 필드명은 Java 컴파일러가 검사할 수 없다. Q 타입을 다시 생성한 빌드에서는 이름이 바뀐 필드를 참조하거나 새 타입과 맞지 않는 값을 넘기는 표현식이 컴파일 오류로 드러난다. 조건이 늘면 상태·날짜 범위처럼 함께 바뀌는 식을 메서드로 분리해 조합할 수 있다.

## Spring Data JPA와 조회 전용 저장소 연결

Spring Data 저장소가 기본 CRUD를 맡고 검색 인터페이스를 함께 구현하도록 조합한다. 사용자 정의 조회 구현은 주입받은 `EntityManager`로 만든 `JPAQueryFactory`를 사용한다. 팩토리를 빈으로 등록했다면 생성자로 주입한다. 서비스는 검색 조건만 넘기므로 조인·정렬 규칙을 바꾸거나 조건별 결과를 검증할 곳이 정해진다. 엔티티의 생명주기와 실제 SQL 실행은 여전히 JPA 구현이 관리한다.

```java
interface MemberSearch {
    List<Member> search(MemberStatus status);
}

interface MemberRepository extends JpaRepository<Member, Long>, MemberSearch {}
```

기본 구현 이름 규칙을 쓰면 `MemberSearchImpl`이 `MemberSearch`를 구현하고 위의 검색 메서드를 `public`으로 제공한다. 서비스는 같은 `MemberRepository`에서 기본 제공 `save`와 직접 구현한 `search`를 호출할 수 있다. 검색을 바꿀 때는 새 조건을 넣은 결과와 생략한 결과를 이 인터페이스를 통해 비교한다.

예를 들어 저장소가 스캔되는 패키지에 `MemberSearchImpl`을 두고, 그 클래스의 생성자 `MemberSearchImpl(EntityManager em)`에서 `this.queryFactory = new JPAQueryFactory(em)`을 대입한다. 앞 코드의 `search`가 이 필드를 사용한다. 서비스의 `@Transactional(readOnly = true)` 메서드를 프록시를 통해 호출하고 그 안에서 `memberRepository.search(MemberStatus.ACTIVE)`를 실행하면, 같은 영속성 단위의 검색이 서비스 트랜잭션에 참여한다.

Q 타입이 없다는 **컴파일 오류**는 아래 processor 설정을, 빌드는 성공하고 저장소 조립 때 `search`를 파생 메서드로 해석하는 **기동 오류**는 프래그먼트 이름과 스캔 위치를 먼저 확인한다.

## @Query로 충분한 경우와 빌드 설정 비용

단순하고 고정된 조회 하나에는 파생 메서드나 `@Query`가 간결하다. 선택 조건 조합이 계속 늘어 메서드 이름과 쿼리가 반복될 때는 Q 타입 생성 설정을 유지하고 팀이 표현식 문법을 익히는 비용을 들일 이유가 생긴다.

### 원본 Querydsl과 OpenFeign 포크의 Q 타입 생성 설정

원본 Querydsl의 유지보수가 느려지며 생긴 OpenFeign 포크(`io.github.openfeign.querydsl`)는 모듈 좌표가 다르다. 선택한 배포판에 맞춰 JPA 모듈과 processor를 함께 설정한다. Spring Data는 포크를 best effort로 지원한다.

| Spring Data JPA의 Jakarta Persistence 구성 예 <!-- row-header --> | 실행에 쓸 JPA 모듈 | 빌드에 쓸 annotation processor |
| --- | --- | --- |
| 원본 `com.querydsl` | `querydsl-jpa`의 `jakarta` 분류자 | `querydsl-apt`의 `jakarta` 분류자 |
| 포크 `io.github.openfeign.querydsl` | 분류자 없는 `querydsl-jpa` | `querydsl-apt`의 `jpa` 분류자 |

두 경우 모두 예제는 processor 경로에 `jakarta.persistence-api`를 둔다. JPA 모듈만 추가하면 쿼리 클래스는 사용할 수 있어도 애플리케이션 엔티티의 Q 타입이 생성되지 않을 수 있다. 깨끗한 빌드에서 `QMember`가 생성되는지 확인한다.

다음은 Jakarta 엔티티를 쓰는 프로젝트에서 **원본 Querydsl 5.1.0**을 선택한 Gradle 예다. JPA API 버전은 프로젝트의 영속성 규격에 맞춘다. 빌드 뒤 `build/generated/sources/annotationProcessor/java/main` 아래에서 엔티티와 같은 패키지의 `QMember.java`를 찾는다.

```groovy
dependencies {
    implementation 'com.querydsl:querydsl-jpa:5.1.0:jakarta'
    annotationProcessor 'com.querydsl:querydsl-apt:5.1.0:jakarta'
    annotationProcessor 'jakarta.persistence:jakarta.persistence-api:3.1.0'
}
```

## DB 전용 날짜 함수와 인덱스

```java
var yearMonth = Expressions.stringTemplate(
    "function('date_format', {0}, {1})", member.createdAt, "%Y-%m"
);
```

`member.createdAt`은 Q 타입이 검사하지만 `date_format` 함수 이름과 `%Y-%m`은 MySQL의 계약이다. DB를 바꾸면 같은 Java 코드가 컴파일돼도 그 함수가 DB에서 실행되는지, 반환하는 문자열이 같은지 확인해야 한다.

### 월 표시와 날짜 범위 필터를 나누기

월 표시값을 만들 때는 `DATE_FORMAT`이 2026년 4월 30일을 `2026-04`로 바꿔 준다. 2026년 4월의 행을 **찾는** 일이라면 날짜 타입을 유지한 채 시작은 포함하고 다음 달 시작은 제외하는 범위도 표현할 수 있다. 다음은 `createdAt`이 `LocalDateTime`인 예다.

```java
var from = LocalDateTime.of(2026, 4, 1, 0, 0);
query.where(member.createdAt.goe(from), member.createdAt.lt(from.plusMonths(1)));
```

이 조건은 4월 30일 오후의 행을 포함하고 5월 1일 0시의 행을 제외한다. 함수 비교와 범위 비교에서 같은 결과가 나오는지 확인한 뒤 실제 MySQL 실행 계획으로 날짜 열 인덱스 사용 여부를 비교한다.

## References

- [MySQL · DATE_FORMAT의 포맷 문자열](https://dev.mysql.com/doc/refman/8.4/en/date-and-time-functions.html#function_date-format)
- [Spring Data JPA의 Querydsl 지원과 빌드 설정](https://docs.spring.io/spring-data/jpa/reference/repositories/core-extensions.html)
- [Querydsl 4.0.1 한국어 레퍼런스](http://querydsl.com/static/querydsl/4.0.1/reference/ko-KR/html_single/#d0e120)
- [Querydsl GitHub](https://github.com/querydsl/querydsl)
- [Baeldung: Intro to Querydsl](https://www.baeldung.com/intro-to-querydsl)
- [Querydsl에서 datetime을 DATE_FORMAT 하여 사용하는 방법](https://green-joo.tistory.com/51)
- [Spring Data JPA · 사용자 정의 저장소 프래그먼트와 Impl 이름 규칙](https://docs.spring.io/spring-data/jpa/reference/repositories/custom-implementations.html)
