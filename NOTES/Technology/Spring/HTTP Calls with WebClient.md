---
id: 98
slug: http-calls-with-spring-webclient
title: "HTTP Calls with WebClient"
summary: "상품 조회 예시에서 404와 계약이 허용한 204만 빈 결과로 받고, 본문 없는 200은 계약 오류로 처리하며 동시 호출 수·대기 시간·재시도를 제한함"
tags:
  - spring
  - webclient
  - reactor
  - http
  - retry
created: 2026-12-07
updated: 2026-12-08
---

# HTTP Calls with WebClient

상품 조회의 404를 ‘상품 없음’으로 바꿀 때, 본문이 비어 있는 성공 응답까지 같은 결과로 받아들이면 서버의 계약 위반을 놓친다. `WebClient`에서 이 두 응답을 분리하면 무엇을 호출자에게 돌려주고 어떤 실패를 재시도할지도 분명해진다.

## 404와 빈 성공 응답을 구분하기

상품 조회 API가 “200이면 JSON 한 건, 찾을 수 없으면 404”를 약속했다고 하자. 성공 응답의 `Content-Type`은 `application/json`이고 `Item`에 맞는 JSON 디코더가 등록돼 있다. 리다이렉트를 따라가지 않는 클라이언트에서 `retrieve()`의 기본 오류 처리는 4xx·5xx에 적용된다. 302에 우연히 상품 모양의 JSON이 들어 있어도 성공으로 읽지 않도록 상태를 먼저 검사한다. 본문 없는 200과 204는 빈 성공이라는 계약 오류로 구분한다.

```java
Mono<Item> findItem(WebClient client, String id) {
    return client.get()
        .uri("/items/{id}", id)
        .retrieve()
        .onStatus(status -> status.value() != 200 && status.value() != 204,
            ClientResponse::createException)
        .bodyToMono(Item.class)
        .switchIfEmpty(Mono.error(new IllegalStateException("item body required")))
        .onErrorResume(WebClientResponseException.NotFound.class,
            error -> Mono.empty());
}
```

| 응답 <!-- row-header --> | 호출자가 받는 신호 |
| --- | --- |
| 200과 유효한 JSON 한 건 | `Item` 한 건 |
| 204 또는 본문 없는 200 | `IllegalStateException` |
| 404 | 값 없이 정상 완료 |
| 302와 유효한 상품 JSON, 리다이렉트 추적 꺼짐 | HTTP 상태 오류. 상품 본문을 성공값으로 읽지 않음 |
| 500 | `WebClientResponseException` 계열 오류 |

`switchIfEmpty`를 404 복구 뒤에 두면 방금 복구한 ‘항목 없음’까지 계약 오류로 바뀐다. 서버가 **204와 404를 모두 ‘없음’**으로 약속하되 200에는 여전히 상품 한 건이 필요하다면, 본문을 읽기 전에 상태부터 구분한다.

```java
Mono<Item> findItemAllowingNoContent(WebClient client, String id) {
    return client.get().uri("/items/{id}", id).exchangeToMono(response -> {
        int status = response.statusCode().value();
        if (status == 204 || status == 404) return Mono.empty();
        if (status == 200) {
            return response.bodyToMono(Item.class)
                .switchIfEmpty(Mono.error(new IllegalStateException("item body required")));
        }
        return response.createError();
    });
}
```

두 계약 모두 빈 200은 오류이고 유효한 200은 상품을 돌려준다. 표에 나온 응답 중에서 처리가 달라지는 경우는 204다. 두 번째 계약에서는 404와 같은 빈 결과를 돌려주며, 500은 계속 HTTP 오류로 전달한다.

## Mono·Flux를 구독할 때 실행되는 HTTP 요청

