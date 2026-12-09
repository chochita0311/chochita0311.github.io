---
id: 71
slug: spring-jdbc-template-batch-writes
title: "Batch Writes with JdbcTemplate"
summary: "배치 크기는 묶을 매개변수 세트 수를, 커밋 경계는 실패 뒤 남는 변경을, 풀 크기는 동시에 빌릴 연결 수를 정함"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-08
---

# Batch Writes with JdbcTemplate

네 행을 두 행씩 보내다가 두 번째 배치가 실패했다면 첫 두 행은 DB에 남을까? `batchUpdate`는 매개변수를 나눠 묶고, 트랜잭션은 어느 변경까지 함께 확정할지 정한다. 이 둘을 구분해야 배치 크기나 연결 풀을 조정한 결과도 해석할 수 있다.

## 1. `JdbcTemplate.batchUpdate()`가 묶는 단위

같은 INSERT에 네 ID를 바인딩하고 `batchSize`를 2로 정하면 Spring은 호출 스레드 안에서 매개변수 세트를 최대 두 개씩 묶는다. 드라이버는 준비된 문장을 재사용하거나 SQL을 재작성해 DB 왕복을 줄일 수 있다. UPDATE 하나가 여러 행을 바꿀 수도 있어 배치 크기만으로 변경된 행 수나 왕복 횟수를 알 수는 없다. 이 메서드가 여러 writer를 병렬 실행하지도 않는다. 앞의 두 행이 언제 확정되는지는 이를 감싼 트랜잭션이 정한다.

### 두 번째 배치가 실패하면 첫 두 행은 남을까?

빈 `sample(id integer primary key)` 테이블에 `1, 2, 3, 3`을 넣는다. 마지막 값은 기본 키 중복으로 실패한다. 아래 두 실행은 각각 빈 테이블에서 시작하고, `JdbcTemplate`과 `TransactionTemplate`은 같은 데이터 소스를 쓴다. 호출부에는 바깥 트랜잭션이 없다.

```java
void insert(JdbcTemplate jdbc, List<Integer> ids) {
    jdbc.batchUpdate("insert into sample(id) values (?)", ids, 2,
        (statement, id) -> statement.setInt(1, id));
}
```

Spring JDBC 7.0.11과 H2 2.4.240에서 중복 키 예외가 트랜잭션 콜백 밖으로 전달되도록 했다. 두 실행 모두 JDBC 배치에 넣는 최대 건수는 2다.

| 커밋 경계 <!-- row-header --> | 실패 뒤 남는 ID |
| --- | --- |
| 네 행을 한 트랜잭션으로 처리 | 없음 |
| 앞의 두 행을 먼저 커밋 | `1`, `2` |

네 행을 한 번의 콜백에서 넣으면 첫 배치가 성공해도 트랜잭션은 열린 상태다. 두 번째 배치에서 예외가 발생하면 트랜잭션 전체가 롤백되어 첫 배치의 두 행도 남지 않는다.

```java
tx.executeWithoutResult(s ->
    insert(jdbc, List.of(1, 2, 3, 3)));
```

앞의 두 행을 먼저 커밋하려면 첫 호출이 반환된 뒤 두 번째 트랜잭션을 시작한다. 두 번째 호출이 실패해도 첫 트랜잭션이 넣은 `1`과 `2`는 남는다.

```java
tx.executeWithoutResult(s -> insert(jdbc, List.of(1, 2)));
tx.executeWithoutResult(s -> insert(jdbc, List.of(3, 3)));
```

두 번째 방식으로 재시작할 때 앞에서부터 다시 넣는다면 이미 저장된 두 ID를 어떻게 처리할지도 정해야 한다.

## 2. 배치 크기와 MySQL 드라이버의 SQL 재작성

배치가 작으면 왕복 절감이 적고, 크게 잡으면 드라이버에 쌓아 둘 매개변수와 문장 크기가 늘어난다. 수백 행은 시험할 출발점이다. 폭이 넓은 행과 좁은 행에서 같은 배치 크기가 같은 메모리를 쓰지는 않는다.

MySQL Connector/J의 `rewriteBatchedStatements=true`는 조건을 충족한 INSERT를 여러 행이 있는 문장으로 바꿀 수 있다. 그 효과는 다음과 같이 측정한다.

1. 같은 입력 행과 SQL을 준비하고 배치 크기, 커밋 간격, 풀 크기를 고정한다.
2. 대상 MySQL DB에서 재작성 옵션만 켜고 끄며 실행한다. 두 실행의 전송 횟수와 경과 시간을 비교한다.

위 H2 실험은 실패 뒤 어떤 행이 남는지 확인한 사례다. MySQL 처리량은 대상 DB에서 얻은 측정값으로 판단한다.

### UPDATE 배치와 WHERE 조건 설계

같은 값을 조건에 맞는 모든 행에 적용한다면 `UPDATE ... WHERE ...` 하나로 표현할 수 있다. 행마다 새 값이 다르면 매개변수만 다른 개별 UPDATE를 배치로 보낼 수 있다.

범위가 넓어 많은 행을 잠근다면 키 범위를 나누거나, 임시 테이블에 변경할 키와 값을 넣어 조인하는 방식도 비교한다. 같은 트랜잭션에서 전송 배치만 나누면 앞에서 변경한 행의 잠금은 커밋까지 유지될 수 있다.

