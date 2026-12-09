---
id: 64
slug: spring-bean-lifecycle-and-shutdown-order
title: "Bean Lifecycle and Shutdown Order"
summary: "워커의 phase를 커넥션 팩토리보다 높게 두고, 종료 제한 시간 안에 마지막 Redis 쓰기를 마친 뒤 완료 콜백을 보냄"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Bean Lifecycle and Shutdown Order

작업 42번까지 처리한 워커가 배포를 위해 종료된다. 다음 인스턴스가 43번부터 이어 가도록 마지막 번호를 Redis에 쓰려는데, `@PreDestroy`에서 커넥션 팩토리가 이미 멈췄다는 예외가 난다. Spring Data Redis에 보고된 종료 문제를 **워커 하나와 체크포인트 키 하나**로 줄인 예다. 같은 워커에서 쓰기를 정지 콜백으로 옮겨 팩토리가 멈추기 전에 마치자, Redis에 마지막으로 처리한 번호 `42`가 남았다.

## 1. 기본 생애주기 제어

빈이 생성되고 의존성을 주입받으면 Spring은 빈 자체의 초기화 콜백을 호출할 수 있다. 상태를 검증하거나 소유한 자원을 준비할 때 쓰는 지점이다. 실행 중인 리스너나 워커에는 작업을 받기 시작하는 시점과 마지막 작업을 끝내는 시점도 있다. 정상 종료에서는 실행 중인 컴포넌트를 정지시킨 뒤 싱글턴을 소멸시키므로, 정지와 소멸 가운데 어디서 자원이 필요한지 구분해야 한다.

| 다루는 시점 <!-- row-header --> | 사용할 수 있는 수단 | 예 |
| --- | --- | --- |
| 의존성 주입 뒤 빈 초기화 | `@PostConstruct`, `InitializingBean.afterPropertiesSet()`, `@Bean(initMethod = "…")` | 주입된 설정을 확인하고 자원을 준비한다. |
| 컨텍스트에서 작업 수신 시작·정지 | `Lifecycle`, 자동 시작·단계 조율이 필요하면 `SmartLifecycle` | 메시지 수신을 멈추고 처리한 위치를 기록한다. |
| 싱글턴 소멸 | `@PreDestroy`, `DisposableBean.destroy()`, `@Bean(destroyMethod = "…")` | 빈이 소유한 외부 클라이언트를 닫는다. |

상태 없는 계산 빈이라면 별도 시작·정지 절차가 필요 없는 경우가 많다. 스케줄러·메시지 리스너·워커 풀에서는 호출자가 일을 넘길 수 있는 기간과 하위 자원이 그 일을 처리할 수 있는 기간을 맞춰야 한다.

## 2. `LettuceConnectionFactory` 사례

Spring Data Redis 이슈 #2843에서는 `@PreDestroy`가 Redis 값을 읽으려 할 때 팩토리가 이미 정지한 상황을 보고했다. 아래 예제는 같은 시점에 워커의 마지막 번호를 **기록**하도록 바꿔, 연결 획득 실패가 재기동 위치에 주는 영향을 확인한다.

### 빈은 남아 있는데 왜 Redis 연결을 얻지 못할까?

Spring 컨텍스트가 정상적으로 닫힐 때는 먼저 실행 중인 `Lifecycle` 빈에 정지를 요청하고, 그 뒤에 싱글턴 빈을 소멸시킨다. `LettuceConnectionFactory`도 `SmartLifecycle`에 참여한다. 이미 멈춘 팩토리를 참조하는 객체가 메모리에 남아 있어도 그 팩토리에서 새 연결을 얻을 수는 없다.

아래 3절의 `CheckpointWriter`에서 **`stop()` 하나만 교체하고 소멸 콜백을 추가**하면 실패 경로를 같은 구성으로 실행할 수 있다. `completed(42)`, `stop(Runnable)`, 빈 등록과 phase는 그대로 쓴다. `jakarta.annotation-api`가 클래스패스에 있어야 Spring이 `@PreDestroy`를 호출한다.