`Item`은 응답 JSON에 대응하는 DTO다. 값 하나 또는 빈 결과는 `Mono`, 연속된 값은 `Flux`로 표현한다. WebClient가 만든 파이프라인은 구독할 때 요청을 실행한다. WebFlux 핸들러에서는 파이프라인을 반환해 프레임워크가 구독하게 한다. 같은 파이프라인을 따로 두 번 구독하면 조회도 두 번 실행될 수 있다.

Reactor가 비블로킹 전용으로 표시한 스레드에서 값을 기다리는 `block()`은 `IllegalStateException`을 일으킨다. 일반 스레드에서는 응답이 올 때까지 호출 스레드를 점유한다. 이벤트 루프의 다른 작업까지 지연시키지 않도록 WebFlux 처리 경로에서는 연산을 연결해 반환하고, 호출 흐름 전체가 동기라면 `RestClient`를 선택할 수 있다.

## 풀 대기와 재시도

상품 40개를 한꺼번에 조회하는 동안 상대가 느려진다면 아직 연결을 얻지 못한 조회와 이미 보낸 조회가 함께 대기할 수 있다. 실패한 조회를 재구독하면 연결을 빌리는 단계부터 다시 거치므로, 동시 요청 수와 한 작업에 허용할 시도 횟수를 함께 정한다.

### 연결을 빌리는 시간과 요청 동시성

Reactor Netty 커넥터에서는 풀에서 연결을 빌리는 대기, TCP 연결 수립, 응답 읽기 제한을 따로 설정할 수 있다. 이 구간의 타임아웃 하나가 전체 호출의 마감 시간을 보장하지는 않는다. 여러 항목을 병렬 조회한다면 `flatMap(id -> findItem(itemClient, id), 8)`처럼 구독 동시성을 제한하고 풀 크기와 상대 서버의 한도도 함께 확인한다.

풀을 공유하는 두 빈을 등록하는 예다. `items.base-url`은 상품 서비스 주소다. 숫자는 HTTP/1.1에서 대기 구간을 구분하기 위한 예시다.

```java
@Bean(destroyMethod = "dispose")
ConnectionProvider itemPool() {
    return ConnectionProvider.builder("items").maxConnections(8)
        .pendingAcquireTimeout(Duration.ofMillis(150)).build();
}

@Bean
WebClient itemClient(ConnectionProvider itemPool, @Value("${items.base-url}") String baseUrl) {
    HttpClient http = HttpClient.create(itemPool)
        .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 500)
        .responseTimeout(Duration.ofSeconds(1));
    return WebClient.builder().baseUrl(baseUrl)
        .clientConnector(new ReactorClientHttpConnector(http)).build();
}
```

같은 서버로 보낸 여덟 요청이 연결을 전부 점유하면 아홉 번째 요청은 풀에서 기다린다. 150ms 동안 연결이 반환되지 않으면 아홉 번째 요청은 서버에 도달하기 전에 실패한다. 500ms는 새 TCP 연결의 수립 한도이고, 1초는 요청을 보낸 뒤 응답을 읽을 때 네트워크 읽기 사이에 허용할 최대 간격이다. 응답이 조금씩 계속 오면 전체 호출은 1초를 넘을 수 있다.

풀 연결을 기다리는 동안에는 상대 서버가 아직 그 요청을 받지 않았다. 연결을 확보한 뒤 응답이 멎었다면 응답 읽기 제한을 확인한다. `flatMap`의 동시성은 해당 스트림의 동시 구독 수다. 동시에 들어온 여러 웹 요청이 같은 풀을 공유한다면 스트림 하나의 숫자만으로 전체 동시 호출 수가 정해지지는 않는다.

### 재구독할 오류와 쓰기 요청의 중복

재시도는 파이프라인을 다시 구독해 HTTP 요청을 다시 보낸다. 일시 장애에 한해 횟수와 백오프를 제한한다. POST 처리 후 응답만 유실된 경우도 있으므로 서버가 동일 작업 키로 중복을 막는 계약이 있을 때만 그런 쓰기를 재시도한다. 대체 캐시값을 반환한다면 데이터가 오래됐을 수 있음을 호출자가 구분할 수 있게 한다.

