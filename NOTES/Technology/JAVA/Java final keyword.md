---
id: 47
slug: final-variables-methods-and-classes
title: "What final Restricts"
summary: "`final`은 변수 재할당·메서드 재정의·클래스 확장을 막으며, 참조한 객체의 상태는 바뀔 수 있음"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# What final Restricts

`final`을 읽을 때는 선언 대상을 먼저 본다. 변수에서 고정하는 것은 한 번 대입한 값이고, 메서드와 클래스에서 제한하는 것은 상속을 통한 확장이다.

## 변수에 붙을 때 고정되는 값

```java
final List<String> names = new ArrayList<>();
names.add("kim");             // [kim]
// names = new ArrayList<>(); // 주석을 풀면 컴파일 오류
```

`names`에는 리스트를 가리키는 참조가 들어 있다. `add`를 호출하면 같은 리스트 안의 원소가 바뀌므로 `names`를 다시 대입할 필요가 없다. 주석을 풀면 새 리스트를 같은 변수에 대입하려 하므로 컴파일 오류가 난다. 기본형 변수인 `final int limit = 3`에는 숫자 자체가 들어 있어 `limit`에 다른 숫자를 대입할 수 없다.

### 참조 재할당과 리스트 변경은 각각 언제 실패할까?

첫 줄을 `final List<String> names = List.of();`로 바꾸어도 컴파일러는 `names.add("kim")`를 허용한다. 그러나 `List.of()`로 만든 리스트는 원소 추가를 지원하지 않아 실행 중 `UnsupportedOperationException`이 발생한다. 변수 선언은 두 경우가 같고, `add`의 결과는 리스트가 제공하는 연산에 달려 있다.

## 선언 위치에 따라 `final`을 선택하는 기준

재할당을 막겠다는 의도가 있는 지역 변수·필드에는 `final`로 그 의도를 표시한다. 메서드와 클래스에서는 하위 타입에 허용할 확장 범위를 먼저 정한다.

| 선언 <!-- row-header --> | 하위 클래스나 호출자에게 남는 선택 |
| --- | --- |
| `final` 지역 변수·필드 | 값을 한 번 대입하고 읽을 수 있다. 같은 변수에 새 값이나 새 참조를 대입할 수 없다. |
| `final` 인스턴스 메서드 | 하위 클래스가 상속받아 호출할 수 있는 메서드라면 그 구현을 그대로 사용한다. 재정의할 수 없고, 다른 메서드의 재정의 가능성은 각 선언을 따른다. |
| `final` 클래스 | 이 클래스를 상속하는 선언은 컴파일되지 않는다. 메서드를 호출하는 일반 클라이언트에는 상속이 필요하지 않다. |

### 메서드와 클래스에 붙을 때

예를 들어 보고서를 만드는 순서는 고정하고 내용 작성만 위임하려면 전체 절차를 담은 메서드에 `final`을 붙이고 내용 작성 메서드는 재정의할 수 있게 둘 수 있다. 타입을 확장하는 것 자체가 설계와 맞지 않을 때는 클래스에 붙인다. 이 선택은 이후 구현자가 바꿔도 되는 부분을 결정한다.

## 불변성과 연결해서 볼 때

필드 참조를 `final`로 고정해도 그 객체 안팎에 변경 경로가 남을 수 있다. 생성자가 받은 `ArrayList`를 그대로 보관하면 호출자는 여전히 원본 리스트를 바꿀 수 있고, 접근자가 가변 리스트를 그대로 반환하면 다른 호출자도 원소를 지울 수 있다.

문자열 목록을 생성 시점 그대로 유지하려면 생성자에서 `this.names = List.copyOf(names)`로 원소 구성을 고정하고, 내부 상태를 바꾸는 메서드를 노출하지 않는다. 그러면 접근자가 이 변경 불가 리스트를 반환해도 호출자가 원소를 추가할 수 없다. 원소가 `String`과 달리 가변 객체라면 리스트를 복사한 뒤에도 원소의 상태를 바꿀 경로가 남는다. 객체를 불변으로 만들 때는 그 경로까지 살펴야 한다.

## References

- [JLS §4.12.4 · final 변수와 참조](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
- [JLS 8장 · final 클래스와 메서드](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
- [JDK · 변경 불가 리스트](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
- [devkuma: Java `final` 키워드](https://www.devkuma.com/docs/java/final/)