```java
@Override public synchronized void stop() {
    running = false;
}

@jakarta.annotation.PreDestroy
synchronized void saveOnDestroy() {
    if (lastCompleted != null) {
        redis.opsForValue().set("sample:checkpoint", lastCompleted.toString());
    }
}
```

### `@DependsOn`이 해결하는 것과 못 하는 것

워커에 `@DependsOn("redisConnectionFactory")`를 선언하면 Spring은 워커를 초기화하기 전에 팩토리를 초기화한다. 두 빈이 싱글턴이면 소멸 시에는 워커가 먼저다. 이 순서는 빈 사이의 의존 관계를 표현한다. 팩토리가 별도로 시작한 비동기 연결이나 워커 준비가 끝났는지까지 기다려 주지는 않는다.

`@DependsOn`으로 워커가 팩토리보다 먼저 **소멸**하도록 지정해도, `@PreDestroy`는 컨텍스트가 `Lifecycle` 빈들을 **정지**시킨 뒤에 호출된다. 이미 멈춘 팩토리에서 연결을 얻지 못하므로 쓰기 요청은 Redis 서버에 도달하지 않는다. 서버 로그에 실패한 `SET`이 없어도 애플리케이션 쪽 예외로 원인을 좁힐 수 있다.

정지 호출의 순서와 작업 완료 시점도 다르다. 워커와 팩토리가 같은 phase일 때 `@DependsOn`은 워커의 `stop(Runnable)`을 먼저 호출하게 한다. 워커가 쓰기를 예약하고 즉시 반환하면 Spring은 그 완료 콜백을 받기 전에 같은 phase의 팩토리에도 정지를 요청할 수 있다.

## 3. `SmartLifecycle`과 시작·정지 순서

컨텍스트가 갱신될 때 `isAutoStartup()`이 참인 컴포넌트는 자동 시작 대상이 된다. `getPhase()`로 서로 의존 관계가 없는 컴포넌트의 순서를 나누고, 실제로 작업이 끝났을 때 `stop(Runnable)`에 받은 콜백을 호출한다. 같은 phase의 컴포넌트 사이에는 phase 값만으로 순서가 정해지지 않는다.

### 마지막 쓰기를 워커의 정지 단계로 옮기기

이 워커는 작업을 한 건씩 순서대로 처리한다. 처리가 끝났을 때만 `completed(번호)`를 호출한다. 아직 완료한 작업이 없으면 이전 체크포인트를 보존한다.

```java
final class CheckpointWriter implements SmartLifecycle {
    private final StringRedisTemplate redis;
    private Long lastCompleted;
    private boolean running;

    CheckpointWriter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    synchronized void completed(long offset) {
        if (!running) throw new IllegalStateException("writer stopped");
        lastCompleted = offset;
    }

    @Override public synchronized void start() {
        if (running) return;
        lastCompleted = null;
        running = true;
    }

    @Override public synchronized boolean isRunning() { return running; }
    @Override public int getPhase() { return 100; }

    @Override public synchronized void stop() {
        if (!running) return;
        running = false;
        if (lastCompleted != null) {
            redis.opsForValue().set("sample:checkpoint", lastCompleted.toString());
        }
    }

    @Override public void stop(Runnable stopped) {
        try {
            stop();
        } finally {
            stopped.run();
        }
    }
}
```

### 워커와 팩토리의 phase를 빈에 등록하기

독립 실행 예제는 기본 포트의 로컬 Redis와 Lettuce 드라이버를 사용한다. Spring Data Redis 4.1.2에서 드라이버는 선택 의존성이다. 아래는 Gradle Kotlin DSL의 `dependencies` 블록에 넣을 항목이다. 첫 줄은 Spring Framework 버전을 4절 실험과 같은 7.0.11로 맞춘다. 마지막 항목은 2절의 `@PreDestroy` 비교에 사용한다.

```kotlin
implementation(platform("org.springframework:spring-framework-bom:7.0.11"))
implementation("org.springframework.data:spring-data-redis:4.1.2")
implementation("io.lettuce:lettuce-core:7.5.2.RELEASE")
implementation("jakarta.annotation:jakarta.annotation-api:3.0.0")
```

