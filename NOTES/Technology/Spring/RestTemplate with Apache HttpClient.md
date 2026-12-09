---
id: 81
slug: spring-rest-template-with-apache-http-client
title: "RestTemplate with Apache HttpClient"
summary: "연결 풀을 재사용하고, 풀에서 연결을 빌리는 시간·TCP 연결 시간·응답 읽기 시간을 각각 제한함"
tags:
  - technology
  - spring
  - java
created: 2026-04-20
updated: 2026-12-07
---

# RestTemplate with Apache HttpClient

HTTP 호출이 늦어진 구간은 연결 풀 대기, 새 연결 수립, 응답 읽기 중 어디든 될 수 있다. `RestTemplate`에 연결 풀을 공유하는 요청 팩토리를 주입하고 각 구간의 제한 시간을 구분하면, 한 설정을 바꿨는데도 대기가 계속되는 이유를 찾을 수 있다.

## 1. 요청 팩토리와 Apache HttpClient 연결 풀

`RestTemplate`은 동기 호출을 `ClientHttpRequestFactory`에 맡긴다. Apache 기반 팩토리를 사용하면 `PoolingHttpClientConnectionManager`가 같은 라우트로 갈 때 재사용 가능한 연결을 빌려준다. 연결이 유지되는 동안에는 요청마다 TCP 연결을 새로 맺는 비용을 줄일 수 있다.

### 라우트별 상한과 전체 연결 수

예를 들어 HttpClient 4.5의 `PoolingHttpClientConnectionManager` 기본 상한은 라우트당 2개, 전체 20개다. 같은 라우트의 연결 두 개를 이미 사용 중이면 전체 풀에 자리가 있어도 그 라우트의 세 번째 호출은 기다린다. 다른 버전에서는 실제 배포 설정을 확인한다. 외부 API의 동시 처리량, 애플리케이션의 동시 호출 수, 임차 중인 수와 대기 중인 수를 같이 보고 두 상한을 정한다. 느린 상대 서버에 더 많은 호출을 보내면 상대의 대기까지 길어져 장애에서 회복하기 어려워질 수 있다.

## 2. 타임아웃 세 가지와 실패 구간

외부 서버로 GET을 보냈는데 한참 뒤에 실패한다. 라우트의 연결이 전부 사용 중이면 요청은 아직 서버로 나가지 않았을 수 있다. TCP 연결을 시도하다 실패한 경우, 연결한 뒤 상대의 응답이 멎은 경우와 기다리는 자원이 다르다.

| 요청이 멈춘 구간 <!-- row-header --> | 먼저 볼 신호 | Apache HttpClient 5.3 설정 |
| --- | --- | --- |
| 풀에서 연결을 빌리기 전 | 해당 라우트의 임차 중·대기 중 연결 수 | `RequestConfig.Builder#setConnectionRequestTimeout` |
| 새 연결을 수립할 때 | 풀에서 자리는 확보했지만 소켓 연결을 맺지 못함 | `ConnectionConfig.Builder#setConnectTimeout` |
| 연결 후 응답 데이터를 기다릴 때 | 요청을 보냈지만 응답 읽기가 지연됨 | `RequestConfig.Builder#setResponseTimeout`, 기본 소켓 제한은 `ConnectionConfig.Builder#setSocketTimeout` |

풀 대기가 원인이라면 TCP 연결 제한만 줄여도 효과가 없다. 연결을 맺은 뒤 상대의 응답이 늦다면 응답 읽기 제한을 살핀다. 이 제한이 스트리밍 응답 전체의 마감 시간을 보장하지는 않는다.

## 3. HttpClient 버전에 맞는 설정 위치

패키지를 바꿀 때는 설정값을 어느 객체가 사용하는지부터 맞춰 본다. 4.5에서 한 `RequestConfig`에 두던 연결 수립 제한은 5.3 예제에서 관리자가 사용할 `ConnectionConfig`로 이동한다.

### Spring 6과 HttpClient 5.3의 ConnectionConfig·RequestConfig

Spring Framework 6의 `HttpComponentsClientHttpRequestFactory`에는 HttpComponents 5.1 이상이 필요하다. 다음은 HttpClient 5.3 동기 클라이언트의 예다. 숫자는 세 구간을 구분하기 위한 시험값이다.

```java
@Bean
HttpComponentsClientHttpRequestFactory remoteRequestFactory() {
    var connections = ConnectionConfig.custom()
        .setConnectTimeout(Timeout.ofSeconds(2))
        .setSocketTimeout(Timeout.ofSeconds(5))
        .build();
    var manager = PoolingHttpClientConnectionManagerBuilder.create()
        .setDefaultConnectionConfig(connections)
        .build();
    var requests = RequestConfig.custom()
        .setConnectionRequestTimeout(Timeout.ofSeconds(1))
        .setResponseTimeout(Timeout.ofSeconds(1))
        .build();
    var client = HttpClients.custom()
        .setConnectionManager(manager)
        .setDefaultRequestConfig(requests)
        .build();
    return new HttpComponentsClientHttpRequestFactory(client);
}
```

