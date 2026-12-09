---
id: 83
slug: spring-session-with-redis
title: "Spring Session with Redis"
summary: "여러 인스턴스가 같은 Redis 저장소·DB·네임스페이스와 호환되는 속성 형식을 쓰면 같은 세션 ID로 `HttpSession`을 복원함"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Spring Session with Redis

인스턴스 A에서 로그인한 사용자가 다음 요청을 B로 보내도 로그인이 이어지려면, 같은 세션 ID가 전달되고 B가 같은 저장소에서 그 세션을 복원할 수 있어야 한다. 쿠키와 Redis 키를 차례로 보면 세션이 끊긴 지점을 구분할 수 있다.

## 1. 컨테이너 메모리 세션을 Redis로 옮기는 이유

인스턴스 A에서 로그인한 뒤 브라우저의 다음 요청이 B에 도착한다고 하자. 세션을 각 서블릿 컨테이너의 메모리에 두면 B는 A의 기록을 읽을 수 없고 A의 재시작 때 기록을 잃을 수 있다. Spring Session의 `SessionRepositoryFilter`는 서블릿 요청의 `HttpSession` 구현을 바꿔 여러 인스턴스가 외부 세션 저장소에서 같은 기록을 읽게 한다.

컨테이너 하나라면 메모리 세션은 단순하다. 인스턴스를 늘리거나 번갈아 재배포하면 로컬 세션의 수명과 로그인 상태가 특정 인스턴스에 묶인다. Redis를 공유하면 무상태 토큰으로 전환하지 않고도 기존 `HttpSession` 기반 로그인을 여러 인스턴스로 확장할 수 있다. 저장소와 만료 정책도 애플리케이션 수준에서 일관되게 정할 수 있다.

## 2. 로그인 응답에서 다음 요청까지 세션 ID 전파

1. 세션에 인증 상태를 보관하는 구성에서 A가 로그인을 처리하고 세션을 저장한다. 쿠키에는 그 세션을 찾을 ID가 담긴다. Spring Session의 기본 쿠키 이름은 `SESSION`이고, 서블릿 컨테이너가 단독으로 흔히 쓰는 이름은 `JSESSIONID`다. Spring Session에서는 `DefaultCookieSerializer`로 바꿀 수 있다.
2. 브라우저가 B로 보내는 요청은 세션 쿠키의 도메인·경로와 만료 조건을 만족해야 한다. `Secure` 쿠키는 보통 HTTPS가 필요하고, 다른 사이트에서 시작된 요청은 `SameSite` 정책과 요청의 자격 증명 설정에 따라서도 쿠키가 빠질 수 있다. B의 Spring Session 필터가 ID로 세션을 찾는다. 인스턴스들이 같은 Redis DB·네임스페이스를 쓰고 속성 형식이 호환돼야 같은 상태를 읽을 수 있다.
3. 세션에 보관한 인증 컨텍스트를 사용하는 Spring Security 구성이면 B는 복원된 세션을 통해 사용자의 인증을 이어간다. 이후 컨트롤러는 같은 요청의 세션 속성에 접근한다.

### Spring Security의 로그인·로그아웃과 세션 수명

세션을 Redis에 저장해도 사용자를 인증하고 인증 상태를 저장할 정책은 Spring Security 설정이 정한다. 로그인 때 세션 고정 방지를 위해 ID를 교체했다면 이후 요청은 로그인 응답이 발급한 ID를 사용해야 한다. 로그아웃에서 세션을 무효화하는지, 만료 시간(TTL)과 로그인·로그아웃 이벤트 처리 방식이 의도한 정책인지도 확인한다. 속성이 크면 저장과 복원 때 Redis로 전송할 데이터가 늘고, 배포 사이 형식이 달라지면 키가 있어도 속성을 읽지 못할 수 있다.

## 3. 같은 쿠키인데 인스턴스 B에서만 새 로그인으로 보인다면

서블릿 애플리케이션에서 Redis 세션을 직접 구성한다면, 각 인스턴스에 같은 Redis DB를 가리키는 `RedisConnectionFactory` 빈이 필요하다. 아래 설정은 `springSessionRepositoryFilter` 빈을 만든다. 일반 서블릿 컨테이너에서는 `AbstractHttpSessionApplicationInitializer` 등으로 이 필터를 요청 체인에 등록하고 Spring Security보다 먼저 실행한다. Spring Boot가 세션 저장소와 필터를 자동 구성한 앱에서는 그 구성을 사용하고, 다음 비교에 필요한 네임스페이스만 맞춘다.

```java
@Configuration
@EnableRedisHttpSession(redisNamespace = "sample:sessions")
class SharedSessionConfig {}
```

두 인스턴스에 같은 쿠키가 도착하고 세션은 만료되지 않았으며, 다른 네임스페이스에는 그 ID가 없다고 가정한다.

| A가 저장한 위치 | B가 조회한 위치 <!-- row-header --> | B의 `request.getSession(false)` |
| --- | --- | --- |
| 같은 DB의 `sample:sessions` | `sample:sessions` | A가 저장한 세션과 속성을 읽음 |
| 같은 DB의 `sample:sessions` | `sample:other` | 해당 ID를 찾지 못해 `null` |

