---
id: 31
slug: spring-dependency-injection-in-abstract-classes
title: "Dependency Injection in Abstract Classes"
summary: "의존성은 구체 빈의 생성자에서 부모 생성자로 넘기는 방식을 우선하고, 필요하면 상속한 setter로 주입함"
tags:
  - java
  - spring
  - dependency-injection
  - abstract-class
created: 2026-04-05
updated: 2026-12-08
---

# Dependency Injection in Abstract Classes

`EmailNotifier`와 다른 알림 구현이 모두 `Clock`을 사용한다. Spring이 생성하는 대상은 구체 빈이다. 부모 클래스에서 시간을 읽는다면 구체 생성자가 받은 시계를 부모 생성자에 넘겨, 공통 상태는 부모에 두고 필수 의존성은 구체 타입을 만드는 곳에서 보이게 할 수 있다.

## 필수 의존성을 구체 클래스의 생성자로 주입하기

```java
public abstract class AbstractNotifier {
    protected final Clock clock;

    protected AbstractNotifier(Clock clock) {
        this.clock = clock;
    }
}

@Component
public class EmailNotifier extends AbstractNotifier {
    public EmailNotifier(Clock clock) {
        super(clock);
    }
}
```

부모 생성자는 구체 인스턴스를 만드는 과정에서 자바의 `super(clock)` 호출로 실행된다. 부모 생성자 자체에 주입 어노테이션을 붙이는 것만으로 하위 클래스의 생성자 인자가 준비되지는 않는다.

두 공개 클래스는 각각 별도 파일에 둔다. `EmailNotifier`에는 생성자가 하나뿐이므로 `@Autowired`를 생략할 수 있다. 컨테이너에는 `Clock` 타입 빈을 등록한다. 예를 들어 운영에서는 `@Bean Clock clock() { return Clock.systemUTC(); }`를 쓰고, 단위 테스트에서는 `new EmailNotifier(Clock.fixed(Instant.EPOCH, ZoneOffset.UTC))`처럼 시간을 고정할 수 있다. 두 경우 모두 `super(clock)`이 끝난 뒤에는 부모의 `final` 필드가 채워져 있다.

## 상속한 setter로 주입하기

```java
abstract class ClockAware {
    protected Clock clock;

    @Autowired
    protected final void setClock(Clock clock) {
        this.clock = clock;
    }
}

@Component
class ScheduledNotifier extends ClockAware {
}
```

Spring은 `ScheduledNotifier`를 만든 뒤 상속된 `setClock`을 호출한다. `final`은 하위 클래스가 주입 메서드를 재정의하지 못하게 한다. 이 경로에서는 생성자 안에서 아직 시계를 사용할 수 없다. 테스트에서 `new ScheduledNotifier()`로 직접 만들면 setter를 호출하기 전까지 `clock`은 null이다. 필요한 시계를 `super(clock)`으로 넘기는 방식은 이 차이를 없앤다.

## 추상 클래스의 필드 주입에서 숨는 의존성

부모 필드에 직접 `@Autowired`를 붙여도 구체 빈을 만들 때 주입할 수 있다. 다만 구체 생성자의 시그니처에는 요구 사항이 없고, 컨테이너 밖에서 만든 객체에는 자동 주입이 일어나지 않는다. 필수 항목의 누락을 생성 시점에 드러내고 싶은지, 생성 후 설정을 지원해야 하는지가 두 방식의 선택 기준이다.

예를 들어 새 알림 구현을 직접 테스트할 때는 생성자 인자만 읽어도 필요한 시계를 알 수 있어야 한다. 필드 주입에서는 상속 계층을 열어 봐야 이 조건이 드러나고, 기본 생성에 성공해도 시간을 읽는 첫 동작에서 누락을 발견할 수 있다.

## References

- [Spring의 생성자·setter 주입과 필수 의존성](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
- [단일 생성자와 @Autowired 적용 위치](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html)
- [추상 클래스의 상속된 주입 메서드 예제](https://www.baeldung.com/spring-autowired-abstract-class)
- [추상 클래스의 의존성 주입 예제](https://medium.com/@citizenACLV/use-springs-dependency-injection-in-java-abstract-class-2573c1b4c0d1)
- [Spring 7.0.11에서 상속된 필드와 메서드의 주입을 확인하는 테스트](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-beans/src/test/java/org/springframework/beans/factory/annotation/AutowiredAnnotationBeanPostProcessorTests.java#L283-L298)
