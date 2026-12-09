---
id: 67
slug: hibernate-in-clause-parameter-padding
title: "Hibernate IN Clause Parameter Padding"
summary: "길이가 자주 달라지는 `IN` 절을 몇 가지 크기로 맞춰, DB가 캐시한 실행 계획을 재사용할 가능성을 높임"
tags:
  - technology
  - spring
  - java
  - hibernate
  - query-optimization
created: 2026-04-20
updated: 2026-12-07
---

# Hibernate IN Clause Parameter Padding

같은 상품 조회에서 ID 세 개를 받으면 `where id in (?, ?, ?)`, 네 개를 받으면 `where id in (?, ?, ?, ?)`가 생성될 수 있다. DB나 JDBC 드라이버가 SQL 텍스트를 기준으로 실행 계획이나 준비된 문장을 캐시한다면 두 문장은 다른 항목이다.

## 1. 목록 길이가 statement cache와 실행 계획을 나누는 이유

예를 들어 검색 결과를 묶어서 상세 조회하는 서비스는 같은 조건식을 반복해도 마지막 묶음의 ID 수가 매번 다를 수 있다. JDBC 드라이버가 준비된 문장을 보관하거나 DB가 실행 계획을 보관하는 환경에서는 바인딩 값만 바뀌면 같은 문장을 재사용할 수 있다. `?`의 개수까지 바뀌면 캐시에서 찾는 SQL 텍스트가 달라진다.

## 2. 입력 개수를 바꿔도 같은 SQL을 쓰는 경우

`hibernate.query.in_clause_parameter_padding`을 켜면 Hibernate가 목록을 여러 바인드 자리로 확장하는 쿼리에서 자리 수의 종류를 줄일 수 있다. 다음은 Hibernate ORM 5.2.18의 명명된 목록 파라미터 확장 코드 기준이다. 예제 크기에는 방언의 `IN` 식 개수 제한이 걸리지 않는다고 가정한다.

| 입력값 <!-- row-header --> | 패딩을 끈 자리 수 | 패딩을 켠 바인딩 |
| --- | ---: | --- |
| `1, 2, 3` | 3 | `1, 2, 3, 3` (4자리) |
| `1, 2, 3, 4` | 4 | `1, 2, 3, 4` (4자리) |
| `1, 2, 3, 4, 5` | 5 | `1, 2, 3, 4, 5, 5, 5, 5` (8자리) |

### Hibernate 5.2.18에서 방언의 개수 제한을 만날 때

5.2.18의 이 경로는 입력이 3개 이상이고 다음 2의 거듭제곱까지 늘릴 자리가 있을 때 마지막 값을 반복한다. 방언이 양의 개수 한도를 지정하면 늘어난 자리 수가 그 한도보다 작아야 한다. 예를 들어 한도가 8이면 입력 5개를 8개로 늘리지 않는다. 양의 `IN` 목록에서 마지막 값을 한 번 더 넣어도 매칭되는 ID 집합은 같다. 세 개와 네 개를 제출할 때는 쿼리 텍스트를 공유할 수 있고, 다섯 개로 바꾸면 여덟 자리 문장을 사용한다. 값을 채우는 세부 구현이나 방언별 제한은 버전에 따라 확인한다.

## 3. Hibernate와 Spring Boot에서 패딩 켜기

Hibernate 설정과 Spring Boot의 `application.properties`에서는 각각 다음 이름을 사용한다.

```properties
# Hibernate 자체 설정
hibernate.query.in_clause_parameter_padding=true
```

```properties
# Spring Boot에서 Hibernate로 전달하는 설정
spring.jpa.properties.hibernate.query.in_clause_parameter_padding=true
```

## 4. 설정 효과를 어디서 확인할까?

Hibernate ORM 7.4.15.Final과 H2 2.4.240에서 같은 JPQL `where u.id in :ids`에 길이 3·4·5인 목록을 바꿔 넣었다. `org.hibernate.SQL` 로그의 물음표는 설정을 껐을 때 3·4·5개, 켰을 때 4·4·8개였다. 이 실험에서 측정한 것은 생성된 SQL의 자리 수다. 먼저 SQL 로그에서 바인드 자리 수와 서로 다른 SQL 텍스트 수를 비교하고, 그 뒤 같은 부하에서 DB의 계획 재사용과 실행 시간을 확인한다. SQL 종류가 줄어든 것만으로 속도가 빨라졌다고 단정할 수 없다.

SQL의 물음표만으로는 마지막 자리에 어떤 값이 전달됐는지 알 수 없다. `QuerySettings`의 Javadoc은 남는 자리를 `null`로 설명하지만, 7.4.15.Final에서 위와 같은 단일 ID 목록을 처리하는 HQL 경로는 마지막 식을 반복한다. 로컬에서 패딩을 켜고 `org.hibernate.orm.jdbc.bind`를 TRACE로 설정한 뒤 `[1, 2, 3]`을 전달하면 네 번째 바인딩도 3인지 확인할 수 있다.

적용되는 방언 한도가 8일 때 이 버전의 SQL 변환기는 5개를 8자리까지 늘릴 수 있다. 앞에서 본 5.2.18의 조건은 한도와 같으면 확장하지 않았다. 매칭되는 ID는 같아도 로그에서 볼 SQL 모양은 버전에 따라 다르다.

### 패딩 비용이 이점보다 커질 수 있는 조회

길이가 항상 4라면 원래도 문장 모양은 하나다. 캐시가 없거나 한 번만 실행되는 조회라면 추가 바인딩만 늘 수 있고, 병목이 인덱스·카디널리티 추정·네트워크라면 그 원인을 따로 봐야 한다.

`IN`을 쓰는 횟수가 적거나 검색 조건 조합 자체가 매번 달라질 때도 재사용할 동일 문장이 많이 생기지 않는다. 목록 길이의 분포와 쿼리 반복 횟수가 비슷한 부하에서 비교해야 패딩의 효과를 분리하기 쉽다.

## References

- [Hibernate 7.4.15 · IN 조건의 마지막 식과 방언 한도를 처리하는 경로](https://github.com/hibernate/hibernate-orm/blob/7.4.15/hibernate-core/src/main/java/org/hibernate/sql/ast/spi/AbstractSqlAstTranslator.java#L7535-L7638)
- [Hibernate 5.2.18의 목록 확장 구현](https://github.com/hibernate/hibernate-orm/blob/5.2.18/hibernate-core/src/main/java/org/hibernate/query/internal/QueryParameterBindingsImpl.java#L505-L575)
- [Hibernate QuerySettings의 IN 절 패딩 설정](https://docs.hibernate.org/orm/7.1/javadocs/org/hibernate/cfg/QuerySettings.html#IN_CLAUSE_PARAMETER_PADDING)
- [SQL·바인딩으로 보는 패딩 예제](https://vladmihalcea.com/improve-statement-caching-efficiency-in-clause-parameter-padding/)
- [Hibernate 쿼리와 실행 계획 사례](https://meetup.nhncloud.com/posts/211)
- [Hibernate IN 절 패딩 사례](https://www.baeldung.com/java-hibernate-in-clause-padding)
