---
id: 38
slug: jvm-dns-cache-ttl
title: "JVM DNS Cache TTL"
summary: "DNS 전환이 늦을 때 새 이름 조회 결과와 기존 연결의 상대 IP를 비교하고, 장애 조치 목표와 조회 비용에 맞춰 JVM 캐시 TTL을 정함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# JVM DNS Cache TTL

로드밸런서 교체, 외부 API 이전, Redis나 메시지 브로커의 장애 조치에서는 서비스 이름은 그대로여도 대상 IP가 바뀐다. JVM의 `InetAddress`가 예전 이름 조회 결과를 캐시하고 있으면 새 연결도 그 IP로 열 수 있다.

## 1. DNS 전환을 점검할 환경

클라우드 엔드포인트가 자주 교체되거나 GSLB처럼 DNS 응답으로 여러 지역에 트래픽을 배분하는 환경에서는 주소 변경이 실제 요청에 반영되기까지 걸리는 시간이 복구 목표에 들어간다. 공개된 JVM DNS 캐시 갱신 실험처럼, DNS 응답이 바뀐 시점과 같은 JVM의 조회 결과가 바뀐 시점을 따로 기록하면 그 차이를 확인할 수 있다.

### 왜 "가끔 연결이 안 된다" 같은 증상으로 보이나

인스턴스마다 마지막 조회 시각과 풀에 열린 연결의 수명이 다르다. 새 주소를 받은 인스턴스는 성공하고, 서비스가 내려간 옛 주소를 가진 인스턴스만 연결 오류를 낼 수 있다. 장애 직후 재시작하면 그 프로세스의 캐시와 풀이 함께 사라진다. 원인을 구별하려면 영향받은 인스턴스에서 먼저 두 상태를 기록한다.

## 2. 핵심 설정

성공한 주소 조회를 30초 동안 보관하는 예다. `networkaddress.cache.ttl`은 **Java 보안 속성**이므로 배포할 JDK의 `conf/security/java.security` 등 보안 속성 설정을 사용한다.

```properties
networkaddress.cache.ttl=30
```

OpenJDK 21은 이 보안 속성이 없거나 정수로 해석되지 않을 때에만 구현 전용 **시스템 속성** `-Dsun.net.inetaddr.ttl=30`도 읽는다. 유효한 보안 속성이 있으면 그 값이 우선한다. 로컬·개발·운영에서 사용하는 JVM의 구현과 실제 설정 파일을 따로 확인한다.

### 한 JVM에서 캐시 만료 전후의 주소 확인하기

운영 DNS를 바꾸지 않고도 주소가 어디에 남는지 확인할 수 있다. OpenJDK 17에서 빈 디렉터리에 추가 보안 속성 파일을 만든다. 이 디렉터리의 `hosts`는 실험에서만 쓰는 파일이다.

```sh
printf 'networkaddress.cache.ttl=2\n' > extra.security
```

```java
// DnsProbe.java
import java.net.InetAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.Security;

public class DnsProbe {
    public static void main(String[] args) throws Exception {
        String name = "sample.example.test";
        Path hosts = Path.of(System.getProperty("jdk.net.hosts.file"));
        System.out.println("TTL=" + Security.getProperty("networkaddress.cache.ttl"));
        Files.writeString(hosts, "192.0.2.10 " + name + "\n");
        System.out.println(InetAddress.getByName(name).getHostAddress());
        Files.writeString(hosts, "192.0.2.20 " + name + "\n");
        System.out.println(InetAddress.getByName(name).getHostAddress());
        Thread.sleep(3_000);
        System.out.println(InetAddress.getByName(name).getHostAddress());
    }
}
```

```sh
javac DnsProbe.java
java "-Djava.security.properties=file:$PWD/extra.security" \
     "-Djdk.net.hosts.file=$PWD/hosts" DnsProbe
```

첫 실행에서는 `TTL=2`와 함께 주소 끝자리가 `.10 → .10 → .20` 순서로 보인다. 파일은 두 번째 조회 전에 이미 바뀌었지만 첫 조회의 캐시가 2초간 유효하다. 이제 `extra.security`의 값만 `0`으로 바꾸고 같은 명령으로 새 JVM을 시작한다. 같은 파일 변경에도 `.10 → .20 → .20`이 나온다. 두 실행의 **두 번째 조회**가 캐시의 효과를 드러낸다.

보안 속성 파일을 지정할 때 등호 하나는 기본 파일에 설정을 덧붙인다. 이 실험은 OpenJDK의 파일 기반 이름 조회를 사용한다. 실제 DNS 리졸버와 이미 열린 소켓은 아래 표처럼 별도로 관찰한다.

### 성공·실패·만료된 주소의 보관 시간

| JDK 25 보안 속성 <!-- row-header --> | 보관하는 결과 | 전환 때 확인할 동작 |
| --- | --- | --- |
| `networkaddress.cache.ttl` | 성공한 이름 조회 | 유효 시간 안의 재조회는 캐시에서 답할 수 있음 |
| `networkaddress.cache.negative.ttl` | 이름 조회의 실패 | 방금 복구된 이름도 실패 캐시가 유효하면 바로 재조회하지 않을 수 있음 |
| `networkaddress.cache.stale.ttl` | 만료된 과거 성공 응답 | 양의 유한한 성공 TTL로 캐시한 주소는 갱신에 실패해도 stale 보관 기간 안에서 재사용할 수 있음 |