`manager`에 넘긴 `ConnectionConfig`가 새 연결의 수립·기본 소켓 제한을 정한다. HttpClient 5.3.1 동기 실행 경로에서는 요청에 지정한 응답 제한이 그 요청을 실행할 때 소켓의 기존 읽기 제한을 대체한다. 연결은 즉시 성립하고 서버가 첫 바이트를 2초 뒤에 보낸다고 하자. 위 구성은 요청의 1초 제한에 걸린다. 반대로 기본 소켓 제한을 1초, 요청의 응답 제한을 5초로 바꾸면 첫 바이트를 받을 수 있다. 풀 임차 제한은 그보다 앞서 연결을 빌리는 단계에만 쓰인다.

### Spring 5.3과 HttpClient 4.5의 SocketConfig·RequestConfig

이 조합에서는 `RequestConfig`에 풀 임차·연결·소켓 읽기 제한을 둔다. 관리자 소켓의 기본값은 직접 사용하는 `PoolingHttpClientConnectionManager`의 `SocketConfig`에서 정한다. `HttpClientBuilder#setDefaultSocketConfig` 같은 빌더 기본값은 `setConnectionManager`로 직접 넘긴 관리자의 설정에 의해 대체될 수 있다. 소켓 기본값을 바꾸려면 실제로 쓰는 관리자에 적용한다.

### 공유 연결 관리자의 정리 책임

HttpClient 4.5에서 여러 클라이언트가 `setConnectionManagerShared(true)`로 풀을 공유하면 개별 클라이언트의 `evictExpiredConnections()`와 `evictIdleConnections(...)`는 적용되지 않는다. 클라이언트 하나를 닫아도 풀은 남는다. 공유 관리자 소유자가 만료·유휴 연결을 정리하고 마지막 사용자까지 끝나면 관리자를 닫는다.

## 4. Spring 빈으로 등록하고 재사용하기

앞에서 만든 팩토리 빈을 주입하면 매 호출이 같은 풀을 사용한다. 전용 팩토리도 빈으로 등록했으므로 컨텍스트가 닫힐 때 Spring이 그 `destroy()`를 호출해 클라이언트와 전용 풀을 정리한다.

```java
@Bean
RestTemplate remoteRestTemplate(HttpComponentsClientHttpRequestFactory remoteRequestFactory) {
    return new RestTemplate(remoteRequestFactory);
}
```

Boot의 `RestTemplateBuilder`에 같은 팩토리를 지정할 수도 있다. 인터셉터·메시지 변환기·기본 헤더를 시작 시 한 번 구성하면 같은 대상의 호출이 설정과 풀을 공유한다. 별도 소유자가 있는 공유 풀은 앞 절의 수명 규칙을 따른다.

### getForObject·postForEntity·exchange·execute 선택

| 호출부에 필요한 정보 <!-- row-header --> | 메서드 |
| --- | --- |
| GET 응답 본문 또는 단순 POST의 응답 엔티티 | `getForObject`는 본문, `postForEntity`는 상태·헤더를 포함한 `ResponseEntity`를 받는다. |
| 요청 헤더·HTTP 메서드 지정, 상태·헤더·제네릭 응답 타입 처리 | `exchange`로 요청 엔티티를 넘기고, 목록 등은 `ParameterizedTypeReference`로 타입 인자를 보존한다. |
| 요청 작성이나 응답 읽기를 직접 처리 | `execute`의 요청 콜백과 응답 추출기를 사용한다. |

기본 `DefaultResponseErrorHandler`에서는 4xx·5xx에 예외가 발생한다. 예를 들어 `exchange`로 보낸 요청이 404를 받으면 정상 `ResponseEntity`로 분기하기 전에 `HttpClientErrorException`이 전달된다. 오류 상태도 호출부에서 다뤄야 하면 해당 예외에서 상태·본문을 읽거나 오류 처리 정책을 명시한다.

## 5. 기존 구성을 RestClient로 옮길 때

Spring Framework 7.0의 참조 문서는 새 동기 호출에 `RestClient`를 권장하며, 7.1의 `RestTemplate` API는 `@Deprecated(forRemoval = true)`다. 기존 구성에서 `RestClient.create(restTemplate)`로 옮기면 요청 팩토리와 인터셉터 등을 재사용할 수 있다. 호출 API가 바뀌어도 위 세 구간은 실제 HTTP 구현의 설정을 따른다.

## References