위의 `findItem`에 구독자가 적용할 정책을 붙일 수 있다.

```java
Mono<Item> result = findItem(itemClient, "42").retryWhen(
    Retry.backoff(1, Duration.ofMillis(50))
        .filter(WebClientResponseException.ServiceUnavailable.class::isInstance)
        .onRetryExhaustedThrow((spec, signal) -> signal.failure()));
```

같은 GET에 서버가 503, 이어서 JSON을 담은 200을 반환하면 두 번째 시도에서 상품 한 건을 받는다. 첫 응답이 404이면 요청 한 번으로 빈 완료이고, 500이면 재시도 없이 오류가 전달된다. 두 번 모두 503이면 마지막 503 오류를 전달한다. 전체 마감 시간이 있다면 각 시도의 대기와 시도 사이의 백오프를 포함해 제한한다.

첫 구독부터 상품을 받기까지 2초만 허용한다면 위 `result`에 `result.timeout(Duration.ofSeconds(2))`를 적용해 구독한다. 이 위치에서는 첫 시도와 백오프, 다음 시도가 같은 시간을 나눠 쓴다. `timeout`을 `retryWhen` 앞에 두면 매번 재구독할 때 새로운 제한 시간이 시작된다. 어느 오류를 재시도할지는 여전히 필터가 정한다.

### Circuit Breaker가 호출을 다시 허용할 때

상대 서비스의 실패가 이어지면 circuit breaker로 새 요청을 잠시 차단할 수 있다. Resilience4j의 `OPEN` 상태에서는 보통 호출이 거절된다. 설정한 대기 시간이 지난 뒤 `HALF_OPEN`으로 전환하면 제한된 호출로 회복 여부를 판단한다. 기본 구성에서는 대기 시간이 지난 후 들어오는 호출이 이 전환을 촉발한다. 차단기가 닫혀 정상 호출을 허용하는 동안의 동시성은 연결 풀 등에서, 개별 호출의 대기는 타임아웃에서 별도로 제한한다.

## 요청 본문과 큰 응답

JSON POST는 `bodyValue(dto)`, multipart 요청은 `MultipartBodyBuilder`로 파트를 조립한다. 인증 헤더는 대상 서비스 전용 클라이언트나 필터에서 설정한다. 호출 대상과 본문 표현을 구분해 두면 파일 업로드에 필요한 파트가 일반 JSON 요청으로 전달되는 실수를 피할 수 있다.

큰 응답을 하나의 byte 배열이나 목록으로 모으면 메모리 사용량이 커진다. 서버가 스트리밍 형식을 제공하면 `bodyToFlux(Item.class)`로 해석한 항목을 도착하는 대로 소비한다. 마지막에 `collectList()`를 붙이면 결국 전체 목록이 쌓이므로 응답 전체가 필요할 때는 허용할 크기도 정한다.

## References

- [Spring WebFlux · exchangeToMono에서 상태별 본문 처리](https://docs.spring.io/spring-framework/reference/web/webflux-webclient/client-exchange.html)

- [Reactor Core · 비블로킹 스레드에서의 block 제한](https://projectreactor.io/docs/core/release/reference/coreFeatures/schedulers.html)
- [Spring Framework · WebClient](https://docs.spring.io/spring-framework/reference/web/webflux-webclient.html)
- [Spring Framework · retrieve와 응답 오류](https://docs.spring.io/spring-framework/reference/web/webflux-webclient/client-retrieve.html)
- [Spring Framework · 요청 본문과 multipart](https://docs.spring.io/spring-framework/reference/web/webflux-webclient/client-body.html)
- [Reactor Netty · HTTP 풀과 타임아웃](https://projectreactor.io/docs/netty/release/reference/http-client.html)
- [Resilience4j · CircuitBreaker 상태 전이](https://resilience4j.readme.io/docs/circuitbreaker)
