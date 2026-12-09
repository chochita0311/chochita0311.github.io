---
id: 85
slug: openapi-and-swagger-ui-with-springdoc
title: "OpenAPI and Swagger UI with springdoc"
summary: "MVC·WebFlux에 맞는 UI 스타터로 OpenAPI 문서와 Swagger UI를 제공하고 접근 범위를 제한함"
tags:
  - technology
  - spring
  - java
  - openapi
  - swagger
created: 2026-04-20
updated: 2026-12-07
---

# OpenAPI and Swagger UI with springdoc

Swagger UI를 닫아도 OpenAPI JSON이 배포 환경에서 계속 열려 있을 수 있다. 사용하는 웹 스택에 맞는 스타터를 고른 뒤에는 UI와 명세 주소 각각에 의도한 접근 정책이 적용되는지 확인한다.

## 1. OpenAPI 문서와 Swagger UI를 사용하는 곳

Swagger UI만 끈 배포에서도 접근 권한이 있는 프로그램은 기본 경로 `/v3/api-docs`로 API 계약을 읽을 수 있다. springdoc이 컨트롤러에서 만드는 OpenAPI 문서는 기계가 읽는 명세이고 Swagger UI는 그 명세를 탐색하는 화면이다. MVC UI 스타터 3.2.1의 기본 자동 구성에서는 반대쪽 동작이 다르다. `springdoc.api-docs.enabled=false`로 명세 생성을 끄면 UI 구성이 필요로 하는 `SpringDocConfiguration` 빈도 등록되지 않는다. 기본 UI는 이 구성에 의존한다.

프론트엔드나 외부 API 소비자가 응답 필드 이름과 타입을 확인하거나 새로 투입된 개발자가 내부 API를 탐색할 때 같은 명세를 공유할 수 있다. 컨트롤러와 모델이 바뀌면 생성된 명세도 함께 확인한다. 예를 들어 필드가 목록으로 문서화됐는지는 JSON에서 확인하고, 실제 권한과 입력으로 그 목록이 반환되는지는 API 테스트에서 확인한다.

## 2. 웹 스택에 맞는 스타터 선택

Spring MVC에서 문서와 화면을 함께 제공하는 Maven 예다. Boot 4.2.x에서 공식 호환표에 명시한 springdoc 버전은 3.2.1이다. Boot 4.0.x는 3.0.x, Boot 3.5.x는 2.8.x부터 2.10.x까지가 호환표에 올라 있다.

```xml
<dependency>
  <groupId>org.springdoc</groupId>
  <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
  <version>3.2.1</version>
</dependency>
```

WebFlux 애플리케이션은 같은 계열의 `springdoc-openapi-starter-webflux-ui`를 고른다.

### Springfox에서 이전할 때

배포 중인 Boot 버전과 MVC·WebFlux 여부에 맞는 springdoc 스타터를 고른 뒤 기존 Swagger 2 설명이 어떻게 옮겨졌는지 확인한다. 예를 들어 `@ApiOperation`의 `value`와 `notes`는 OpenAPI 3의 `@Operation`에서 각각 `summary`와 `description`에 대응한다. 여러 `Docket`으로 경로를 그룹화했다면 대응하는 `GroupedOpenApi` 설정을 확인하고, 이전과 같은 컨트롤러·응답 모델이 생성된 문서에 들어오는지 비교한다.

## 3. 문서와 UI의 기본 경로

| 대상 <!-- row-header --> | 기본 경로 | 경로 변경 속성 | 비활성화 속성 |
| --- | --- | --- | --- |
| OpenAPI JSON | `/v3/api-docs` | `springdoc.api-docs.path` | `springdoc.api-docs.enabled=false` |
| Swagger UI 진입점 | `/swagger-ui.html` | `springdoc.swagger-ui.path` | `springdoc.swagger-ui.enabled=false` |

YAML 표현을 사용하면 기본 경로는 `/v3/api-docs.yaml`이다. `GroupedOpenApi`를 등록한 경우 그룹별 명세도 생긴다. 로그인 후 UI 진입점이 열려도 화면이 비어 있다면 기본 설정 문서 `/v3/api-docs/swagger-config`, 여기서 가리키는 명세, `/swagger-ui/**` 아래 정적 리소스의 응답을 각각 확인한다.

컨텍스트 경로가 `/service`인 배포에서는 `/service/v3/api-docs`를 요청한다. 두 경로 중 하나를 바꾼 배포라면 컨텍스트 경로와 표의 경로 속성을 함께 적용해 실제 URL을 확인한다.

## 4. UI를 끈 배포에서 JSON도 닫혔는지 확인하기

UI만 껐다면 JSON 속성의 기본값은 `true`여서 접근 정책이 허용하는 호출자는 계속 명세를 받는다. 해당 프로필에서 둘 다 비활성화하려면 두 속성을 함께 지정한다.

```properties
springdoc.swagger-ui.enabled=false
springdoc.api-docs.enabled=false
```

운영 문서를 내부망으로 제한하거나 인증된 사용자에게만 제공할 때는 JSON과 UI가 사용하는 경로 모두에 해당 정책을 적용한다. 배포 설정에서 활성화한 JSON·YAML·그룹별 명세와 UI 설정·정적 리소스를 확인 대상에 포함한다. 내부망 경계라면 외부에서 해당 문서와 UI를 열 수 없는지 확인한다. 인증으로 제한한 배포에서는 익명 요청이 인증 화면 또는 401·403을 받고, 허용된 계정이 명세와 이를 불러온 UI를 받는지 각각 확인한다. 화면 표시만으로 API 동작을 검증하거나 JSON의 공개 여부를 알 수는 없다.

## References

- [springdoc 3.2.1 · MVC UI 자동 구성의 조건](https://github.com/springdoc/springdoc-openapi/blob/v3.2.1/springdoc-openapi-starter-webmvc-ui/src/main/java/org/springdoc/webmvc/ui/SwaggerConfig.java#L54-L60)
- [springdoc · API 문서와 Swagger UI별 활성화 속성](https://springdoc.org/properties.html)

- https://springdoc.org/#Introduction
- [springdoc v2 · Spring Boot 3.x 호환표](https://springdoc.org/v2/)
- [Spring Boot와 springdoc 버전 호환표](https://springdoc.org/faq.html)
- [springdoc · Springfox 그룹과 어노테이션 이전](https://springdoc.org/migrating-from-springfox.html)