## 3. 대량 쓰기의 병목과 HikariCP 풀 크기

writer 네 개가 각각 연결 하나를 쓰고 HikariCP의 `maximumPoolSize`가 2라면 둘은 먼저 연결을 얻은 작업이 반납하기를 기다린다. 연결 획득 시간과 SQL 실행 시간을 나눠 본다.

DB CPU·디스크·네트워크가 이미 포화면 풀과 writer를 늘려도 처리량이 늘기보다 경합과 문맥 전환이 증가할 수 있다. 쓰기마다 유지할 인덱스의 수와 커밋 빈도도 DB 실행 시간에 영향을 준다.

### HikariCP와 Connector/J에서 설정할 항목

- **동시 연결과 트랜잭션.** `maximumPoolSize`는 DB가 감당할 동시 작업 수에 맞춘다. 풀의 `autoCommit` 기본값과 트랜잭션 관리자가 요구하는 모드가 언제 전환되는지도 확인한다.
- **반복되는 prepare.** `cachePrepStmts=true`로 캐시를 켜고 `prepStmtCacheSize`와 `prepStmtCacheSqlLimit`로 연결별 캐시의 개수와 대상 SQL 길이를 조정할 수 있다. `useServerPrepStmts=true`는 서버 측 prepare를 사용하도록 하는 별도 옵션이다.
- **불필요한 자동 커밋 변경 요청.** `elideSetAutoCommits=true`는 서버가 이미 원하는 상태일 때 같은 `SET autocommit`을 다시 보낼 비용을 줄일 수 있다. 이 옵션과 애플리케이션의 커밋 경계는 별도로 정한다.

## 4. MyBatis·JPA에서도 확인할 배치 경계

MyBatis의 `ExecutorType.BATCH`는 쓰기 문장을 모아 두며 `flushStatements()`로 실행을 요청할 수 있다. JPA에서 JDBC batching을 켠 경우도 최종 SQL은 드라이버를 거친다. 프레임워크를 바꾸기 전에 실제 SQL이 같은 모양으로 묶이는지, 언제 전송하고 커밋하는지, 몇 개의 연결이 DB에서 동시에 일하는지부터 확인하면 병목을 좁힐 수 있다.

## References

- [Spring Framework · TransactionTemplate의 트랜잭션 경계](https://docs.spring.io/spring-framework/reference/data-access/transaction/programmatic.html)
- [Baeldung: Spring JDBC Batch Inserts](https://www.baeldung.com/spring-jdbc-batch-inserts)
- [Baeldung: Spring JDBC / JdbcTemplate](https://www.baeldung.com/spring-jdbc-jdbctemplate)
- [Spring JDBC를 통한 Batch Insert](https://velog.io/@qotndus43/Batch-Insert)
- [[Spring] Spring Jdbc - batchUpdate()를 사용한 bulk Insert 최적화](https://gksdudrb922.tistory.com/154)
- [Stack Overflow: is `JdbcTemplate.batchUpdate` multithreaded?](https://stackoverflow.com/questions/58817726/is-jdbctemplate-batchupdate-multithreaded-or-concurrent)
- [Spring Framework · JDBC batch와 드라이버 동작](https://docs.spring.io/spring-framework/reference/data-access/jdbc/advanced.html)
- [MySQL Connector/J · 배치 재작성 조건](https://dev.mysql.com/doc/connector-j/en/connector-j-connp-props-performance-extensions.html)
- [Stack Overflow: bulk update mysql with where statement](https://stackoverflow.com/questions/35726910/bulk-update-mysql-with-where-statement)
- [HikariCP GitHub](https://github.com/brettwooldridge/HikariCP)
- [HikariCP Wiki: About Pool Sizing](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing)
- [DB Connection Pool 이해](https://hyuntaeknote.tistory.com/12)
- [[HikariCP] set autocommit 개선을 통한 성능 최적화](https://velog.io/@haron/Spring-set-autocommit-%EA%B0%9C%EC%84%A0%EC%9D%84-%ED%86%B5%ED%95%9C-%EC%84%B1%EB%8A%A5-%EC%B5%9C%EC%A0%81%ED%99%94%EB%A5%BC-%ED%95%B4%EB%B3%B4%EC%9E%90)
- [Hikari Configuration for MySQL with Spring Boot 2](https://springframework.guru/hikari-configuration-for-mysql-in-spring-boot-2/)
- [Baeldung: HikariCP](https://www.baeldung.com/hikaricp)
- [HikariCP Maximum Pool Size 설정 시 고려할 부분](https://jaehun2841.github.io/2020/01/27/2020-01-27-hikaricp-maximum-pool-size-tuning/#%EC%B0%B8%EA%B3%A0)
- [우아한형제들: HikariCP Dead lock에서 벗어나기 이론편](https://techblog.woowahan.com/2664/)
- [우아한형제들: HikariCP Dead lock에서 벗어나기 실전편](https://techblog.woowahan.com/2663/)
- [HikariCP README configuration](https://github.com/brettwooldridge/HikariCP#gear-configuration-knobs-baby)
- [HikariCP Wiki: MySQL Configuration](https://github.com/brettwooldridge/HikariCP/wiki/MySQL-Configuration)
- [MyBatis Java API](https://mybatis.org/mybatis-3/ko/java-api.html)
- [[MyBatis] 생성한 키(PK) 리턴받기](https://myeongdev.tistory.com/38)
