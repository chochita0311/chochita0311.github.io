---
id: 65
slug: spring-transactional-event-listener-phases
title: "Transaction Phases with @TransactionalEventListener"
summary: "커밋 후 알림은 기본값인 `AFTER_COMMIT`에, 롤백 후처리는 `AFTER_ROLLBACK`에 연결함"
tags:
  - technology
  - spring
  - java
  - event
  - transaction
  - event-publishing
created: 2026-04-20
updated: 2026-12-07
---

# Transaction Phases with @TransactionalEventListener

주문 트랜잭션에서 이벤트를 발행한 뒤 오류가 났다면, 주문 확정 알림과 실패 기록은 서로 다른 시점에 처리해야 한다. `@TransactionalEventListener`의 기본 단계는 커밋 성공 뒤다. 롤백을 관찰하려면 `AFTER_ROLLBACK`을 쓰고, 실패 기록을 DB에 남기려면 그 쓰기를 커밋할 별도 트랜잭션도 필요하다.

## 일반 이벤트 발행과 트랜잭션 이벤트

`ApplicationEventPublisher.publishEvent`는 같은 애플리케이션 컨텍스트의 리스너에 이벤트 처리를 맡긴다. 발행자는 메일·푸시 같은 후속 작업의 구현을 직접 호출할 필요가 없다. 기본 동기 설정의 일반 `@EventListener`는 호출 시점에 실행되므로 이때는 커밋 성공 여부를 모른다. `@TransactionalEventListener`는 실행을 트랜잭션 단계에 연결해 특정 결과를 기다릴 수 있다. 일반 리스너의 처리를 비동기로 구성하면 실행 스레드와 완료 시점은 달라진다. 실행기를 바꾸는 것만으로 주문이 커밋된 뒤에만 알림을 보낸다는 조건은 생기지 않는다.

## 커밋·롤백과 리스너의 네 가지 실행 단계

| 실행 단계 <!-- row-header --> | 트랜잭션과의 관계 | 사용할 수 있는 경우 |
| --- | --- | --- |
| `BEFORE_COMMIT` | 커밋 시도 직전. 이후에도 롤백될 수 있다. | 커밋 전에 끝나야 할 작업 |
| `AFTER_COMMIT` (기본값) | 커밋에 성공한 뒤 | 확정한 주문의 알림·외부 브로커 전달 시도 |
| `AFTER_ROLLBACK` | 롤백이 끝난 뒤 | 실패한 시도 기록이나 정리 |
| `AFTER_COMPLETION` | 완료 통지를 받은 뒤. 커밋·롤백·결과 미확정을 모두 포함한다. | 어느 결과에서든 필요한 정리 |

### 커밋 결과를 확정할 수 없을 때

커밋을 시도하다 예외가 났다는 사실만으로 주문이 롤백됐다고 판단하면 실패 알림을 잘못 보낼 수 있다. Spring Framework 7.0.11에서 `AbstractPlatformTransactionManager`의 기본 설정(`rollbackOnCommitFailure=false`)을 두고 `doCommit`이 `TransactionSystemException`을 던지게 했다. 커밋 시도 전에는 `BEFORE_COMMIT`이 실행됐고, 완료 통지의 상태는 `STATUS_UNKNOWN`이었다.

이때 `AFTER_COMPLETION` 리스너는 실행됐고 `AFTER_COMMIT`과 `AFTER_ROLLBACK` 리스너는 모두 건너뛰었다. H2 2.4.240에서 시험용 관리자가 JDBC 연결을 먼저 커밋하거나 롤백한 뒤 같은 예외를 던지게 하자, 두 경우 모두 이 통지를 받았지만 커밋한 경우에만 행이 남았다. 결과와 무관한 자원 정리는 완료 통지에 연결할 수 있다. 주문 성공이나 실패를 알려야 한다면 시도 ID로 실제 저장 결과를 확인해야 한다.

### 트랜잭션 없이 발행하면 어떻게 될까?

발행 당시 트랜잭션이 없으면 기본적으로 리스너를 건너뛴다. `fallbackExecution = true`를 명시하면 트랜잭션이 없는 이벤트도 처리하는데, 이 경우 기다릴 커밋이나 롤백 자체가 없다. 인프로세스 이벤트는 DB 커밋 직후 프로세스가 종료되면 외부 메시지를 전달하기 전에 멈출 수 있다.

## `TransactionSynchronization`와 리스너 실행 시점

스레드에 묶인 JDBC 트랜잭션에서 리스너는 발행 시점에 동기화 콜백을 등록하고 선택한 단계에서 이벤트를 처리한다. 상태 값 자체가 필요하면 `TransactionSynchronization.afterCompletion(int status)`에서 커밋·롤백·결과 미확정을 구별할 수 있다. 따라서 서비스 안에서 `publishEvent`가 정상 반환한 시점과 `AFTER_ROLLBACK` 리스너가 실행된 시점은 다르다. 성공 결과를 전제로 하는 메일·푸시·후속 작업은 `AFTER_COMMIT`에 연결하고, 롤백된 주문을 정리하는 작업은 `AFTER_ROLLBACK`에 연결한다.