Spring Boot에서 기본 Lettuce 구성을 쓰는 경우에는 `spring-boot-starter-data-redis`가 드라이버를 함께 제공한다. Spring이 정지 순서를 관리하도록 `@Configuration` 클래스 안에 다음 세 빈을 등록한다.

```java
@Bean
LettuceConnectionFactory redisConnectionFactory() {
    var factory = new LettuceConnectionFactory();
    factory.setPhase(0);
    return factory;
}

@Bean
StringRedisTemplate redisTemplate(LettuceConnectionFactory factory) {
    return new StringRedisTemplate(factory);
}

@Bean
CheckpointWriter checkpointWriter(StringRedisTemplate redis) {
    return new CheckpointWriter(redis);
}
```

### 컨텍스트를 닫아 정지 콜백 실행하기

로컬 Redis에 `redis-cli SET sample:checkpoint 41`로 이전 위치를 넣는다. 이 워커는 `SmartLifecycle.isAutoStartup()`의 기본값인 `true`를 사용하므로 컨텍스트가 초기화를 마치면서 `start()`를 호출한다. 세 빈을 담은 설정 클래스가 `WorkerConfig`라면 다음 코드로 작업 한 건을 완료하고 컨텍스트를 닫을 수 있다.

```java
try (var context = new AnnotationConfigApplicationContext(WorkerConfig.class)) {
    context.getBean(CheckpointWriter.class).completed(42);
}
```

`try` 블록이 끝나면 높은 phase인 워커(100)가 마지막 값을 **동기적으로** 쓰고 완료 콜백을 보낸다. 낮은 phase인 팩토리(0)는 그 뒤에 멈춘다. 명시적인 빈 의존 관계는 phase보다 우선해 의존 대상을 먼저 시작하고 나중에 정지 호출한다. 의존 관계 없이 phase만 사용하는 두 컴포넌트는 시작할 때 낮은 값부터, 정지할 때 높은 값부터 호출된다.

## 4. 종료 후에 무엇을 확인할까?

JDK 17, Spring Framework 7.0.11, Spring Data Redis 4.1.2, Redis 7.4.2에서 각 실행 전에 키를 `41`로 되돌렸다. 첫 실행은 2절의 소멸 콜백으로, 두 번째는 3절의 원래 `stop()`으로 `completed(42)`를 실행한다. 세 번째는 원래 워커에서 `completed` 호출만 생략한다. 컨텍스트를 닫은 뒤 별도 연결에서 `redis-cli GET sample:checkpoint`로 읽은 결과다.

| 쓰기를 맡은 콜백 <!-- row-header --> | Redis 쓰기 시점 | 종료 뒤 값 |
| --- | --- | --- |
| `@PreDestroy` | 팩토리가 이미 정지해 연결 요청에서 `IllegalStateException` 발생 | `41` |
| 워커의 `stop(Runnable)` | 팩토리가 실행 중일 때 `SET` 완료 | `42` |
| 같은 워커가 완료한 작업 없이 정지 | `lastCompleted`가 비어 있어 쓰기를 건너뜀 | `41` |

다음 인스턴스가 저장된 번호 다음부터 읽으면, 첫 번째 경로에서는 이미 끝난 42번을 다시 처리하고 두 번째 경로에서는 43번부터 이어 간다. `LettuceConnectionFactory`에서 연결을 얻으려면 팩토리가 초기화된 뒤 시작 상태여야 한다. Spring Data Redis 4.1의 기본 설정에서는 팩토리가 초기화 중 일찍 시작할 수 있고, 이 동작을 끄면 자동 시작 설정에 따라 컨텍스트 갱신 때 시작할 수 있다. 같은 빈 참조로도 어느 단계에 호출했는지에 따라 결과가 달라진다.

## 5. 요청 수신부터 워커 종료까지의 graceful shutdown

