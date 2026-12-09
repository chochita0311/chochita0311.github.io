---
id: 53
slug: streams-vs-for-loops
title: "Streams vs. for Loops"
summary: "필터·변환이나 첫 일치는 스트림으로 표현하고, 인덱스·복잡한 분기·예외 흐름을 직접 제어하려면 `for` 루프를 씀"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Streams vs. for Loops

활성 사용자의 이름을 입력 순서대로 모으는 일은 루프로도, 스트림으로도 표현할 수 있다. 어느 구현이 읽기 좋은지는 중간의 값을 변환하는 일이 중요한지, 반복 자체의 상태를 제어해야 하는지에 달려 있다.

## 두 스타일의 차이

`users`를 같은 순서로 읽는 두 구현이다. 루프는 사용자를 방문해서 결과 목록에 추가하는 절차를, 스트림은 선택·변환·수집할 데이터를 차례로 보여 준다.

```java
record User(String name, boolean active) {}
var users = List.of(new User("Kim", true), new User("Lee", false));

List<String> loopNames = new ArrayList<>();
for (User user : users) {
    if (user.active()) {
        loopNames.add(user.name());
    }
}

List<String> streamNames = users.stream()
    .filter(User::active)
    .map(User::name)
    .toList();
```

### 같은 내용으로 만든 리스트를 수정하면?

둘 다 `[Kim]`을 얻지만 이후 목록이 허용하는 연산이 다르다. `loopNames.add("Park")`는 성공하고, `Stream.toList()`가 돌려준 목록에 같은 `add`를 호출하면 `UnsupportedOperationException`이 발생한다. 후속 코드가 수정하는 목록이어야 한다면 스트림에서도 `collect(Collectors.toCollection(ArrayList::new))`로 `ArrayList`에 수집할 수 있다. 변환의 입력과 값뿐 아니라 결과를 받는 쪽이 요구하는 계약을 맞춘다.

## Stream이 강한 곳

필터, 변환, 수집이 핵심인 읽기 로직에서는 각 연산의 입력과 결과를 따라가면 된다. 활성 여부 외에 이름 조건이 더 생겨도 필요한 필터를 조합할 수 있다. 모든 원소를 수집할 필요가 없는 질문에는 전용 연산이 있다.

### 첫 일치에서 끝낼 때

`users.stream().filter(User::active).findFirst()`는 순서상 첫 활성 사용자를 `Optional<User>`로 돌려준다. 조건을 만족하는 사람이 아무도 없으면 빈 `Optional`이다. 존재 여부만 필요하면 `anyMatch(User::active)`가 `true` 또는 `false`를 돌려준다. 필요한 답을 찾으면 두 연산 모두 입력 끝까지 순회할 필요가 없다.

## for-loop가 강한 곳

단순히 순서대로 작업하거나 현재 인덱스를 기록해야 할 때는 루프에서 위치와 상태가 함께 보인다. 잘못된 입력은 복구하고 `continue`하며 특정 종료 사유에서만 `break`해야 한다면 각 분기에 중단점을 걸고 다음 상태를 확인하기 쉽다. 첫 일치를 찾는 일과 항목별 예외 복구·여러 종료 사유를 한꺼번에 제어하는 일은 요구사항이 다르다.

## 성능만으로 결론 내리면 안 되는 이유

반복이 실제 병목이라면 `for` 루프를 비교 후보로 둔다. 같은 데이터 크기와 순서, 같은 종료 조건, 같은 가변성의 결과를 요구해야 읽기 방식의 비용을 비교할 수 있다. 전체 이름을 수정 가능한 목록에 담는 루프와 첫 일치만 찾는 스트림의 시간 차이는 서로 다른 작업의 차이이기도 하다. 병목이 확인되지 않았다면 팀이 변환 규칙이나 오류 처리를 더 쉽게 읽고 고칠 수 있는 표현을 고른다.

## References

- [JDK · Stream.findFirst와 anyMatch](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#findFirst%28%29)
- [Java Stream API는 왜 for-loop보다 느릴까?](https://sigridjin.medium.com/java-stream-api%EB%8A%94-%EC%99%9C-for-loop%EB%B3%B4%EB%8B%A4-%EB%8A%90%EB%A6%B4%EA%B9%8C-50dec4b9974b)
- [JDK Stream.toList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList%28%29)
