---
id: 26
slug: spring-scheduled-tasks
title: "@Scheduled"
summary: "`fixedRate`는 예정 시작 간격을, `fixedDelay`는 완료 후 대기를, `cron`은 달력상의 실행 시각을 정함"
tags:
  - java
  - spring
  - scheduling
  - scheduled
created: 2026-04-05
updated: 2026-12-07
---

# @Scheduled

5초마다 캐시를 갱신하는데 첫 갱신에 8초가 걸렸다. 다음 실행은 시작 8초 뒤일까, 13초 뒤일까? 설정 클래스에 `@EnableScheduling`을 켜고, Spring이 관리하는 빈의 동기 메서드에 한 개의 주기 작업을 등록했다고 하자. 다음 시간표는 JDK `ScheduledThreadPoolExecutor` 기반 스케줄러에 다른 지연이 없을 때의 예다.

## `fixedRate`, `fixedDelay`, `cron`의 시간 기준

| 설정 <!-- row-header --> | 다음 실행을 잡는 기준 | 첫 실행이 0초에 시작해 8초에 끝나면 |
| --- | --- | --- |
| `fixedRate = 5000` | 예정 시작 시각 간격 5초 | 5초에 예정됐던 실행을 8초 무렵 시작할 수 있다. 같은 등록의 연속 실행은 겹치지 않는다. |
| `fixedDelay = 5000` | 이전 완료 시각부터 5초 대기 | 13초 무렵부터 다음 실행이 가능하다. |
| `cron = "0 0 * * * *"` | 초부터 시작하는 여섯 필드로 실행 시각 지정 | 기본 cron 트리거는 완료 뒤의 다음 정각을 잡는다. 09:00에 시작해 10:10에 끝나면 10:00 회차를 건너뛰고 11:00에 실행할 수 있다. 지역 시각은 `zone`으로 지정한다. |

### 캐시 갱신과 매시 정각 작업 등록하기

완료한 뒤에도 5초를 쉬어야 하는 캐시 갱신과 매시 정각에 시작할 작업은 각각 다음처럼 등록한다.

```java
@Scheduled(fixedDelay = 5000)
public void refreshCache() {
}
```

```java
@Scheduled(cron = "0 0 * * * *")
public void runHourly() {
}
```

업무 시각이 매주 월요일 오전 9시라면 `@Scheduled(cron = "0 0 9 * * MON", zone = "Asia/Seoul")`처럼 달력과 해석할 시간대를 함께 지정할 수 있다. 매시 정각 실행과 달리 시작 기준이 되는 요일·시각이 표현식 안에 남는다.

## 한 인스턴스 안에서 작업이 겹치는 조건

동기 메서드가 DB나 외부 API를 기다리는 동안 해당 실행은 끝나지 않는다. 반대로 메서드가 `@Async` 호출로 실제 작업을 다른 실행기에 넘기고 바로 반환하면 스케줄러가 관찰한 완료 시점은 실제 작업보다 이르다. 다음 실행과 앞선 작업이 겹칠 수 있다.

### 가상 스레드 스케줄러의 `fixedDelay`

Boot가 Java 21 이상에서 `spring.threads.virtual.enabled=true`로 자동 구성한 `SimpleAsyncTaskScheduler`에서는 `fixedDelay` 작업들이 한 스케줄러 스레드에서 실행된다. 한 작업이 오래 걸리면 다른 지연 작업도 밀린다. `fixedRate`와 `cron`은 실행마다 별도 스레드로 넘기는 방식이므로, 겹쳐도 괜찮은지 확인하고 선택한다.

## 여러 인스턴스에서 정기 작업과 재시도를 조정하기

각각의 애플리케이션 인스턴스가 자신의 일정을 등록한다. 두 인스턴스가 같은 데이터를 정리하면 둘 다 실행할 수 있다. 전체에서 한 번만 실행해야 한다면 분산 락이나 외부 스케줄러로 실행 주체를 정하고, 오류 뒤 재실행해도 되는지 판단한다. 예를 들어 각 인스턴스의 로컬 캐시 갱신은 각각 돌아야 하지만, 공유 DB의 정리 작업은 같은 행을 두 번 처리할 수 있다. 일부분을 처리한 뒤 실패한다면 다시 실행할 때 이미 반영된 대상을 어떻게 알아볼지도 정한다. 인스턴스 기동 때 한 번 필요한 초기화는 runner의 역할이다.

## References

- [Spring Framework · 기본 CronTrigger의 실행 시각과 건너뛴 회차](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/scheduling/support/CronTrigger.html)

- [Spring Boot 작업 실행과 스케줄링](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html)
- [Spring Scheduled API](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/scheduling/annotation/Scheduled.html)
- https://docs.spring.io/spring-framework/reference/integration/scheduling.html
- [JDK scheduling contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledThreadPoolExecutor.html)
