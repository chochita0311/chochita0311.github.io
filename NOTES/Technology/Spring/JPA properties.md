---
id: 69
slug: hibernate-sql-logging-in-spring-boot
title: "Hibernate SQL Logging in Spring Boot"
summary: "SQL은 `org.hibernate.SQL`의 DEBUG로 수집하고, 바인딩 값은 필요할 때만 버전에 맞는 로거의 TRACE로 확인함"
tags:
  - technology
  - spring
  - java
  - jpa
  - hibernate
  - logging
created: 2026-04-20
updated: 2026-12-07
---

# Hibernate SQL Logging in Spring Boot

SQL 로그에 `where status = ?`가 보인다. 어떤 상태를 비교했는지는 왜 빠져 있을까? Hibernate는 준비된 SQL 문장과 JDBC에 바인딩한 값을 서로 다른 로거로 내보낸다. SQL만 DEBUG로 켜면 `?`가 남는 것이 정상이다.

## 1. JPA 설정과 로그 설정이 맡는 일

Boot의 `spring.jpa.*`는 JPA 관련 설정이며, `spring.jpa.properties.hibernate.*`로는 제공자인 Hibernate에 속성을 전달한다. `logging.level.*`는 로그 시스템이 어떤 범주의 메시지를 어느 레벨에서 기록할지 정한다. 개발 중 SQL을 읽거나 느린 쿼리를 조사할 때는 실행 문장 자체가 필요한지, 파라미터까지 필요한지부터 나눈다.

## 2. 문장과 값에 맞는 로거 고르기

```properties
# Hibernate 5.x, 6.x, 7.x의 SQL 문장
logging.level.org.hibernate.SQL=DEBUG
```

### Hibernate 5와 6·7의 바인딩 TRACE

바인딩한 값까지 필요하면 실제 Hibernate 버전에 맞는 **한 줄**을 추가한다.

| Hibernate 버전 <!-- row-header --> | Spring Boot 설정 |
| --- | --- |
| 5.x | `logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE` |
| 6.x 및 7.x | `logging.level.org.hibernate.orm.jdbc.bind=TRACE` |

예를 들어 같은 조회에 `"ACTIVE"`와 `"INACTIVE"`를 차례로 넘기면 SQL 로그에는 동일한 `?`가 남는다. 바인딩 TRACE를 켠 실행에서는 파라미터 위치·타입·값을 별도 레코드로 볼 수 있다. SQL 문자열의 `?`가 실제 값으로 치환되는 방식은 아니다. 5.x 설정만 유지한 채 6.x로 옮겼다면 SQL은 계속 보이면서 바인딩만 사라질 수 있다. 버전과 해당 로거 레벨을 먼저 확인한다.

## 3. 출력 경로와 가독성 설정

표준 출력, 줄바꿈, SQL 주석은 각각 별도의 설정이다. 한 항목이 다른 항목까지 자동으로 활성화하지는 않는다.

### `show_sql`로 표준 출력에 쓰기

```properties
spring.jpa.properties.hibernate.show_sql=true
```

이 설정은 SQL을 표준 출력에 직접 쓴다. SQL 로거까지 켜면 한 실행이 두 경로로 출력될 수 있다. 거의 같은 SQL 두 줄이 보일 때는 실제 호출이 두 번 있었는지와 두 출력 경로가 모두 켜졌는지를 구분한다.

### `format_sql`로 쿼리 구조 읽기

```properties
spring.jpa.properties.hibernate.format_sql=true
```

이 설정은 출력 SQL을 여러 줄로 정렬한다. 조인이나 서브쿼리가 긴 문장의 구조를 볼 때 유용하다. 바인딩 값 추적은 켜지지 않으므로 `where status = ?`의 값은 여전히 문장에서 보이지 않는다.

### `use_sql_comments`로 생성 경로 찾기

```properties
spring.jpa.properties.hibernate.use_sql_comments=true
```

Hibernate가 생성 SQL에 쿼리·작업의 출처를 추적하는 데 도움이 되는 주석을 붙인다. 여러 조회에서 비슷한 SQL이 발생할 때 어떤 쿼리에 해당하는지 연결할 단서가 된다.

## 4. 로컬 진단과 운영 수집의 범위

로컬에서 문장만 잠깐 볼 때는 `show_sql`로 충분하다. 레벨·출력 대상·수집 범위를 제어할 때는 `show_sql`을 끄고 SQL 로거를 쓴다. 여러 줄 서식과 주석도 출력량을 늘린다. 바인딩 TRACE에는 실제 요청 값이 기록되므로 필요한 환경과 시간에 한정한다. SQL 모양만 필요한 분석에서는 바인딩이 필요 없다.

## References

- [Hibernate의 SQL 로깅 옵션](https://docs.hibernate.org/orm/7.1/introduction/html_single/)
- [Hibernate 7.1의 JDBC 바인딩 로거](https://docs.hibernate.org/orm/7.1/logging/logging.html)
- [Hibernate 6.5의 로거 목록](https://docs.hibernate.org/orm/6.5/logging/logging.html)
- [Hibernate 5.6 BasicBinder의 TRACE 구현](https://github.com/hibernate/hibernate-orm/blob/5.6.15/hibernate-core/src/main/java/org/hibernate/type/descriptor/sql/BasicBinder.java)
- [Boot에서 Hibernate 로그 설정하기](https://zzang9ha.tistory.com/399) · [SQL 출력 옵션 예제](https://lannstark.tistory.com/14)