OpenJDK 25에서는 성공 TTL과 stale TTL이 모두 양수면 성공 TTL이 지난 뒤의 조회가 갱신을 시도한다. 갱신에 실패해도 마지막 성공 응답은 성공 TTL이 끝난 뒤 stale TTL만큼 더 사용할 수 있다. 성공 TTL을 `0`으로 두면 성공한 주소를 캐시하지 않으므로 갱신 실패 때 꺼낼 주소가 없다.

위 hosts 파일 실험을 OpenJDK 25에서 다음처럼 바꿔 실행했다. 처음에는 같은 이름이 `192.0.2.10`으로 조회된다. 그다음에는 주소를 바꾸는 대신 파일에 `127.0.0.1 localhost` 한 줄만 남기고, 중간 조회 없이 31초 뒤에 같은 이름을 다시 조회한다. 추가 보안 속성 파일에서 stale TTL은 60초, negative TTL은 0초로 고정하고 성공 TTL만 바꿔 JVM을 각각 새로 시작했다.

| 성공 TTL <!-- row-header --> | 31초 뒤 조회 결과 | 이유 |
| ---: | --- | --- |
| 30초 | 이전 주소 `192.0.2.10` | 갱신 조회는 실패했지만 첫 성공 응답을 재사용할 수 있다. |
| 0초 | `UnknownHostException` | 첫 조회가 성공해도 그 주소를 캐시하지 않는다. |

stale TTL이 성공 TTL보다 짧아도 적용된다. 성공 TTL을 4초, stale TTL을 3초로 두고 새 JVM에서 각각 확인하니 5초 뒤 조회는 이전 주소를 반환했고 8초 뒤 조회는 실패했다. 첫 조회부터 실패했다면 재사용할 성공 응답이 없다. 그 실패를 얼마나 오래 기억할지는 negative TTL이 정한다.

## 3. 새 DNS 조회와 기존 연결을 나눠 추적하기

`api.example.test`의 대상이 `192.0.2.10`에서 `192.0.2.20`으로 바뀌고, HTTP 풀에는 이전 서버로 열린 소켓이 하나 있다고 하자. 다음은 최초 조회부터 센 **예시 시간**이다.

| 시점과 동작 <!-- row-header --> | 예상되는 관찰 | 이유 |
| --- | --- | --- |
| 0초, 이름을 조회하고 연결 생성 | 조회 IP와 원격 IP 모두 `.10` | 그 주소로 연결을 열었음 |
| 10초, DNS는 `.20`으로 전환되고 같은 JVM이 재조회 | 이름 조회가 여전히 `.10`일 수 있음 | 최초 성공 응답의 TTL 30초 안에 있음 |
| 31초, JVM이 다시 조회하고 하위 리졸버가 `.20`으로 응답 | 새 조회는 `.20`, 기존 소켓을 재사용한 요청의 원격 IP는 `.10` | 열린 소켓의 상대는 DNS 갱신으로 바뀌지 않음 |

### 함께 봐야 할 것

영향받은 **같은 인스턴스**에서 `InetAddress.getAllByName(host)` 결과와 실제 요청 연결의 원격 IP를 비교한다. 새 조회가 `.20`인데 요청이 여전히 `.10`으로 가면 풀의 연결 수명과 교체 시점을 확인한다. 새 조회부터 `.10`이면 JVM의 캐시와 갱신 실패, OS 및 상위 DNS의 실제 응답과 남은 TTL을 차례로 본다. 클라이언트가 별도 리졸버를 쓰면 그 경로의 응답도 대조한다.

## 4. 너무 짧게 잡는 것도 답은 아니다

TTL을 줄이면 JVM이 하위 리졸버를 더 자주 찾고, DNS가 느리거나 실패할 때 그 영향도 더 자주 받는다. 장애 조치 때 이전 IP로 **새 연결**을 시도해도 되는 시간, 갱신 실패 중 이전 IP를 쓸지, 늘어나는 조회 비용을 함께 따져 정한다. **이미 열린 연결**까지 교체해야 하는 시한은 풀의 재사용·교체 정책으로 맞춘다.

## References

- [JDK · 추가 보안 속성 파일 적용](https://docs.oracle.com/en/java/javase/25/security/security-properties-file.html)
- [OpenJDK 17 · 파일 기반 이름 조회 구현](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/net/InetAddress.java)
- [JDK 25 InetAddress · 성공·실패·만료된 주소의 캐시](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/net/InetAddress.html)
- [OpenJDK 25 · 성공 TTL에 따라 stale 설정을 읽는 조건](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/sun/net/InetAddressCachePolicy.java#L89-L106)
- [OpenJDK 25 · 성공 응답의 갱신 시각과 최종 만료 시각 계산](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/net/InetAddress.java#L1072-L1093)
- [JVM의 DNS Cache 설정에 따른 갱신시간 테스트](https://medium.com/naverfinancial/jvm%EC%9D%98-dns-cache-%EC%84%A4%EC%A0%95%EC%97%90-%EB%94%B0%EB%A5%B8-%EA%B0%B1%EC%8B%A0%EC%8B%9C%EA%B0%84-%ED%85%8C%EC%8A%A4%ED%8A%B8-c66d7b871302)
- [DNS Cache TTL 설정](https://hongchangsub.com/dns-cache-ttl/)
- [JDK networking properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/doc-files/net-properties.html)
- [OpenJDK 21 InetAddressCachePolicy](https://raw.githubusercontent.com/openjdk/jdk/jdk-21-ga/src/java.base/share/classes/sun/net/InetAddressCachePolicy.java)
