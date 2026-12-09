---
id: 80
slug: spring-request-mapping-conditions
title: "@RequestMapping Conditions"
summary: "경로가 같아도 HTTP 메서드·헤더·파라미터와 요청·응답의 미디어 타입 조건에 따라 핸들러가 달라짐"
tags:
  - technology
  - spring
  - java
  - web
  - controller
created: 2026-04-20
updated: 2026-12-07
---

# @RequestMapping Conditions

같은 URL로 요청했는데 한쪽만 핸들러에 도달한다면 HTTP 메서드, 헤더, 미디어 타입을 함께 비교해야 한다. Spring MVC는 클래스와 메서드에 선언된 매핑을 결합한 뒤 요청 조건과 대조한다.

## 요청 매핑을 결정하는 조건

컨트롤러의 URL 목록만으로는 어느 메서드가 선택될지 알 수 없다. 같은 경로의 요청에 대해 다음 조건을 함께 읽는다.

| 조건 <!-- row-header --> | 요청과 맞춰 볼 값 |
| --- | --- |
| path와 HTTP 메서드 | 클래스·메서드의 최종 경로와 `GET`, `POST` 등의 방식 |
| `consumes` | 클라이언트가 보낸 본문의 미디어 타입(`Content-Type`) |
| `produces` | 핸들러가 생성할 수 있는 미디어 타입과 클라이언트가 허용한 `Accept` |
| `params`·`headers` | 요청 파라미터나 헤더의 존재 여부 또는 값 |

## 클래스와 메서드 수준의 매핑 결합

`POST /api/pets`가 경로 목록에 있는데도 `415`나 `406`을 돌려준다면 요청 본문과 원하는 응답의 미디어 타입을 각각 확인한다. 다음은 Spring MVC에서 클래스 기본값을 `text/plain`으로 두고 등록 메서드만 JSON을 받도록 한 예다.

```java
@RestController
@RequestMapping(path = "/api", consumes = "text/plain", produces = "application/json")
class PetController {
    @PostMapping(path = "/pets", consumes = "application/json")
    Pet addPet(@RequestBody Pet pet) {
        return pet;
    }
}
```

클래스의 `/api`와 메서드의 `/pets`는 합쳐진다. 반면 메서드에 선언한 `consumes`는 클래스의 값을 대체하므로 `text/plain`은 받지 않는다. `produces`도 같은 규칙을 따르며 예제의 메서드는 이를 생략해 클래스의 `application/json`을 물려받는다.

### 같은 경로의 415와 406 구분하기

다른 매핑이 없고 기본 콘텐츠 협상, 예외 처리와 JSON 메시지 변환기를 쓰며 본문은 유효하다고 하자. 같은 `POST /api/pets`를 아래와 같이 구분할 수 있다.

| 요청 `Content-Type` <!-- row-header --> | 응답으로 허용한 `Accept` <!-- row-header --> | 결과 |
| --- | --- | --- |
| `application/json` | `application/json` | `addPet`이 선택되고 JSON으로 응답 |
| `text/plain` | `application/json` | `415 Unsupported Media Type` |
| `application/json` | `application/xml` | `406 Not Acceptable` |

요청을 JSON으로만 받거나 응답 포맷을 제한하는 API라면 그 조건을 매핑에 명시한다. 클라이언트는 415일 때 보낸 본문과 `Content-Type`을, 406일 때 받을 수 있다고 선언한 `Accept`를 대조할 수 있다.

## params와 headers로 같은 경로 나누기

경로·HTTP 메서드·미디어 타입이 모두 같은 핸들러를 더 나눠야 하면 `params`로 요청 파라미터, `headers`로 헤더의 존재나 값을 조건에 넣을 수 있다. 예를 들어 `params = "mode=preview"`가 붙은 메서드는 이 파라미터가 없는 요청을 처리할 후보에서 빠진다.

예를 들어 미리보기와 기본 동작을 명시적으로 분리하려면 한 매핑에 `params = "mode=preview"`를, 다른 매핑에 `params = "!mode"`를 둘 수 있다. `mode=other`는 두 조건 중 어느 쪽에도 맞지 않는다. 헤더 값으로 선택해야 하는 계약이라면 `headers = "X-View=compact"`처럼 해당 조건을 선언한다.

## References

- [Spring MVC · 기본 예외와 HTTP 상태 코드](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/mvc/support/DefaultHandlerExceptionResolver.html)
- https://docs.spring.io/spring-framework/reference/web/webflux/controller/ann-requestmapping.html#webflux-ann-requestmapping-produces
- [Spring MVC request mapping](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html)