## 롤백을 관찰한 리스너는 어디에 기록할까?

주문을 저장하는 트랜잭션에서 `OrderAttempted`를 발행한 뒤 오류로 롤백됐다고 하자. 예제는 스레드에 묶인 일반 JDBC 트랜잭션을 사용한다. 실패 기록은 롤백으로 사라질 주문 행 대신 독립적인 시도 ID를 키로 삼는다.

### 주문 쓰기와 이벤트를 같은 트랜잭션에 넣기

같은 데이터 소스에 `sample_order`와 `failed_attempt` 테이블을 만들고 각각 문자열 기본 키 `attempt_id`를 둔다. JDBC 트랜잭션 관리와 아래 빈이 등록된 컨텍스트에서, 호출자는 별도 트랜잭션 없이 **주입받은** `Orders`를 호출한다. 롤백 리스너가 실행될 때는 주문에 쓴 연결이 아직 반환되지 않았다. 풀을 사용한다면 이 단일 호출에도 실패 기록용 연결을 하나 더 빌릴 수 있어야 한다.

```java
@Service
class Orders {
    private final JdbcTemplate jdbc;
    private final ApplicationEventPublisher events;

    Orders(JdbcTemplate jdbc, ApplicationEventPublisher events) {
        this.jdbc = jdbc;
        this.events = events;
    }

    @Transactional
    public void place(String attemptId, boolean fail) {
        jdbc.update("insert into sample_order (attempt_id) values (?)", attemptId);
        events.publishEvent(new OrderAttempted(attemptId));
        if (fail) {
            throw new IllegalStateException("order rejected");
        }
    }
}
```

### 롤백이 끝난 뒤 실패 기록 커밋하기

```java
record OrderAttempted(String attemptId) {}

@Component
class OrderListener {
    private final FailureLog log;
    OrderListener(FailureLog log) { this.log = log; }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_ROLLBACK)
    public void onRollback(OrderAttempted event) {
        log.record(event.attemptId());
    }
}

@Service
class FailureLog {
    private final JdbcTemplate jdbc;
    FailureLog(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String attemptId) {
        jdbc.update("insert into failed_attempt (attempt_id) values (?)", attemptId);
    }
}
```

1. 주문 트랜잭션이 롤백돼 주문 행이 남지 않는다. `AFTER_ROLLBACK` 리스너가 실행된다.
2. 완료된 트랜잭션의 자원에 아직 접근할 수 있어도 그 트랜잭션에는 후속 쓰기를 따로 커밋할 기회가 없다. 리스너는 별도 빈의 프록시를 거쳐 `log.record`를 호출한다.
3. `REQUIRES_NEW`로 시작한 새 트랜잭션이 정상 반환 시 실패 기록을 커밋한다. 빈 테이블에서 시작해 이 두 작업만 실행했다면 기대 결과는 주문 0행, 실패 기록 1행이다.

Spring Framework 7.0.11과 H2 2.4.240에서 두 테이블을 비운 상태로 `orders.place("try-1", true)`의 예외를 호출자에서 받은 뒤 `orders.place("try-2", false)`를 호출했다. 두 호출이 끝난 뒤 별도 조회한 주문 테이블에는 `try-2`만, 실패 테이블에는 `try-1`만 남았다. 두 호출 모두 같은 종류의 이벤트를 한 번씩 발행했지만, 어느 쓰기가 커밋됐는지는 리스너가 실행된 단계와 새 트랜잭션 경계로 설명할 수 있다.

## References

- [Spring 애플리케이션 이벤트의 기본 동기 발행과 비동기 구성](https://docs.spring.io/spring-framework/reference/core/beans/context-introduction.html#context-functionality-events)
- [Spring의 트랜잭션 바인딩 이벤트](https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html)
- [Spring · REQUIRES_NEW의 연결 사용](https://docs.spring.io/spring-framework/reference/7.0/data-access/transaction/declarative/tx-propagation.html#tx-propagation-requires_new)
- [TransactionalEventListener의 실행 조건과 완료 후 자원 사용](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/event/TransactionalEventListener.html)
- [TransactionSynchronization의 afterCompletion](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/support/TransactionSynchronization.html#afterCompletion(int))
- [Spring 7.0.11 · 커밋 예외와 STATUS_UNKNOWN 완료 통지](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-tx/src/main/java/org/springframework/transaction/support/AbstractPlatformTransactionManager.java#L812-L822)
- [Spring 7.0.11 · 완료 상태별 이벤트 리스너 호출 조건](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-tx/src/main/java/org/springframework/transaction/event/TransactionalApplicationListenerSynchronization.java#L114-L126)
- [Spring Framework 7.0의 트랜잭션 이벤트](https://docs.spring.io/spring-framework/reference/7.0/data-access/transaction/event.html)
- [ApplicationEventPublisher 사용 예](https://ssow93.tistory.com/75) · [리스너에서 갱신이 남지 않는 사례](https://dkswnkk.tistory.com/754) · [트랜잭션 이벤트 리스너의 실행 단계](https://jun-codinghistory.tistory.com/658)
