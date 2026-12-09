---
id: 74
slug: jpa-open-session-in-view
title: "Open Session in View"
summary: "요청 끝까지 영속성 컨텍스트를 열면 직렬화 중에도 추가 SQL이 생길 수 있어, 쿼리 수를 통제할 API는 서비스 안에서 응답 데이터를 준비함"
tags:
  - technology
  - spring
  - java
  - jpa
  - hibernate
  - osiv
created: 2026-04-20
updated: 2026-12-07
---

# Open Session in View

서비스 메서드가 끝난 뒤 응답을 JSON으로 만드는 동안에도 SQL이 실행될 수 있다. OSIV가 열어 둔 영속성 컨텍스트에서 지연 로딩이 일어나기 때문이다. 화면에 필요한 연관 데이터를 어디서 가져올지가 쿼리 수를 좌우한다.

## OSIV가 지연 로딩을 허용하는 범위

OSIV(Open Session in View)는 웹 요청이 끝날 때까지 영속성 컨텍스트를 열어 두는 패턴이다. 서버 렌더링 화면에서 새로운 연관 속성이 필요해졌을 때 뷰에서 그 속성을 처음 읽어도 초기화할 수 있다. 서비스가 모든 화면의 fetch 계획을 미리 맞출 부담이 작고, 열린 컨텍스트에 연결된 객체에서는 `LazyInitializationException`을 피하기 쉽다.

## 응답 직렬화 중의 추가 SQL과 N+1

주문 세 건을 읽은 서비스 메서드가 반환됐다. `items`는 지연 로딩 컬렉션이고 아직 아무도 읽지 않았다. Jackson이 응답을 만들며 각 주문의 `getItems()`를 처음 순회하면 어떻게 될까?

| 직렬화 시점의 상태 <!-- row-header --> | 예상할 수 있는 결과 |
| --- | --- |
| OSIV가 켜져 있고 엔티티가 요청의 열린 영속성 컨텍스트에 연결돼 있음 | 컬렉션 초기화에 추가 SQL이 실행될 수 있다. 배치 조회와 캐시가 없고 주문별로 조회하면 주문 목록 1회 뒤에 최대 세 번이 더 붙는다. |
| OSIV가 꺼져 있고 서비스의 영속성 컨텍스트가 이미 닫힘 | 일반적인 Hibernate 설정에서 미초기화 컬렉션을 읽으면 `LazyInitializationException`이 발생한다. |
| 서비스 트랜잭션 안에서 상품까지 읽고 응답 DTO를 완성함 | OSIV를 꺼도 DTO의 일반 필드만 직렬화하므로 이 과정에서 컬렉션을 로딩할 일이 없다. |

Hibernate ORM 6.4.1과 H2 2.4.240에서 주문 세 건을 조회하고 커밋한 뒤 같은 `EntityManager`로 미초기화 컬렉션 세 개를 순회했다. 목록 SQL 한 번 뒤에 컬렉션 SQL이 세 번 실행됐다. 별도 실행에서 `EntityManager`를 닫은 뒤 순회하자 `LazyInitializationException`이 발생했다.

서비스에서 시작한 트랜잭션이 커밋된 뒤에도 요청의 영속성 컨텍스트는 열려 있을 수 있다. 이때 뷰나 JSON 직렬화가 일으킨 조회는 이미 끝난 트랜잭션에 포함되지 않는다. 컨트롤러에 조회 코드가 없어도 응답 필드 하나가 주문 수만큼 SQL을 늘릴 수 있으므로, 요청별 SQL을 서비스 반환 전과 후로 나눠 살펴본다.

## Spring Boot의 기본값과 화면별 fetch 계획

Spring Boot의 서블릿 JPA 자동 구성은 기본적으로 `OpenEntityManagerInViewInterceptor`를 등록한다. 예를 들어 Boot 3.2에서 값을 명시하지 않으면 시작 로그에 뷰 렌더링 중 DB에 접근할 수 있다는 경고가 나온다. 단순한 관리 화면에서는 조회 횟수와 지연을 확인하면서 요청 끝까지 연관 속성에 접근하는 편의를 선택할 수 있다.

```properties
spring.jpa.open-in-view=false
```

조회 횟수와 응답 시간을 통제해야 하는 API에서는 이렇게 OSIV를 끄고 응답에 필요한 데이터를 서비스 트랜잭션 안에서 준비한다. 엔티티와 연관 데이터가 필요하면 fetch join으로 읽어 DTO로 바꾼다. 목록에 일부 값만 필요하면 projection으로 해당 값을 바로 읽는다. 끈 뒤 직렬화에서 예외가 나면 어떤 미초기화 연관이 응답으로 넘어갔는지 확인하는 단서다.

## References

- [Spring Boot · Open EntityManager in View](https://docs.spring.io/spring-boot/reference/data/sql.html#data.sql.jpa-and-spring-data.open-entity-manager-in-view)
- [Hibernate · LazyInitializationException](https://docs.hibernate.org/orm/7.1/javadocs/org/hibernate/LazyInitializationException.html)
- https://vladmihalcea.com/the-open-session-in-view-anti-pattern/
- https://www.baeldung.com/spring-open-session-in-view
- [Spring Boot 3.2.10 · OSIV 기본 구성과 시작 경고](https://raw.githubusercontent.com/spring-projects/spring-boot/v3.2.10/spring-boot-project/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure/orm/jpa/JpaBaseConfiguration.java)
