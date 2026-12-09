---
id: 21
slug: spring-async-thread-pools
title: "Thread Pools for @Async"
summary: "DB·외부 API·CPU 한도에 맞춰 스레드 풀을 구성하고, 풀과 대기열이 모두 찼을 때의 처리 방식을 정함"
tags:
  - java
  - concurrency
  - async
  - thread-pool
  - spring
created: 2026-04-05
updated: 2026-12-07
---

# Thread Pools for @Async

외부 API 응답을 기다리는 요청 80개가 이미 실행 중이다. 지금 한 건을 더 제출하면 새 스레드가 만들어질까? `ThreadPoolTaskExecutor`는 코어 스레드를 모두 사용한 뒤에는 먼저 대기열에 넣는다. 대기열까지 가득 차야 최대 스레드 수가 의미를 갖는다.

## 1. `@Async`가 호출 스레드에서 분리하는 일

조회 결과를 기다릴 필요가 없는 요청이라면, 웹 스레드는 독립적인 외부 조회를 실행기에 제출한 뒤 다른 일을 할 수 있다. 그동안 실제 조회는 실행기 스레드와 외부 연결을 계속 사용한다. 결과가 즉시 필요한 호출자가 제출 직후 기다린다면 요청 시간이 그만큼 줄어들지는 않는다.

설정 클래스에 `@EnableAsync`를 붙이고 다음 빈을 등록한다. 다른 빈이 `@Async("lookupPool")`을 붙인 메서드를 호출해야 기본 프록시가 이 풀에 작업을 제출한다. 같은 빈의 메서드를 직접 호출하면 원래 스레드에서 실행된다.

```java
@Bean
ThreadPoolTaskExecutor lookupPool() {
    var pool = new ThreadPoolTaskExecutor();
    pool.setCorePoolSize(80);
    pool.setMaxPoolSize(90);
    pool.setQueueCapacity(10);
    return pool;
}
```

### 작업 101개를 같은 풀에 제출하면

숫자는 제출 순서를 설명하기 위한 예다. 빈 풀에서 시작해 먼저 제출한 작업이 하나도 끝나지 않는다고 가정한다.

| 제출 순서 <!-- row-header --> | 처리 결과 |
| --- | --- |
| 1~80번째 | 코어 스레드를 만들어 실행한다. |
| 81~90번째 | 실행 중인 스레드는 80개 그대로이고 작업 10개가 대기열을 채운다. |
| 91~100번째 | 대기열이 가득 차 새 작업마다 스레드를 만들어 최대 90개까지 실행한다. |
| 101번째 | 기본 `AbortPolicy`가 거절해 제출한 쪽에서 `TaskRejectedException`을 받는다. |

### 거절 정책과 역압력

가동 중인 풀의 거절 정책을 `CallerRunsPolicy`로 바꾸면 101번째 작업을 제출 스레드가 직접 실행한다. HTTP 요청 스레드라면 외부 API 응답이 돌아올 때까지 다음 일을 할 수 없다. 이처럼 제출자를 일하게 만들어 새 작업의 유입 속도를 줄이는 효과를 역압력(back pressure)이라고 한다.

조용히 작업을 버리는 정책에서는 어느 호출자가 결과를 잃는지가 다르다. JDK 21에서 스레드 1개와 한 칸짜리 FIFO 대기열을 두고 `submit`으로 세 작업을 제출했다. 첫 작업은 세 번째 제출이 끝날 때까지 기다리게 했다.

| 정책 <!-- row-header --> | 첫 작업을 풀어 준 뒤 실행된 작업 | 미완료로 남은 `Future` |
| --- | --- | --- |
| `DiscardPolicy` | 1번과 대기 중이던 2번 | 새로 제출한 3번 |
| `DiscardOldestPolicy` | 1번과 새로 제출한 3번 | 대기열 맨 앞에서 밀려난 2번 |

두 번째 정책은 가동 중인 실행기의 대기열 맨 앞을 비우고 새 작업 제출을 다시 시도한다. 어느 쪽이든 남은 작업이 모두 끝난 뒤 버려진 작업의 `get(100, MILLISECONDS)`는 `TimeoutException`을 던졌다. 시간 제한은 호출자의 대기를 끝낼 뿐 그 작업을 취소하지 않는다. 유실을 허용하지 않는 일에는 제출 실패를 전달해 재시도하거나 내구성 있는 큐에 인계하는 경로가 필요하다.

## 2. 스레드 수는 어느 자원에 맞출까?

