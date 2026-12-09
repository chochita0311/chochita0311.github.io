---
id: 44
slug: hashmap-vs-map-of
title: "HashMap vs. Map.of"
summary: "수정할 맵은 `HashMap`을 쓰고, Java 9 이상에서 null 없는 고정 맵은 10쌍까지 `Map.of`, 그 이상은 `Map.ofEntries`로 생성함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# HashMap vs. Map.of

초기값이 같아도 나중에 점수를 갱신할 맵과 고정된 점수표는 만드는 방법이 다르다. 전자에는 `HashMap`이 맞고, 후자에는 `Map.of`나 `Map.ofEntries`로 항목 변경을 금지할 수 있다.

## 가장 단순한 mutable 초기화

```java
Map<String, Integer> scores = new HashMap<>();
scores.put("kim", 95);
scores.put("lee", 88);
```

점수가 차례로 들어오거나 나중에 값이 바뀌면 빈 `HashMap`을 만들고 `put`으로 채운다. `scores.put("kim", 100)`은 같은 키의 점수를 `100`으로 교체한다. 외부에서 받은 맵의 항목 전체를 합칠 때는 `scores.putAll(incoming)`을 쓴다. 두 맵에 같은 키가 있으면 뒤에 합친 값이 남는다.

## 엔트리를 바꾸지 않는 작은 맵

고정 설정값, 상수 매핑, 테스트 입력처럼 초기값을 바꾸지 않을 때는 수정 불가(unmodifiable) 맵을 만들 수 있다. 고정 기준값과 그 기준으로 시작해 수정하는 작업용 맵을 함께 쓰는 예다.

```java
Map<String, Integer> defaults = Map.of("kim", 95, "lee", 88);
Map<String, Integer> scores = new HashMap<>(defaults);

scores.put("kim", 100);             // scores의 값만 100으로 교체
int baseline = defaults.get("kim"); // 95
// defaults.put("kim", 100);        // UnsupportedOperationException
```

### 고정된 항목이 몇 개인가?

| 조건 <!-- row-header --> | 만드는 방법 |
| --- | --- |
| 빈 맵 | `Map.of()` |
| 1~10쌍 | `Map.of("kim", 95)`처럼 키와 값을 번갈아 전달 |
| 11쌍 이상이거나 항목을 엔트리 단위로 적고 싶음 | `Map.ofEntries(Map.entry("kim", 95), ...)` |

`Map.of`와 `Map.ofEntries`는 Java 9부터 제공된다. `Map.of`의 오버로드는 최대 10쌍까지 받고, `Map.ofEntries`는 적은 항목에도 쓸 수 있다. 두 팩터리에 중복 키를 넘기면 `IllegalArgumentException`, null 키나 값이면 `NullPointerException`이 난다. 생성된 맵의 엔트리를 추가·교체·삭제하면 `UnsupportedOperationException`이 난다.

### singleton과 기존 컬렉션 API도 용도는 있다

Java 9 이전 코드에서 항목 하나만 고정하려면 `Collections.singletonMap("kim", 95)`로 수정 불가 맵을 만들 수 있다. 외부 입력과 초기값을 합친 뒤에도 계속 수정해야 한다면 `new HashMap<>(defaults)`와 `putAll`을 조합한다. 맵을 만들 때 몇 줄이 필요한지보다 그 뒤의 호출자가 어떤 변경을 할 수 있어야 하는지가 선택 기준이다.

### 수정 불가 맵이 보장하는 범위

고정되는 것은 **키와 값의 연결**이다. 값에 가변 리스트를 넣고 그 리스트에 원소를 추가하면 고정 맵을 통해 읽어도 변경이 보인다. `new HashMap<>(defaults)`도 연결을 복사할 뿐 키·값 객체까지 복제하지 않는다. 특히 키 객체의 `equals`·`hashCode`에 쓰는 필드를 바꾸면 같은 키로 조회하더라도 동작이 보장되지 않는다.

## double-brace initialization을 피하는 이유

```java
Map<String, Integer> scores = new HashMap<String, Integer>() {{
    put("kim", 95);
    put("lee", 88);
}};
```

바깥 중괄호는 `HashMap`의 익명 하위 클래스를 정의하고 안쪽 중괄호는 인스턴스 초기화 블록을 연다. 항목 두 개를 넣기 위해 별도의 클래스가 생기고, 그 코드가 바깥 인스턴스의 상태를 참조하면 맵도 그 참조를 유지할 수 있다. 기존 `HashMap`을 채우거나 고정 맵 팩터리를 호출하는 방식은 이런 추가 타입 없이 같은 초기 항목을 표현한다.

## References

- [JDK · 수정 불가 맵과 가변 원소](https://docs.oracle.com/en/java/javase/21/core/creating-immutable-lists-sets-and-maps.html)
- [Baeldung: Initialize a HashMap in Java](https://www.baeldung.com/java-initialize-hashmap)
- [JDK Map factories](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
- [JDK Collections · 항목 하나짜리 singletonMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#singletonMap(K,V))
