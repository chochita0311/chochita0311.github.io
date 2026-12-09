---
id: 84
slug: spring-string-redis-template
title: "StringRedisTemplate"
summary: "캐시·토큰을 문자열 키와 값으로 저장하고, 복잡한 객체는 직렬화 형식을 먼저 정함"
tags:
  - technology
  - spring
  - java
  - redis
  - template
  - opsforvalue
created: 2026-04-20
updated: 2026-12-07
---

# StringRedisTemplate

서로 다른 인스턴스가 Redis에서 같은 인증 코드를 읽으려면 키 이름과 값의 바이트 표현이 맞아야 한다. `StringRedisTemplate`은 문자열 규칙을 맞춰 주고, 코드가 언제 만료되는지는 쓸 때 지정한 TTL이 정한다.

## 문자열 키와 값으로 토큰·캐시를 저장할 때

한 인스턴스가 저장한 짧은 인증용 코드를 다른 인스턴스가 30분 안에 읽어야 한다고 하자. 두 인스턴스가 같은 Redis DB와 키를 쓰고 값을 문자열로 주고받는다면 `StringRedisTemplate`으로 저장 형식을 맞출 수 있다. 아래는 토큰 대신 예시 문자열을 쓴 코드다.

```java
String key = "sample:token:user:1";
var values = stringRedisTemplate.opsForValue();
values.set(key, "demo-value", Duration.ofMinutes(30));
String cached = values.get(key);
```

`set`은 값과 만료 시간을 한 번에 지정한다. 다른 쓰기나 삭제 없이 곧바로 읽으면 `cached`는 `"demo-value"`다. 값을 받는 쪽은 일반 동기 호출에서 `get`으로 문자열을 읽을 수 있다.

### 값이 사라졌을 때 TTL 확인하기

유효 시간이 지난 뒤 같은 키를 읽으면 `null`이다. 단순한 `get`은 만료 시간을 연장하지 않는다. Redis에 남은 수명을 물으면 쓰기 시점의 만료 설정과 지금의 상태를 나눠 확인할 수 있다.

```text
TTL sample:token:user:1
```

`TTL`은 남은 시간을 초 단위 정수로 돌려준다. 만료 직전에는 `0`도 나올 수 있다. `-1`은 만료 시간이 없는 키, `-2`는 현재 존재하지 않는 키다. `-2`만으로는 만료와 명시적인 삭제를 구분할 수 없다. 쓰기 직후의 TTL과 이후 값을 함께 본다. 애플리케이션의 Redis 연결 실패도 `null`과 구분해 처리해야 한다.

## 연결 팩토리와 문자열 serializer의 역할

`RedisConnectionFactory`는 Lettuce 또는 Jedis를 통해 어느 서버와 논리 DB에 연결하는지 정한다. `StringRedisTemplate`의 기본 문자열 serializer는 Java의 키와 값을 Redis에 보낼 바이트로 바꾼다. 예를 들어 같은 DB에서도 `"flag:1"`을 Java 객체 직렬화로 저장한 키와 문자열 직렬화로 저장한 키는 바이트가 달라 서로 다른 키로 취급된다. writer와 reader가 같은 위치와 형식을 사용하는지 따로 확인한다.

### 마지막 문자열 값과 중복 없는 Set 중 고르기

마지막 값만 필요하면 `opsForValue()`가 맞고, 지금까지 확인한 값의 중복 없는 집합이 필요하면 `opsForSet()`이 맞다. 서로 다른 두 키가 비어 있는 상태에서 같은 문자열을 저장해 보자.

```java
var latest = stringRedisTemplate.opsForValue();
latest.set("sample:last-region", "east");
latest.set("sample:last-region", "west");

var regions = stringRedisTemplate.opsForSet();
regions.add("sample:regions", "east", "east", "west");
```

`latest.get("sample:last-region")`의 결과는 `"west"`다. 같은 키의 값을 덮어썼기 때문이다. `regions.members("sample:regions")`에는 `"east"`와 `"west"` 두 원소가 있다. 이미 있는 `"east"`를 한 번 더 추가해도 집합의 크기는 2다. 두 자료구조 모두 문자열 serializer를 사용한다.

## 문자열과 객체 중 무엇을 저장할까?

JSON을 문자열로 저장할 수도 있다. 이때 필드 이름이나 버전을 바꿨을 때 남아 있는 옛 값을 어떻게 읽을지는 애플리케이션의 책임이다. 객체를 자주 주고받는다면 `RedisTemplate`에 키·값 serializer를 명시하는 편이 나을 수 있다. 템플릿을 바꾸기 전에는 이전 버전이 쓴 키 하나를 새 인스턴스에서 읽어, 키 자체를 못 찾는지 값 역직렬화가 실패하는지 구분한다.

## References

- [Spring Data Redis · 문자열 템플릿과 serializer](https://docs.spring.io/spring-data/redis/reference/redis/template.html)
- [Redis · TTL 반환값](https://redis.io/docs/latest/commands/ttl/)

- https://jronin.tistory.com/126
- [Redis · SADD의 중복 원소 처리](https://redis.io/docs/latest/commands/sadd/)