외부 API 동시 호출이 20개로 제한되거나 DB 연결을 20개만 쓸 수 있다면 스레드 90개를 둬도 나머지는 연결을 기다릴 수 있다. 활성 스레드 수와 대기열 깊이를 하위 자원의 대기 시간과 함께 본다. 실행 가능한 CPU 작업에 스레드만 더 보태면 같은 코어를 나눠 쓰며 문맥 전환 비용이 커질 수 있다. 너무 큰 대기열은 거절을 늦추지만 이미 기다리는 요청의 지연은 늘린다. CPU 작업은 사용 가능한 코어 수와 경합을, 외부 I/O는 동시 호출 한도·타임아웃·재시도에 필요한 용량을 기준으로 잡는다.

### 가상 스레드를 쓰는 경우의 하위 자원 한도

이 계산은 스레드 풀을 지정한 경우에 해당한다. 별도 `Executor` 빈 없이 Spring Boot 3.2 이상의 자동 구성을 쓰고 Java 21 이상에서 `spring.threads.virtual.enabled=true`를 켜면 가상 스레드 기반 `SimpleAsyncTaskExecutor`가 선택된다. 이 경우에도 DB 연결과 외부 API 호출 수는 별도로 제한한다.

## 3. `parallelStream()`, `Future`, `@Async`의 역할

`parallelStream()`은 한 데이터 집합의 연산을 여러 작업으로 나누며 보통 공용 포크-조인 풀의 영향을 받는다. `Future`는 제출한 작업의 완료나 실패를 관찰하는 반환 계약이다. 서비스 안에서 외부 조회에만 별도의 동시 실행 한도와 거절 정책을 주려면 `@Async("lookupPool")`처럼 실행기를 명시하는 편이 목적에 맞는다. `@Async` 메서드도 `Future`를 반환할 수 있다.

### 제출 실패와 실행 중 실패를 구별하기

Spring 7.0.11은 반환형이 `Future<T>`인 `@Async` 호출을 실행기의 `submit`에 맡긴다. `AbortPolicy`로 거절되면 메서드가 시작하기 전에 제출자에게 예외가 전달된다. 실행된 메서드에서 예외가 나면 호출자는 `Future.get()`에서 `ExecutionException`의 원인을 확인할 수 있다. 조용히 버려진 작업은 본문에 진입하지 않아 시간 제한 없는 `get()`이 계속 기다릴 수 있다. 호출자가 매번 결과를 받아야 한다면 포화 시 제출을 명시적으로 거절하거나, 폐기할 작업에 대응하는 `Future`까지 취소하는 정책이 필요하다.

`void` 메서드의 실행 예외는 호출자에게 전달되지 않으므로 `AsyncUncaughtExceptionHandler`로 처리할 수 있다.

## References

- [Spring의 작업 실행기와 `@Async`](https://docs.spring.io/spring-framework/reference/integration/scheduling.html)
- [JDK ThreadPoolExecutor · 스레드 생성과 거절 정책(DiscardPolicy, DiscardOldestPolicy)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)
- [Spring 7.0.11 · 비동기 메서드의 반환형에 따른 작업 제출](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-aop/src/main/java/org/springframework/aop/interceptor/AsyncExecutionAspectSupport.java#L278-L288)
- [JDK CallerRunsPolicy](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.CallerRunsPolicy.html)
- [Spring Boot의 기본 실행기와 가상 스레드](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html)
- [ThreadPoolTaskExecutor의 작업 거부 정책별 실행 예](https://kdg-is.tistory.com/332)
- [병렬 스트림에 사용할 풀을 선택할 때의 제약](https://www.baeldung.com/java-8-parallel-streams-custom-threadpool)
- [Future로 작업 결과 확인하기](https://www.baeldung.com/java-future)
- [병렬 스트림을 사용할 조건](https://www.baeldung.com/java-when-to-use-parallel-stream) · [JDBC 커넥션 풀의 자원 관리](https://kakaocommerce.tistory.com/45)
- [@Async 설정과 반환값](https://www.baeldung.com/spring-async) · [Spring의 실행기 유형](https://docs.spring.io/spring-framework/reference/integration/scheduling.html#scheduling-task-executor-types)
- [@Async와 스레드 풀](https://xxeol.tistory.com/44) · [@Async 설정 예제](https://steady-coding.tistory.com/611) · [비동기 메서드 호출 예제](https://velog.io/@gillog/Spring-Async-Annotation%EB%B9%84%EB%8F%99%EA%B8%B0-%EB%A9%94%EC%86%8C%EB%93%9C-%EC%82%AC%EC%9A%A9%ED%95%98%EA%B8%B0)
- [ThreadPoolTaskExecutor 용량 설정 사례](https://sabarada.tistory.com/215) · [JDK 거절 정책 비교](https://www.baeldung.com/java-rejectedexecutionhandler)