먼저 B까지 실제 쿠키가 전달됐는지, 다음으로 Redis DB·네임스페이스·만료 시간을 확인한다. 키를 찾았는데 역직렬화 오류가 나면 배포 전후 속성 형식을 비교한다. `getSession()`은 기존 세션을 찾지 못하면 새 세션을 만들 수 있다. 이 차이를 관찰하려면 `getSession(false)`로 기존 세션만 요청한다.

### 쿠키 값에서 실제 Redis 키까지 대조하기

기본 `DefaultCookieSerializer`는 세션 ID를 Base64로 인코딩해 쿠키에 담는다. 따라서 쿠키 헤더에 보인 문자열을 Redis 키 뒤에 그대로 붙이면 정상 세션도 찾지 못할 수 있다. Spring Session 4.1의 기본 `RedisSessionRepository`에서 세션 키는 `<네임스페이스>:sessions:<복원된 ID>`다. 예를 들어 테스트 세션의 복원된 ID가 `lesson-7`이라면 같은 Redis 서버의 같은 논리 DB에서 다음 두 위치를 비교한다.

```text
TTL sample:sessions:sessions:lesson-7
TTL sample:other:sessions:lesson-7
```

첫 키에 남은 초가 나오고 둘째에 `-2`가 나오면 조회할 때 둘째 키가 없었다는 뜻이다. A와 B의 네임스페이스 설정이 각각 어느 키를 가리키는지 맞춰 본다. 자동 구성에서는 Boot 3.5의 `spring.session.redis.namespace`가 Boot 4.0에서 `spring.session.data.redis.namespace`로 바뀌었다. 배포한 버전에서 설정이 바인딩됐는지도 확인한다.

## 4. 컨트롤러에서 HttpSession과 @SessionAttribute 선택

필터나 앞선 요청이 저장한 속성 하나만 읽으려면 컨트롤러 파라미터에 `@SessionAttribute("cartId")`처럼 이름을 지정한다. 세션에 값을 추가·삭제하거나 세션 자체를 무효화해야 한다면 `HttpSession`의 `setAttribute`·`removeAttribute`·`invalidate`를 사용한다. 어느 API를 사용하든 실제 저장소는 필터와 세션 저장소 구성이 정한다.

## References

- [Spring Session 4.1 · 쿠키 직렬화](https://github.com/spring-projects/spring-session/blob/4.1.0/spring-session-core/src/main/java/org/springframework/session/web/http/DefaultCookieSerializer.java)
- [Spring Session 4.1 · Redis 세션 키](https://github.com/spring-projects/spring-session/blob/4.1.0/spring-session-data-redis/src/main/java/org/springframework/session/data/redis/RedisSessionRepository.java)
- [Boot 3.5 설정](https://docs.spring.io/spring-boot/3.5/appendix/application-properties/index.html#application-properties.web.spring.session.redis.namespace) · [Boot 4.0 설정](https://docs.spring.io/spring-boot/4.0/appendix/application-properties/index.html#application-properties.web.spring.session.data.redis.namespace)
- [Spring Session · Redis 연결 팩토리와 서블릿 필터 등록](https://docs.spring.io/spring-session/reference/guides/java-redis.html)

- [Spring Session · 서블릿 필터와 Redis 세션](https://docs.spring.io/spring-session/reference/guides/boot-redis.html)
- [Spring Session · Redis 네임스페이스 설정](https://docs.spring.io/spring-session/reference/configuration/redis.html)
- [Spring Session 도입기](https://zuminternet.github.io/spring-session/)
- [Servlet Http Session](https://velog.io/@hyun6ik/Servlet-Http-Session)
- [Spring Session sample SecurityConfig](https://github.com/spring-projects/spring-session/blob/main/spring-session-samples/spring-session-sample-boot-redis/src/main/java/sample/config/SecurityConfig.java)
- [서블릿 HTTP 세션의 세션 ID 등록 원리](https://velog.io/@kmw89891/%EC%84%9C%EB%B8%94%EB%A6%BF-HTTP-%EC%84%B8%EC%85%98%EC%9D%98-%EC%84%B8%EC%85%98-ID-%EB%93%B1%EB%A1%9D-%EC%9B%90%EB%A6%AC)
- [HttpSession과 `@SessionAttribute`](https://velog.io/@woply/spring-%EC%84%9C%EB%B8%94%EB%A6%BF%EC%9D%B4-%EC%A0%9C%EA%B3%B5%ED%95%98%EB%8A%94-HttpSession-%EC%8A%A4%ED%94%84%EB%A7%81%EC%9D%B4-%EC%A0%9C%EA%B3%B5%ED%95%98%EB%8A%94-SessionAttribute)
- [HttpServletRequest와 HttpSession, 세션과 로그인 로그아웃](https://kimfk567.tistory.com/19)
- [Spring Session cookie configuration](https://docs.spring.io/spring-session/reference/api.html)
- [Spring MVC · 기존 세션 속성 읽기](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/sessionattribute.html)
- [Spring Security · 인증 후 세션 ID와 세션 관리](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html)
