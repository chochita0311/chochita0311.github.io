---
id: 32
slug: self-invocation-in-spring-aop
title: "Self-Invocation in Spring AOP"
summary: "기본 프록시 방식에서는 같은 빈 안의 직접 호출이 트랜잭션·비동기 설정을 우회하며, 별도 빈의 프록시를 호출하면 그 설정이 적용됨"
tags:
  - java
  - spring
  - aop
  - transaction
  - self-invocation
created: 2026-04-05
updated: 2026-12-07
---

# Self-Invocation in Spring AOP

다른 빈에서 호출한 `progress()`는 트랜잭션을 시작하는데, 같은 객체의 `init()`에서 부르면 결과가 달라질 수 있다. Spring AOP의 기본 프록시 방식에서는 주입된 객체 앞에 있는 프록시가 호출을 가로채 트랜잭션 인터셉터를 실행한다. 이미 대상 객체의 `init()`에 들어간 뒤의 `this`는 그 대상 객체다.

## 1. 자기 호출에서 프록시를 우회하는 이유

```java
public void init() {
    this.progress();
}

@Transactional
public void progress() {
}
```

트랜잭션 관리가 활성화돼 있고 빈이 프록시를 통해 주입됐다고 하자. `this.`를 생략해도 내부 호출 경로는 같다.

| 호출 경로 <!-- row-header --> | `progress()` 안의 트랜잭션 |
| --- | --- |
| 트랜잭션이 없는 호출자가 프록시의 `progress()` 호출 | 기본 전파 속성인 `REQUIRED`가 적용돼 트랜잭션을 시작한다. |
| 같은 호출자가 `init()`을 호출하고 `this.progress()`로 진입 | 내부 호출에서는 인터셉터를 거치지 않아 새 트랜잭션이 생기지 않는다. |
| 이미 트랜잭션을 시작한 호출자 → `init()` → `this.progress()` | 바깥 트랜잭션은 그대로 유효하다. 내부 메서드에 `REQUIRES_NEW`를 선언해도 별도의 트랜잭션을 열지 않는다. |

### 저장소 조회가 성공해도 트랜잭션을 따로 확인하는 이유

진단할 때는 두 경로에서 `TransactionSynchronizationManager.isActualTransactionActive()`를 확인할 수 있다. 둘 다 `true`라면 이 값만으로 별도 트랜잭션 생성 여부를 알 수 없다. 단순 조회가 성공했다는 사실도 트랜잭션 경계를 증명하지 않는다.

두 경우를 구별하려면 빈 테이블에 짧은 기록을 남겨 본다. 바깥 메서드는 트랜잭션 안에서 `progress()`를 호출하고, 그 호출이 정상 반환한 뒤 런타임 예외를 던진다. `progress()`는 `REQUIRES_NEW`로 선언해 같은 DB의 기록 테이블에 한 행을 INSERT한다. 자기 호출이면 그 행까지 바깥 롤백에 포함돼 0행이다. 별도 빈의 프록시를 통과하면 내부 트랜잭션이 먼저 커밋돼 1행이 남는다. 매번 빈 테이블에서 시작하고 바깥 호출이 끝난 뒤 별도 조회로 세면, 두 경로의 활성 플래그가 같아도 전파 속성이 적용됐는지 알 수 있다.

JDBC 연결 풀로 두 경로를 비교할 때는 바깥 트랜잭션이 연결을 잡은 동안 안쪽 트랜잭션이 빌릴 연결 하나가 더 필요하다. 연결이 하나뿐이면 프록시를 올바르게 거쳐도 안쪽 쓰기가 연결을 기다리다 실패할 수 있다.

Spring Data JPA의 기본 CRUD 읽기 메서드는 일반적으로 읽기 전용 트랜잭션 설정을 물려받지만, 직접 선언한 쿼리 메서드에는 기본 트랜잭션 설정이 없다. 여러 번 읽고 변경하는 일 전체를 원자적으로 처리해야 한다면, 그 작업을 시작하는 서비스의 공개 진입점에 쓰기 트랜잭션 경계를 둔다. 저장소 호출 하나가 성공했어도 서비스 안의 후속 변경까지 같은 트랜잭션이었다고 할 수 없다.

## 2. 호출 경계를 어디에 둘까?

`progress()`가 독립적인 쓰기 단위라면 별도 Spring 빈으로 옮기고 `init()`에서 주입된 빈을 호출한다. 그러면 읽기 전용 여부와 전파 속성을 호출 경계마다 적용할 수 있다. `@Async` 역시 기본 프록시 방식에서는 외부 호출을 실행기로 제출하고 같은 객체의 직접 호출은 원래 스레드에서 실행한다.

### 접근 제한자와 프록시 방식

인터페이스 기반 프록시에서 트랜잭션 메서드는 프록시 인터페이스에 선언된 `public` 메서드여야 한다. Spring Framework 6.0 이상에서는 클래스 기반 프록시로 재정의 가능한 `protected`·패키지 접근 메서드에도 트랜잭션을 적용할 수 있다. `private`이나 `final` 메서드는 서브클래스가 재정의할 수 없다. 접근 제한자를 바꿔도 자기 호출 경로는 바뀌지 않는다.

### AspectJ 위빙과 현재 프록시 호출

AspectJ 위빙은 바이트코드에 가로채기 로직을 넣으므로 자기 호출에도 적용할 수 있다. `AopContext.currentProxy()`는 프록시 노출 설정과 프레임워크 의존성을 추가하므로, 별도 빈으로 책임을 나눌 수 있을 때는 그 편이 단순하다.

## References

- [Spring AOP 프록시와 자기 호출](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html)
- [Spring · REQUIRES_NEW의 독립 트랜잭션과 연결 풀 크기](https://docs.spring.io/spring-framework/reference/7.0/data-access/transaction/declarative/tx-propagation.html#tx-propagation-requires_new)
- [Spring Data JPA의 CRUD·선언 쿼리 트랜잭션](https://docs.spring.io/spring-data/jpa/reference/jpa/transactions.html)
- [@Transactional의 프록시 모드와 접근 제한자](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)
- [트랜잭션 AOP의 호출 경로 예제](https://tecoble.techcourse.co.kr/post/2022-11-07-transaction-aop-fact-and-misconception/)
- [Spring 빈의 자기 호출 사례](https://dzone.com/articles/spring-beans-self-invocation-problem) · [트랜잭션 매니저와 프록시](https://jiwondev.tistory.com/154) · [저장소 조회와 트랜잭션에 대한 사례 질문](https://www.inflearn.com/community/questions/272147/repository%EC%9D%80-%ED%8A%B8%EB%9E%9C%EC%9E%AD%EC%85%98%EC%9D%B4-%EA%B8%B0%EB%B3%B8%EC%9D%B8%EA%B0%80%EC%9A%94)
