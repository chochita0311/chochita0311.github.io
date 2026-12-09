---
id: 43
slug: hashtable-vs-concurrenthashmap
title: "Hashtable vs. ConcurrentHashMap"
summary: "여러 스레드가 읽고 갱신할 새 맵에는 `ConcurrentHashMap`을 우선하고, 한 키의 조회와 초기화는 `computeIfAbsent`로 묶음"
tags:
  - technology
  - java
  - computeifabsent
created: 2026-04-20
updated: 2026-12-07
---

# Hashtable vs. ConcurrentHashMap

두 스레드가 같은 키를 동시에 처음 보았을 때, `get`과 `put`이 각각 안전해도 둘 다 초기값을 만들 수 있다. `ConcurrentHashMap`에서는 이 두 동작을 `computeIfAbsent`로 묶을 수 있다.

## 차이의 핵심

`Hashtable`은 일반적인 조회와 갱신을 인스턴스 단위로 동기화한다. 같은 테이블에 두 스레드가 접근하면 서로 다른 키를 처리할 때도 같은 잠금을 두고 기다릴 수 있다. `ConcurrentHashMap`의 일반적인 조회는 잠금을 요구하지 않고 여러 갱신이 동시에 진행될 수 있다. 읽기와 쓰기가 섞인 새 캐시·세션 저장소·등록부에는 이 차이가 선택 기준이다. 기존 인터페이스가 `Hashtable` 타입을 요구하면 호환성도 고려한다.

## 한 키에 대해 생성과 등록을 묶기

세션이 없을 때 하나만 만들려는 다음 코드는 개별 메서드가 동기화된 `Hashtable`에서도 경쟁할 수 있다.

```java
if (!sessions.containsKey(userId)) {
    sessions.put(userId, new Session(userId));
}
```

스레드 A가 키가 없다고 확인하고 `put`하기 전에 B도 같은 확인을 끝낼 수 있다. 둘 다 세션을 만든 뒤 나중의 `put`이 앞의 세션을 교체한다. 조회와 등록이라는 두 메서드 사이에 다른 스레드가 들어갈 수 있기 때문이다.

```java
record Session(String userId) {}

ConcurrentHashMap<String, Session> sessions = new ConcurrentHashMap<>();
Session first = sessions.computeIfAbsent("u1", Session::new);
Session second = sessions.computeIfAbsent("u1", Session::new);
boolean shared = first == second;  // true
```

`ConcurrentHashMap.computeIfAbsent`는 한 키의 조회·계산·등록을 원자적으로 수행한다. 매핑이 유지되는 동안 후속 호출은 기존 세션을 받는다. 맵 선언만 `Hashtable<String, Session> sessions = new Hashtable<>();`로 바꿔도 두 번째 호출이 저장된 매핑을 읽으므로 같은 객체를 받는다.

차이는 `"u1"`을 계산하는 동안 다른 스레드가 `"u2"`를 조회할 때 드러난다. OpenJDK 21의 `Hashtable.computeIfAbsent`는 계산 중 인스턴스의 잠금을 잡는다. `Hashtable.get`도 같은 잠금을 기다리고, `ConcurrentHashMap.get`은 일반적으로 다른 키의 계산이 끝날 때까지 기다릴 필요가 없다.

## `ConcurrentHashMap`을 쓸 때 주의할 점

계산 함수가 `null`을 돌려주면 값을 등록하지 않으므로 다음 호출이 다시 계산할 수 있다. 계산에 실패해 예외가 전달되거나, 등록된 세션을 나중에 제거해도 키가 비면 다시 계산할 수 있다. 한 번의 초기화가 프로세스 전체에서 영원히 한 번만 실행된다고 기대하면 안 된다. 계산 중에는 다른 갱신이 기다릴 수 있으므로 함수는 짧게 유지하고 그 안에서 같은 맵을 변경하지 않는다.

### 어떤 원자 연산을 고를까

| 한 키에서 끝내야 하는 작업 <!-- row-header --> | `ConcurrentHashMap` 연산 |
| --- | --- |
| 없을 때만 세션을 만들어 등록 | `computeIfAbsent(key, factory)` |
| 이미 준비한 후보 값을 없을 때만 등록 | `putIfAbsent(key, value)` |
| 현재 값의 유무를 보고 새 값 계산 | `compute(key, function)` |
| 첫 건은 1로 넣고 후속 건은 기존 횟수에 1을 더함 | `merge(key, 1, Integer::sum)` |

`putIfAbsent(key, new Session(key))`는 기존 값이 있어도 호출 전에 후보 객체를 만든다. 생성 비용까지 피하고 싶을 때는 `computeIfAbsent`가 맞다. 두 키의 상태가 함께 바뀌어야 하는 규칙은 한 키 연산 여러 번을 호출해도 원자적이지 않다. 그 규칙을 읽고 쓰는 모든 경로가 함께 따르는 동기화 경계를 정해야 한다.

## 두 맵의 null 처리

`Hashtable`과 `ConcurrentHashMap`은 모두 null 키와 null 값을 거절한다. 따라서 `get(key) == null`이면 **그 조회 시점**에 매핑이 없었다는 뜻이다. 이후 값이 여전히 없는지까지 보장하지 않으므로, 그 결과에 따라 등록하려면 조회와 대입을 위의 조건부 연산으로 묶는다.

## References

- [OpenJDK 21 · Hashtable의 get과 computeIfAbsent 구현](https://github.com/openjdk/jdk/blob/jdk-21-ga/src/java.base/share/classes/java/util/Hashtable.java)
- [JDK ConcurrentHashMap · computeIfAbsent의 원자성과 계산 함수의 제약](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html#computeIfAbsent%28K,java.util.function.Function%29)
- [Baeldung: Hashtable vs ConcurrentHashMap](https://www.baeldung.com/java-hashtable-vs-concurrenthashmap)
- [JDK Hashtable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Hashtable.html)
