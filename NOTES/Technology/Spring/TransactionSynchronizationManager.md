---
id: 87
slug: spring-transaction-synchronization-manager
title: "TransactionSynchronizationManager"
summary: "명령형 트랜잭션 자원과 콜백은 현재 스레드에 묶여 `@Async`가 별도 스레드에서 실행되면 호출자의 트랜잭션이 자동 전파되지 않음"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# TransactionSynchronizationManager

트랜잭션 안에서 조회한 커넥션을 `@Async` 작업도 쓸 수 있을까? 명령형 트랜잭션의 자원과 동기화 콜백은 현재 스레드에 연결된다. 작업이 다른 스레드로 넘어가면 그곳에서 사용할 트랜잭션 경계를 정해야 한다.

## PlatformTransactionManager와 스레드에 묶인 자원

서비스가 트랜잭션 안에서 작업을 시작하고 다른 스레드에 나머지를 맡겼다고 하자. 명령형 `PlatformTransactionManager`는 실행 스레드에 데이터 소스의 커넥션이나 JPA `EntityManager`를 연결한다. 같은 스레드에서 Spring의 자원 접근 경로를 쓰는 코드는 이를 재사용한다. `org.springframework.transaction.support.TransactionSynchronizationManager`로 그 연결 상태와 동기화 콜백을 조회할 수 있다.

트랜잭션 시작·커밋·롤백은 `PlatformTransactionManager`의 역할이다. 그 실행 중 어느 자원이 현재 스레드에 연결됐는지를 `TransactionSynchronizationManager`가 보관하므로, 하위 저장소마다 트랜잭션 객체를 인자로 전달할 필요가 없다. 트랜잭션 매니저와 자원 관리 코드가 연결을 바인딩하고 종료 과정에서 해제한다. 애플리케이션의 트랜잭션 경계는 `@Transactional`이나 매니저를 통해 설정한다.

### 현재 문맥에 무엇을 보관하는가

| 알고 싶은 것 <!-- row-header --> | 읽을 정보 |
| --- | --- |
| Spring이 현재 스레드에 실제 트랜잭션을 활성 상태로 표시했는가 | `isActualTransactionActive()` |
| 어떤 트랜잭션 설정이 노출됐는가 | 이름, 읽기 전용 여부, 격리 수준. 이름과 격리 수준은 명시되지 않을 수도 있다. |
| 같은 JDBC 연결·JPA EntityManager를 쓸 수 있는가 | 데이터 소스나 EntityManagerFactory 같은 키에 바인딩된 자원. 해당 키의 자원을 Spring 경로로 얻을 때 재사용할 수 있다. |
| 완료 전후에 무엇을 실행하는가 | 동기화 활성 여부와 현재 등록된 `TransactionSynchronization` 콜백 |

## @Async나 메시지 처리로 스레드가 바뀔 때

다음은 데이터 소스 트랜잭션 매니저가 기본 동기화 설정을 쓰는 경우다.

| 상태를 확인한 위치 <!-- row-header --> | `isActualTransactionActive()`의 예상값 |
| --- | --- |
| 데이터 소스 트랜잭션 매니저가 실제 트랜잭션을 시작한 호출 스레드 | `true` |
| `@Async`가 작업을 넘긴 별도 스레드, 그곳에서 트랜잭션을 시작하지 않음 | `false` |
| 작업 스레드가 자체 트랜잭션을 시작한 뒤 그 안에서 확인 | `true`. 호출자의 트랜잭션과 별개다. |

`@Async`나 메시지 처리 메서드의 선언만 보지 말고 실제로 어느 스레드에서 어떤 트랜잭션이 시작됐는지 확인한다. 별도 executor나 메시지 소비 스레드에는 호출자의 스레드 로컬 자원이 자동 전파되지 않는다. 그곳에서 독립 트랜잭션이 필요하면 트랜잭션 매니저를 통해 시작한다.

### 리액티브 트랜잭션의 Reactor Context

리액티브 트랜잭션은 별도의 `org.springframework.transaction.reactive.TransactionSynchronizationManager`와 Reactor Context를 사용한다. 리액티브 파이프라인에서 실행 스레드가 같거나 달라졌다는 사실만으로 트랜잭션 참여 여부를 판단할 수 없다. 위의 명령형 상태 조회는 그 문맥을 관찰하지 않는다.

## 상태 확인과 동기화 콜백 등록

