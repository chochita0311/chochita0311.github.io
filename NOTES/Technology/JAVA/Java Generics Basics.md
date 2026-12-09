---
id: 41
slug: generics-and-type-safety
title: "Generics and Type Safety"
summary: "컴파일러가 `List<T>`의 원소 타입을 검사하며, 타입 소거로 실행 중에는 타입 인자 확인이 제한됨"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Generics and Type Safety

`List<Integer>`로 선언하면 문자열을 넣는 실수를 컴파일할 때 잡는다. 목록을 받는 메서드를 설계할 때는 어떤 타입을 읽거나 쓸 수 있는지까지 정해야 한다. 실행 중에는 타입 소거 때문에 검사할 수 있는 범위가 달라진다.

## 컬렉션에서 잘못된 타입을 넣으면

```java
List<Integer> numbers = new ArrayList<>();
numbers.add(1);
// numbers.add("1");             // 컴파일 오류
int first = numbers.get(0);      // 1
```

`List<Integer>`는 넣을 때 원소 타입을 검사하므로 꺼낼 때 `Integer`로 캐스팅할 필요가 없다. 타입 인자를 생략한 raw `List`에서는 문자열을 넣는 코드가 경고와 함께 컴파일될 수 있다. 그 값을 `Integer`로 캐스팅해 읽는 곳에서야 `ClassCastException`이 난다. 컬렉션·공통 유틸리티·매퍼 API에 제네릭을 쓰는 이유는 생산자와 소비자가 기대하는 타입 관계를 호출할 때 검사하기 위해서다.

## 자주 만나는 개념

| 선언 <!-- row-header --> | 알려 주는 관계 |
| --- | --- |
| 타입 매개변수 `T` | `List<T>`에서 `T`는 타입을 가리키는 이름이다. 같은 선언 안의 여러 위치에 같은 타입이 와야 할 때 사용한다. |
| 상한이 있는 타입 매개변수 `<T extends Number>` | 호출자가 선택할 수 있는 타입을 `Number`와 그 하위 타입으로 좁힌다. 메서드 안에서 `T`의 값에 `doubleValue()`를 호출할 수 있다. |
| 와일드카드 `?` | 호출할 때 정해진 한 타입이지만 여기서는 정확한 이름을 모른다. `List<?>`의 크기는 구할 수 있고 원소는 `Object`로 읽을 수 있다. |

### generic 메서드 예제

```java
static <T> List<T> fromArray(T[] values) {
    return Arrays.asList(values);
}

List<String> names = fromArray(new String[]{"kim", "lee"});
```

컴파일러는 입력 배열과 대입할 타입을 함께 보고 `T`를 추론한다. 이 호출에서는 `T`가 `String`이다. `Arrays.asList`의 결과는 원래 배열에 연결된 고정 크기 리스트라서 `names.set(0, "park")`로 바꾸면 배열에도 보인다. 문자열을 넣어도 길이를 늘리는 `add`는 `UnsupportedOperationException`으로 실패한다.

```java
List<Object> values = fromArray(new String[]{"kim", "lee"});
values.set(0, 42);  // ArrayStoreException
```

위 대입도 컴파일된다. 여기서는 `T`를 `Object`로 추론할 수 있지만 실제 저장소는 여전히 `String[]`이다. `set`으로 정수를 쓰는 순간 배열의 런타임 원소 타입 검사가 실패한다.

## wildcard는 읽기/쓰기 방향을 구분하는 도구다

```java
List<Double> samples = new ArrayList<>(List.of(1.5));
List<? extends Number> source = samples;
Number sample = source.get(0);   // 1.5
// source.add(1);                // 컴파일 오류

List<? super Integer> target = new ArrayList<Number>();
target.add(1);
Object value = target.get(0);    // 읽을 때 보장되는 타입은 Object
```

측정값을 합산하는 메서드는 호출자가 `List<Double>`과 `List<Integer>` 중 무엇을 줘도 `? extends Number`에서 `Number`로 꺼내 읽을 수 있다. 여기에 정수 추가를 허용하면 `List<Double>`을 넘긴 호출자가 그 원소를 다시 `Double`로 읽을 수 없게 된다.

반대로 `? super Integer`는 `Integer`를 담을 수 있는 리스트라는 뜻이다. `Integer`를 쓸 수 있지만 실제 리스트에는 더 넓은 타입의 값도 있을 수 있어 읽을 때 보장되는 타입은 `Object`다. 둘 다 컴파일러가 검사하는 타입 규칙이다. `target`이 실제로 수정 가능한 리스트인지도 별도로 보아야 한다.

## type erasure 때문에 생기는 제약

타입 소거(type erasure) 때문에 `Object x`가 `List<?>`인지 검사할 수 있어도 `x instanceof List<String>`으로 담긴 원소의 타입까지 판별할 수 없다. 타입 매개변수만으로 `new T()`를 호출하거나 `T.class`를 얻을 수 없고, `new List<String>[2]` 같은 배열 생성도 허용되지 않는다. 리플렉션이 필드·메서드 선언의 제네릭 정보를 일부 읽을 수 있어도 임의의 리스트 인스턴스가 보유한 원소 타입까지 복원할 수는 없다.

### enum과 함께 쓸 때

`values()`는 각 enum 타입에 생성되는 정적 메서드라서 타입 변수 `E`만으로 호출할 수 없다. 이처럼 실행 중에 구체 타입이 꼭 필요한 API는 `Class<T>`를 인자로 받을 수 있다. enum이라면 `<E extends Enum<E>>`로 타입을 제한하고 `Class<E>`에서 상수들을 선언 순서대로 얻는다.

```java
enum State { READY, DONE }

static <E extends Enum<E>> E[] constants(Class<E> type) {
    return type.getEnumConstants();
}

// constants(State.class) → [READY, DONE]
```

## References

- [Java 언어 명세 §4.6–4.7 · 타입 소거와 실행 중 확인 가능한 타입](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6)
- [Oracle Java Tutorials · 와일드카드의 읽기와 쓰기](https://docs.oracle.com/javase/tutorial/java/generics/wildcardGuidelines.html)
- [Baeldung: The Basics of Java Generics](https://www.baeldung.com/java-generics)
- [JDK · Class.getEnumConstants](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Class.html#getEnumConstants())
- [JDK Enum.valueOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf%28java.lang.Class,java.lang.String%29)
- [JDK Arrays · asList가 배열과 공유하는 변경](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
