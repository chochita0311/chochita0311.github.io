---
id: 34
slug: spring-boot-application-runner
title: "Spring Boot ApplicationRunner"
summary: "기동 작업에서 파싱된 옵션은 `ApplicationRunner`로, 원본 문자열 배열은 `CommandLineRunner`로 받음"
tags:
  - java
  - spring-boot
  - application-runner
  - startup
created: 2026-04-05
updated: 2026-12-07
---

# Spring Boot ApplicationRunner

`java -jar app.jar --mode=seed demo`로 기동하면 어느 runner에서든 같은 명령을 받는다. `ApplicationRunner`에서는 `mode` 옵션 값과 위치 인자 `demo`를 따로 꺼낼 수 있다.

## `CommandLineRunner`와 인자 처리의 차이

```java
@Bean
ApplicationRunner printStartupArgs() {
    return args -> {
        System.out.println(args.getOptionValues("mode")); // [seed]
        System.out.println(args.getNonOptionArgs());      // [demo]
    };
}
```

`CommandLineRunner`는 같은 실행에서 원본 문자열 배열 `["--mode=seed", "demo"]`를 받는다. 옵션에 따라 데모 데이터를 적재하려면 `ApplicationArguments`가 편하고, 다른 도구에 명령 인자를 그대로 넘긴다면 원본 배열을 쓰기 좋다.

## `@ConditionalOnProperty`로 기동 작업을 선택하기

로컬에서는 데모 데이터를 적재하고 운영에서는 같은 애플리케이션을 적재 없이 시작할 수 있다. 환경별 설정은 runner 빈의 존재를, 해당 기동에 전달한 인자는 빈 안에서 실행할 작업을 결정한다.

다음 runner는 설정과 인자를 모두 검사한다. `DemoCatalog`는 데모 데이터 적재를 담당하는 애플리케이션 빈이다.

```java
@Bean
@ConditionalOnProperty(prefix = "app.startup", name = "enabled", havingValue = "true")
ApplicationRunner startupRunner(DemoCatalog catalog) {
    return args -> {
        if (List.of("seed").equals(args.getOptionValues("mode"))
                && args.getNonOptionArgs().contains("demo")) {
            catalog.seedDemo();
        }
    };
}
```

| `app.startup.enabled` <!-- row-header --> | 실행 인자 <!-- row-header --> | 결과 |
| --- | --- | --- |
| 누락 또는 `false` | `--mode=seed demo` | runner 빈이 등록되지 않는다. |
| `true` | `demo` | runner는 실행되지만 `mode` 값이 없어 적재하지 않는다. |
| `true` | `--mode=seed demo` | `mode` 값 목록이 정확히 `[seed]`이고 위치 인자에 `demo`가 있어 적재한다. |

같은 `--mode=seed` 옵션을 두 번 주면 값 목록이 `[seed, seed]`이므로 이 예제의 검사에는 통과하지 않는다.

## `@PostConstruct`와 runner의 실행 순서

빈 자체를 준비하는 `@PostConstruct`는 각 빈의 초기화 때 호출된다. Boot는 컨텍스트를 갱신하고 `ApplicationStartedEvent`를 발행한 뒤 애플리케이션 runner들을 실행한다. 여러 runner의 순서가 중요하면 `@Order`나 `Ordered`를 사용한다. 모두 정상적으로 끝난 뒤 `ApplicationReadyEvent`와 `ACCEPTING_TRAFFIC` readiness 신호가 차례로 발행된다. readiness를 따르는 라우터는 준비 중인 인스턴스를 새 요청의 대상으로 고르지 않는다. 준비된 다른 인스턴스가 있으면 그쪽이 요청을 받을 수 있다. 하나도 없을 때 대기시킬지 오류를 반환할지는 라우터 설정에 달려 있다.

예를 들어 빈 자신의 설정값을 검사해야 한다면 `@PostConstruct`가 그 빈의 준비 시점을 드러낸다. 애플리케이션 컨텍스트 갱신 뒤 초기 데이터를 적재하고 이어서 캐시를 예열해야 한다면 runner를 기동 작업으로 등록하고 두 작업의 순서를 정할 수 있다. 이때 캐시가 완성되어야 첫 요청을 처리할 수 있는지도 함께 판단한다.

### 준비 완료, 기동 실패, 다중 인스턴스

캐시 예열이나 외부 상태 점검이 오래 걸리면 준비 완료가 늦어지고, runner에서 처리하지 않은 예외가 전파되면 기동이 실패할 수 있다. runner는 인스턴스가 기동할 때마다 실행된다. 세 인스턴스에서 전체 한 번만 적재하려면 중복 삽입을 막는 키나 별도의 실행 주체가 필요하다. 정기적으로 되풀이할 일은 스케줄러에 맡긴다.

## References

- [SpringApplication의 runner와 기동 이벤트 순서](https://docs.spring.io/spring-boot/reference/features/spring-application.html)
- [ConditionalOnProperty의 일치 조건](https://docs.spring.io/spring-boot/3.5/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnProperty.html)
- [조건부 빈 등록 예제](https://www.baeldung.com/spring-conditionalonproperty)
- [ApplicationRunner와 CommandLineRunner](https://docs.spring.io/spring-boot/reference/features/spring-application.html#features.spring-application.command-line-runner) · [Spring Boot 3.3의 기동 생명주기](https://docs.spring.io/spring-boot/3.3/reference/features/spring-application.html)
