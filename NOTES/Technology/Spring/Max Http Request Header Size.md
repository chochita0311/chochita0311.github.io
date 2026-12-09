---
id: 73
slug: spring-boot-http-request-header-size-limits
title: "HTTP Request Header Size Limits"
summary: "큰 헤더로 요청이 거절되면 쿠키·JWT·프록시 헤더부터 점검하고, 한도를 올리기 전에 어느 구간에서 거절됐는지 확인함"
tags:
  - technology
  - spring
  - java
  - http
  - server
  - spring-boot
created: 2026-04-20
updated: 2026-12-07
---

# HTTP Request Header Size Limits

큰 쿠키를 보낸 뒤 `431`이 돌아와도 애플리케이션 서버가 요청을 받았다고 단정할 수 없다. 프록시가 요청을 전달했는지부터 확인하면 어느 구간의 헤더를 줄이거나 한도를 조정해야 하는지 좁힐 수 있다.

## 1. 400·431인데 컨트롤러 로그가 비어 있는 경우

로그인 뒤 쿠키가 커진 요청에서만 `400` 또는 `431`이 돌아오고 컨트롤러에는 기록이 없다고 하자. 게이트웨이가 요청을 거절했을 때와 내장 서버의 HTTP 파서가 거절했을 때 모두 이렇게 보일 수 있다. 게이트웨이가 상류로 **요청을 전달했는지** 기록하는 환경에서 같은 요청의 시각과 전달 기록을 대조한다. 이미 열린 연결을 재사용할 수 있으므로 새 연결 시도가 없었다는 사실만으로 요청도 가지 않았다고 판단할 수는 없다.

| 게이트웨이의 기록 <!-- row-header --> | 내장 서버의 기록 <!-- row-header --> | 확인할 크기와 한도 |
| --- | --- | --- |
| 헤더 크기 초과로 거절, 상류 전달 시도 0회 | 해당 요청이 도달하지 않음 | 게이트웨이에 들어온 요청과 게이트웨이 한도 |
| 백엔드로 전달했고 상류에서 오류 응답 | 같은 연결의 HTTP 파서에 헤더 크기 초과 오류 | 게이트웨이가 추가한 헤더를 포함한 요청과 내장 서버 한도 |

게이트웨이 앞에 로드 밸런서가 있다면 그 구간의 수신·거절·전달 기록도 같은 방식으로 맞춰 본다. 두 경우 모두 컨트롤러까지 오기 전에 끝난다. 상태 코드나 애플리케이션 로그 하나로는 거절한 구성 요소를 확정할 수 없다.

## 2. 쿠키·인증·프록시 헤더가 커지는 이유

한도에 포함되는 바이트 수는 구현에 따라 다르다. 예를 들어 Tomcat의 HTTP/1.1 요청 한도에는 요청 라인, 헤더 이름과 값, 공백과 줄바꿈도 들어간다. 쿠키, JWT를 담은 `Authorization`, 여러 프록시가 덧붙인 헤더를 정상 요청과 비교하면 무엇이 커졌는지 알 수 있다. 로그에는 헤더별 바이트 수와 전체 크기만 남겨도 원문 없이 비교할 수 있다.

브라우저가 같은 경로에 여러 쿠키를 보내는지, access token에 사용하지 않는 클레임이 들어가는지, 프록시를 한 번 더 거칠 때 이미 전달한 정보가 누적되는지 살펴본다. 고객 요청은 작아도 마지막 프록시가 정보를 덧붙인 뒤의 요청은 더 클 수 있다.

## 3. Spring Boot 버전과 거절한 구간의 한도 조정

먼저 사용하지 않는 쿠키·토큰 클레임이나 중복 프록시 헤더를 줄인다. 여전히 유효한 요청을 받아야 하고 내장 서버가 거절한 것으로 확인됐을 때 배포한 Spring Boot의 속성을 조정한다.

| 배포한 버전 <!-- row-header --> | 내장 서버 설정 예 |
| --- | --- |
| Boot 2.7 | `server.max-http-header-size=16KB` |
| Boot 3.2 | `server.max-http-request-header-size=16KB` |

Boot 속성은 해당 버전의 내장 서버에 적용된다. Tomcat·Jetty·Undertow 등 실제 배포에 사용한 서버의 계산 단위를 해당 버전 문서에서 확인한다. 예를 들어 Tomcat 10.1 HTTP/1.1 커넥터는 요청 처리에 설정한 헤더 크기만큼 메모리를 확보하므로, 상한을 올릴 때는 동시 요청 수도 함께 본다.

### 변경 뒤 같은 요청으로 재확인하기

16KB는 두 속성의 사용 예다. 같은 크기의 요청을 다시 보냈을 때 처음에는 거절했던 구간이 전달하고 다음 구간도 요청을 처리하는지 확인한다. 게이트웨이에서 이미 거절한 요청은 Boot 속성만 바꿔도 여전히 같은 지점에서 끝난다.

쿠키나 토큰 자체가 계속 커진다면 한도를 올린 뒤에도 같은 현상이 재발할 수 있다. 불필요한 값은 생성하는 쪽에서 줄이고, 정상 계약상 필요한 크기만 실제로 거절하는 구간에 반영한다.

## References

- [Tomcat HTTP Connector · maxHttpRequestHeaderSize](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html)
- https://www.baeldung.com/spring-boot-max-http-header-size
- [Boot 2.7 properties](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/application-properties.html)
- [Boot 3.2 properties](https://docs.spring.io/spring-boot/docs/3.2.10/reference/html/application-properties.html)
