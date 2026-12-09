---
id: 57
slug: varargs-and-overloading
title: "Varargs and Overloading"
summary: "가변 인자는 마지막 매개변수에서 배열로 받으며, 오버로드의 모호성과 잦은 호출의 배열 생성 비용을 확인함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Varargs and Overloading

`sum(1, 2, 3)`처럼 호출하는 사람에게 배열 생성을 맡기지 않고 같은 목적의 값을 여러 개 받을 때 가변 인자(varargs)를 쓸 수 있다. 메서드 본문이 받는 값은 여전히 배열이다.

## 기본 예제

```java
static int sum(int... values) {
    int total = 0;
    for (int value : values) {
        total += value;
    }
    return total;
}
```

`sum()`은 길이 0의 배열을 받아 0을, `sum(1, 2, 3)`은 세 값을 받아 6을 반환한다. 메서드 안에서 `values`의 타입은 `int[]`이므로 일반 배열처럼 순회할 수 있다.

## 어디에 잘 맞나

로그 메시지에 채울 값, 합계 같은 단순 집계·합성 함수의 피연산자, 동일한 종류의 옵션처럼 역할은 같고 개수만 달라지는 입력에 알맞다. 첫째 값은 모드, 둘째 값은 경로처럼 각 위치마다 역할이 달라지면 호출이 짧아도 규칙은 알아보기 어렵다.

### 마지막 매개변수에만 두는 이유

`log(String message, Object... values)`는 고정된 형식 문자열 하나와 그 뒤의 값 목록을 받는다. 인자가 `message` 하나면 나머지 배열 길이는 0이다. Java는 가변 매개변수를 반드시 마지막에 하나만 두게 하므로, 호출할 때 어디서부터 배열에 모을지 시그니처에서 알 수 있다.

## 기존 배열을 그대로 넘긴 경우

```java
static void clearFirst(int... values) {
    values[0] = 0;
}

int[] scores = {1, 2, 3};
clearFirst(scores);
System.out.println(scores[0]); // 0
```

`sum(scores)`처럼 타입이 맞는 기존 배열을 넘기면 호출자와 메서드가 같은 배열을 가리킨다. 그래서 `clearFirst(scores)`가 쓴 값이 호출 후에도 보인다. `clearFirst(1, 2, 3)`은 개별 인자로 해당 호출에 필요한 배열을 만들어 전달한다. `clearFirst()`도 문법상 허용되지만 빈 배열의 0번 원소에 쓰려 해서 `ArrayIndexOutOfBoundsException`이 발생한다. 최소 한 값이 필수인 API라면 `int first, int... rest`처럼 그 요구를 시그니처로 표현할 수 있다.

### 잦은 호출에서 배열 생성 비용 확인하기

호출자가 기존 배열을 넘기는지, 각 호출마다 개별 값을 묶는지에 따라 관찰할 할당이 다르다. 성능이 민감한 반복 경로에서는 호출 수와 JIT 최적화 이후의 실제 할당량을 측정한 뒤 고정 인자 버전이 필요한지 결정한다.

## 오버로딩과 섞일 때 주의

```java
static void m(String... values) {}
static void m(Integer... values) {}

// m();      // 어느 쪽도 더 구체적이지 않아 컴파일 오류
m("one");    // String... 선택
```

`m(String...)`과 `m(String[])`은 같은 매개변수 타입이므로 두 선언 자체를 함께 둘 수 없다. 위의 `String...`과 `Integer...`는 서로 다른 타입이라 선언할 수 있지만, 빈 호출에는 더 구체적인 후보가 없어 모호하다. 반면 후보가 `String...`과 `Object...`라면 `m("one")`에서는 더 구체적인 `String...`이 선택된다. 어떤 오버로드가 실제 선택될지 판단하기 어려울 만큼 옵션이 늘어나면 이름 있는 메서드나 전용 옵션 객체로 의미를 드러낸다.

## References

- [JLS §15.12.4.2 · 가변 인자 호출 시 배열 전달](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
- [Baeldung: Varargs in Java](https://www.baeldung.com/java-varargs)
- [Java Language Specification §8.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.1)
