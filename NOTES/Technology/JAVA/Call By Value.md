---
id: 37
slug: how-java-passes-arguments
title: "How Java Passes Arguments"
summary: "기본형은 값을, 객체는 참조값을 복사해 전달하므로 객체 상태 변경은 호출자에게 보이고 매개변수 재할당은 메서드 안에서만 반영됨"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# How Java Passes Arguments

Java에서 메서드를 호출하면 인자 값으로 **새 매개변수**를 초기화한다. 이 값 전달(pass by value) 규칙은 기본형과 참조형에 똑같이 적용된다. 기본형 변수의 값은 숫자나 불리언 같은 값이고, 객체 변수의 값은 객체를 가리키는 참조다.

## primitive 예제

```java
static void change(int value) {
    value = 10;
}

int number = 1;
change(number);
System.out.println(number); // 1
```

`number`에 있던 `1`을 복사해 `value`를 초기화한다. `value = 10`은 메서드 안의 변수에만 쓰므로 호출자가 다시 읽은 `number`는 `1`이다.

## 같은 객체를 수정할 때와 매개변수를 재할당할 때

두 번의 호출에서 매개변수 이름과 호출자 변수 이름을 모두 `name`으로 써도 서로 다른 변수다. 두 변수가 한 객체를 가리키는 동안 그 객체는 공유된다.

### 객체의 내부 상태를 수정하는 경우

```java
static void changeName(StringBuilder name) {
    name.replace(0, name.length(), "changed");
}

StringBuilder name = new StringBuilder("before");
changeName(name);
System.out.println(name);  // changed
```

`replace`는 복사한 참조를 따라가 기존 `StringBuilder`의 내용을 바꾼다. 호출자의 변수에는 같은 참조가 계속 들어 있으므로 호출자도 `changed`를 읽는다. `changeName(User user)`에서 `user.setName("changed")`를 호출하는 DTO 예제도 같은 원리다. 호출 뒤 이름이 바뀌었다는 관찰만으로 호출자 **변수**까지 공유한다고 판단할 수 없다.

### 재할당 예제로 보면 더 분명하다

```java
static void replace(StringBuilder name) {
    name = new StringBuilder("new");
}

replace(name);             // 위에서 "changed"가 된 객체를 넘김
System.out.println(name);  // changed
```

`new StringBuilder("new")`의 참조가 대입되는 곳은 메서드 안의 `name`이다. 호출자 변수에는 여전히 앞에서 변경한 객체의 참조가 있다. 만약 매개변수가 호출자 변수 자체의 별명인 참조 전달(pass by reference)이었다면 이 재할당 뒤에는 호출자도 `new`를 읽었을 것이다.

## 실무에서 중요한 이유

컬렉션·DTO·엔티티를 받는 메서드의 호출자는 입력을 읽기만 하는지, 같은 객체의 내용을 바꾸는지, 새 값을 계산해 반환하는지를 알아야 한다. 예를 들어 `users.clear()`를 수행하는 메서드는 같은 목록을 가진 다른 코드에도 빈 목록을 보인다. `users = new ArrayList<>()`만 수행하는 메서드는 호출자의 목록을 비울 수 없다.

호출자의 변수가 새 객체를 가리키게 하려면 메서드가 그 객체를 반환하고 호출자가 `name = replacementFor(name)`처럼 결과를 자기 변수에 대입한다. 원본 변경이 계약이면 그 부작용을, 새 결과를 돌려주는 계약이면 반환값을 호출부에서 드러낸다.

## References

- [Java 언어 명세 §8.4.1 · 인자 값으로 매개변수 초기화](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.1)
- [Java | Call by value, Call by reference](https://velog.io/@tilsong/Java-Call-by-value-Call-by-reference)
- [Java 의 Call by Value, Call by Reference](https://bcp0109.tistory.com/360)