- [Apache HttpClient 5.3.1 · 응답 제한을 소켓에 적용하는 시점](https://github.com/apache/httpcomponents-client/blob/rel/v5.3.1/httpclient5/src/main/java/org/apache/hc/client5/http/impl/classic/InternalExecRuntime.java#L191-L203)
- [Spring 6.1 · 요청 팩토리의 종료 처리](https://docs.spring.io/spring-framework/docs/6.1.x/javadoc-api/org/springframework/http/client/HttpComponentsClientHttpRequestFactory.html#destroy())
- [Apache HttpClient 5와 RestTemplate 설정](https://howtodoinjava.com/spring-boot/resttemplate/resttemplate-httpclient-java-config/)
- [[Spring] RestTemplate 싱글톤 등록 및 Connection Pool 설정](https://minnseong.tistory.com/9)
- [Baeldung: RestTemplate](https://www.baeldung.com/rest-template)
- [Baeldung: Apache HttpClient Connection Management](https://www.baeldung.com/httpclient-connection-management)
- [Baeldung: Apache HttpClient Timeout](https://www.baeldung.com/httpclient-timeout)
- [Spring Framework Reference: REST Clients](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html#_initialization)
- [Spring Boot 2.x Reference: RestTemplate](https://docs.spring.io/spring-boot/docs/2.0.x/reference/html/boot-features-resttemplate.html)
- [Connection Timeout In Java HTTPClient, RestTemplate and URLConnection](https://www.code4copy.com/java/connection-timeout/)
- [RestTemplate으로 HTTP 요청 보내기](https://blog.naver.com/hj_kim97/222295259904)
- [Apache HttpClient Connection Management](https://gunju-ko.github.io/http/httpclient/2019/01/23/Apache-HttpClient.html)
- [Stack Overflow: `SocketConfig.getSoTimeout()` vs `RequestConfig.getSocketTimeout()`](https://stackoverflow.com/questions/22716086/apache-httpclient-4-3-socketconfig-getsotimeout-vs-requestconfig-getsockettime)
- [Stack Overflow: RequestConfig and IOReactorConfig timeout difference](https://stackoverflow.com/questions/50103715/difference-between-timeout-settings-on-requestconfig-and-ioreactorconfig)
- [Stack Overflow: socket timeout in RequestConfig and SocketConfig](https://stackoverflow.com/questions/27833836/setting-socket-timeout-in-both-requestconfig-and-socketconfig-works-differently)
- [Stack Overflow: what `setSoTimeout` does](https://stackoverflow.com/questions/12820874/what-is-the-functionality-of-setsotimeout-and-how-it-works)
- [HttpClient 4.5 · Apache HttpClient Tutorial: Connection management](https://hc.apache.org/httpcomponents-client-4.5.x/current/tutorial/html/connmgmt.html)
- [HttpClient 4.5 · HttpClientBuilder의 공유 연결 관리자와 연결 정리](https://hc.apache.org/httpcomponents-client-4.5.x/current/httpclient/apidocs/org/apache/http/impl/client/HttpClientBuilder.html)
- [Spring Framework · RestClient로 기존 호출 옮기기](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html#migrating-to-restclient)
- [Spring Framework · RestTemplate API](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/client/RestTemplate.html)
- [Baeldung: Connection Timeout vs Read Timeout for Java Sockets](https://www.baeldung.com/java-socket-connection-read-timeout)
- [HttpClientBuilder source note](https://github.com/mydevotion/httpclient/blob/master/httpclient/src/main/java/org/apache/http/impl/client/HttpClientBuilder.java)
- [HttpClient 4.x · HttpClient Javadoc index](https://javadoc.io/doc/org.apache.httpcomponents/httpclient/latest/index.html)
- [Apache HttpClient Configuration](https://cwiki.apache.org/confluence/spaces/HTTPCOMPONENTS/pages/120739768/HttpClientConfiguration)
- [HttpCore 5.4 · SocketConfig.Builder API](https://hc.apache.org/httpcomponents-core-5.4.x/current/httpcore5/apidocs/org/apache/hc/core5/http/io/SocketConfig.Builder.html)
- [HttpCore 4.4 · SocketConfig API](https://hc.apache.org/httpcomponents-core-4.4.x/current/httpcore/apidocs/org/apache/http/config/SocketConfig.html)
- [Baeldung: exchange(), postForEntity(), execute()](https://www.baeldung.com/spring-resttemplate-exchange-postforentity-execute)
- [Spring 6 request factory](https://docs.spring.io/spring-framework/docs/6.1.x/javadoc-api/org/springframework/http/client/HttpComponentsClientHttpRequestFactory.html)
- [Apache HttpClient 5.3.1 ConnectionConfig](https://hc.apache.org/components/httpcomponents-client-5.3.x/5.3.1/httpclient5/apidocs/org/apache/hc/client5/http/config/ConnectionConfig.Builder.html)
- [Apache HttpClient 5.3.1 RequestConfig](https://hc.apache.org/components/httpcomponents-client-5.3.x/5.3.1/httpclient5/apidocs/org/apache/hc/client5/http/config/RequestConfig.Builder.html)
