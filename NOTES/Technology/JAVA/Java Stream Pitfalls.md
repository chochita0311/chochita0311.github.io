---
id: 54
slug: stream-pitfalls-peek-and-tomap
title: "Stream Pitfalls with peek() and toMap()"
summary: "`peek()`는 호출이 생략될 수 있어 관찰에만 쓰고, `Collectors.toMap()`에서는 중복 키를 거절하거나 병합 함수로 처리함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Stream Pitfalls with peek() and toMap()

스트림을 읽을 때는 어떤 값을 계산하는지와 어떤 변경이 반드시 실행돼야 하는지를 구분한다. 중간 연산인 `peek()`와 최종 수집인 `toMap()`에서는 서로 다른 이유로 예상과 결과가 달라질 수 있다.

## `peek()`를 어떻게 봐야 하나

`peek`는 실제로 방문하는 원소를 관찰하거나 디버깅할 때 쓴다. 다음처럼 결과를 수집하는 중간에 사용자의 상태까지 바꾸면, 목록을 만드는 일과 반드시 실행돼야 하는 업무가 한 파이프라인 안에 섞인다.

```java
users.stream()
    .peek(user -> user.setActive(true))
    .toList();
```

### `count()`로 바꾸면 활성화 횟수도 3일까?

비활성 사용자 세 명이 든 `List<User>`에서 결과 목록 대신 개수만 구해 보자.

```java
long count = users.stream()
    .peek(user -> user.setActive(true))
    .count();
```

`count`는 3이지만 활성화 횟수를 3으로 보장할 수 없다. 원본 리스트의 크기를 알고 있고 `peek`가 원소 수를 바꾸지 않으므로, 구현체는 원소를 방문하지 않고 크기를 반환할 수 있다. 이 경로에서는 세 사람 모두 비활성 상태로 남는다. 활성화가 요구사항이면 `users.forEach(user -> user.setActive(true))`처럼 실행 의도를 직접 드러낸다. 같은 이유로 `peek`의 로그 줄 수는 처리 건수의 증거로 쓸 수 없다. 병렬 스트림에서 관찰 코드가 공유 상태에 쓰면 호출 순서와 동시 접근도 고려해야 한다.

## `toMap()`의 흔한 함정

```java
Map<String, User> byEmail = users.stream()
    .collect(Collectors.toMap(User::getEmail, user -> user));
```

서로 다른 두 사용자의 이메일이 같으면 수집 중 `IllegalStateException`이 발생한다. 이메일이 반드시 유일해야 한다면 그대로 실패하게 두어 데이터 문제를 발견할 수 있다. 중복을 허용하고 입력 순서상 첫 사용자를 남기기로 했다면 병합 함수를 준다.

```java
Map<String, User> firstByEmail = users.stream()
    .collect(Collectors.toMap(
        User::getEmail,
        user -> user,
        (first, next) -> first
    ));
```

### 중복에서 남는 값과 맵의 키 순회 순서

순서 있는 리스트를 순차 스트림으로 읽을 때 `(first, next) -> first`는 같은 이메일을 처음 가진 사용자를 남기고, `(first, next) -> next`는 마지막 사용자를 남긴다. 어느 값이 남는지를 정해도 결과 맵의 키를 처음 등장한 순서로 순회할 수 있다는 약속은 생기지 않는다. 키 순서까지 필요하면 같은 병합 함수 뒤에 네 번째 인자로 `LinkedHashMap::new`를 주어 맵 구현도 지정한다.

예를 들어 입력 순서가 Ana(`z@example.com`), Bo(`a@example.com`), Cat(`z@example.com`)이면 기본 수집은 Cat에서 중복 키로 실패한다. 첫 값을 유지하면 `z@example.com`은 Ana, 마지막 값을 택하면 Cat이다. 여기에 `LinkedHashMap::new`를 사용하면 어느 쪽을 남기든 키 순회 순서는 `z@example.com`, `a@example.com`이다. 기존 키의 값을 바꾼 것이 새 키를 추가한 것은 아니기 때문이다.

## 파이프라인의 순수성과 수집 계약 확인하기

관찰용 `peek`를 제거하거나 최종 연산을 `count()`로 바꿨을 때 필요한 업무 변경이 사라지는지 본다. 사라진다면 필수 작업을 관찰 단계에 숨겨 놓은 것이다. 다음으로 같은 키를 가진 입력 두 건을 넣어 거절·첫 값 유지·마지막 값 유지 중 정한 결과가 나오는지 본다. 결과를 읽는 쪽이 순회 순서나 특정 맵 구현에 의존한다면 그것도 수집 시점의 계약에 포함한다.

## 언제 for-loop가 더 나은가

항목별로 실패를 복구하고 특정 사유에서는 전체 처리를 중단해야 하거나, 여러 상태 변경의 순서를 보장해야 한다면 루프에서 `continue`·`break`와 상태 변경을 나란히 읽는 편이 쉽다. 성능을 추적할 때도 어떤 항목과 단계에서 시간이 걸렸는지 분리하기 좋다. 첫 일치 여부만 필요한 단순 조기 종료라면 스트림의 `findFirst()`나 `anyMatch()`로도 표현할 수 있다.

## References

- [JDK · Collectors.toMap의 중복 키와 병합 함수](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap%28java.util.function.Function,java.util.function.Function%29)
- [JDK · Stream.count의 순회 생략 조건](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#count())
- [Baeldung: Streams `peek()` API](https://www.baeldung.com/java-streams-peek-api)
- [Baeldung: Collectors `toMap()`](https://www.baeldung.com/java-collectors-tomap)