`isActualTransactionActive()`는 Spring이 스레드에 기록한 트랜잭션 표시를 읽는다. `isSynchronizationActive()`는 현재 이 스레드에 완료 콜백을 등록할 수 있는지 알려 준다. `SUPPORTS`에서는 실제 트랜잭션 없이도 동기화가 켜질 수 있다. 반대로 매니저에서 동기화를 끄면 실제 JDBC 트랜잭션이 있어도 활성 표시를 읽지 못할 수 있다. 동기화가 꺼진 상태에서 `registerSynchronization(...)`을 호출하면 `IllegalStateException`이 난다.

### 커밋 전·후와 롤백을 구분하는 콜백

실제 트랜잭션에서는 `beforeCommit` 이후에도 커밋이 실패할 수 있다. 성공하면 `afterCommit()`, 이어서 `afterCompletion(STATUS_COMMITTED)`가 호출된다. 롤백이면 `afterCommit()`을 건너뛰고 `afterCompletion`에서 롤백 상태를 받는다. 이미 커밋한 뒤 콜백에서 별도의 DB 변경까지 확정하려면 `REQUIRES_NEW`로 새 트랜잭션을 시작한다.

그런데 동기화만 활성화한 범위에서도 같은 완료 신호가 올 수 있다. 다음 코드를 외부 트랜잭션 없이 실행한 뒤 전파 설정만 `REQUIRED`로 바꿔 보자. `jdbcManager`는 기본 동기화 설정을 쓰는 `JdbcTransactionManager`다.

```java
var tx = new TransactionTemplate(jdbcManager);
tx.setPropagationBehavior(TransactionDefinition.PROPAGATION_SUPPORTS);
tx.executeWithoutResult(status -> {
    System.out.println(TransactionSynchronizationManager.isActualTransactionActive());
    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
        @Override public void afterCommit() { System.out.println("afterCommit"); }
    });
});
```

| 전파 설정 <!-- row-header --> | `isActualTransactionActive()` | `afterCommit()` 호출 | JDBC 커밋 |
| --- | --- | --- | --- |
| `SUPPORTS` | `false` | 1회 | 0회 |
| `REQUIRED` | `true` | 1회 | 1회 |

Spring 7.0.11에서 매니저의 `doCommit` 호출을 별도로 센 결과다. 콜백 로그만 보면 두 실행은 같아 보인다. 반대로 새 `JdbcTransactionManager`의 동기화 설정을 `SYNCHRONIZATION_NEVER`로 바꾸고 외부 트랜잭션 없이 `REQUIRED`를 실행하면 두 상태 조회가 모두 `false`다. 동기화 콜백을 등록하지 않고 정상 종료했을 때 실제 JDBC 연결의 `commit()`은 한 번 호출됐다.

`@TransactionalEventListener`의 기본 단계는 `AFTER_COMMIT`이다. 명령형 이벤트에서 완료 콜백을 등록하려면 동기화와 실제 트랜잭션 표시가 모두 켜져야 한다. 기본 매니저의 `REQUIRED`에서는 커밋 후 리스너가 실행된다. 동기화만 켜진 `SUPPORTS`나 동기화를 끈 `REQUIRED`에서는 기본 리스너가 건너뛰어진다. 같은 조건에서 `fallbackExecution=true`를 쓰면 동기식 이벤트 발행 중 바로 실행되므로 커밋을 기다리는 효과는 없다.

## References

- [Spring Framework · 스레드 기반 트랜잭션과 Reactor Context](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/Transactional.html)
- [Baeldung: Detecting If a Spring Transaction Is Active](https://www.baeldung.com/spring-transaction-active)
- [Spring 7.0.11 · 실제 커밋과 동기화 콜백의 호출 경로](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-tx/src/main/java/org/springframework/transaction/support/AbstractPlatformTransactionManager.java)
- [Spring Javadoc: TransactionSynchronizationManager](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/support/TransactionSynchronizationManager.html)
- [Spring Javadoc: PlatformTransactionManager](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/PlatformTransactionManager.html)
- [JTA를 이용한 분산 트랜잭션](https://wannaqueen.gitbook.io/spring5/spring-boot/undefined-1/39.-jta-by-ys)
- [[Spring] Transaction 추상화, 동기화](https://steadyjay.tistory.com/37)
- [Spring transaction contexts](https://docs.spring.io/spring-framework/reference/7.0/data-access/transaction/event.html)
- [Spring Framework · TransactionSynchronization 콜백의 실행 시점](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/support/TransactionSynchronization.html)