Spring Boot의 웹 서버가 graceful shutdown을 시작하면 새 요청의 유입을 막고 이미 받은 요청에는 완료할 시간을 준다. HTTP 요청을 처리한 뒤에도 워커에 위임한 작업이 남아 있다면 웹 요청 완료만으로는 마지막 쓰기까지 끝났다고 볼 수 없다. 요청·메시지의 유입, 이미 받은 작업, 워커가 쓰는 외부 연결을 차례로 살핀다.

실제 리스너나 워커 풀에서는 새 작업을 먼저 막고, 이미 받은 작업이 끝난 위치까지 기록한 뒤 완료 콜백을 보낸다. 콜백은 정지 처리가 끝났다는 신호다. 쓰기 실패는 예외나 실패 지표로 별도로 남긴다.

### 비동기 정지가 phase 제한 시간을 넘기면

Spring은 한 phase의 빈들에 정지를 요청한 뒤 그 단계의 완료 신호를 기다린다. 워커가 비동기 쓰기를 예약하고 즉시 반환한다고 하자. 워커 빈에 `@DependsOn("redisConnectionFactory")`를 직접 선언하고 phase별 대기 한도를 500ms로 둔 경우다.

| 워커 / 팩토리 phase <!-- row-header --> | 마지막 쓰기와 완료 콜백 <!-- row-header --> | 팩토리는 언제 멈출 수 있나? |
| --- | --- | --- |
| 0 / 0 | 워커가 반환한 뒤 100ms에 쓰기 시도 | 두 빈이 같은 단계다. 워커가 먼저 호출돼도 팩토리는 쓰기 전에 멈출 수 있다. |
| 100 / 0 | 100ms에 쓰기를 마치고 콜백 호출 | 워커 단계가 끝나야 팩토리 단계로 넘어가므로 쓰는 동안 연결을 사용할 수 있다. |
| 100 / 0 | 쓰기가 800ms 뒤에야 끝날 예정 | Spring은 500ms에 미완료 빈을 로그에 남기고 다음 단계로 넘어갈 수 있다. 늦은 쓰기는 팩토리가 이미 멈춘 뒤에 시도될 수 있다. |

3절의 동기 코드는 Redis 호출 자체가 반환해야 Spring이 phase의 콜백 대기에 도달한다. 따라서 Redis 클라이언트의 타임아웃도 필요하다. 외부 쓰기 제한과 Boot의 phase별 대기 시간(`spring.lifecycle.timeout-per-shutdown-phase`), 배포 환경의 강제 종료 기한을 함께 맞춘다. 프로세스가 강제로 죽으면 종료 콜백 자체가 생략될 수 있으므로, 반드시 복구해야 하는 진행 위치는 처리 도중에도 저장한다.

## References

- [Spring Framework 7.0.11 · phase별 대기와 타임아웃 처리](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-context/src/main/java/org/springframework/context/support/DefaultLifecycleProcessor.java#L656-L685)
- [Spring Data Redis 4.1.2 · Lettuce 드라이버 의존성](https://github.com/spring-projects/spring-data-redis/blob/4.1.2/pom.xml#L111-L116)
- [빈 초기화·소멸 의존 순서](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-dependson.html)
- [Spring Framework Reference: Customizing the Nature of a Bean](https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html#beans-factory-lifecycle-default-init-destroy-methods)
- [spring-data-redis issue #2843](https://github.com/spring-projects/spring-data-redis/issues/2843)
- [spring-data-redis issue #2957](https://github.com/spring-projects/spring-data-redis/issues/2957)
- [Spring Data Redis 4.1 · LettuceConnectionFactory](https://docs.spring.io/spring-data/redis/reference/4.1/api/java/org/springframework/data/redis/connection/lettuce/LettuceConnectionFactory.html)
- [Customizing the Nature of a Bean](https://velog.io/@dev_hammy/Customizing-the-Nature-of-a-Bean)
- [Spring Boot Graceful Shutdown](https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html)
- [Baeldung: @DependsOn](https://www.baeldung.com/spring-depends-on)
- [Spring Framework 7.0 · SmartLifecycle](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/SmartLifecycle.html)
