---
id: 28
slug: lombok-superbuilder-inheritance
title: "@SuperBuilder and Inherited Fields"
summary: "상속 계층 전체에 `@SuperBuilder`를 붙이면 자식 빌더에서 부모 필드까지 설정할 수 있음"
tags:
  - java
  - lombok
  - builder
  - inheritance
created: 2026-04-05
updated: 2026-12-07
---

# @SuperBuilder and Inherited Fields

부모 이름과 자식 이름을 빌더 한 번으로 채우려면 부모 필드도 빌더의 계약에 들어가야 한다. `@SuperBuilder`는 상속 계층의 빌더를 연결한다. 부모 클래스를 수정할 수 있는지가 이 방식을 고르는 첫 조건이다.

## 일반 `@Builder`가 상속에서 불편한 이유

일반 `@Builder`를 자식 클래스에 붙여도 부모의 생성자 매개변수가 자식 빌더에 자동으로 추가되지 않는다. 예를 들어 부모 이름과 자식 이름이 모두 필수인데 빌더에 자식 이름만 있다면, 그 이름 하나만으로는 호출할 부모 생성자의 인자를 채울 수 없다. `@SuperBuilder`는 객체의 상속 계층에 맞춰 빌더도 상속하게 한다.

```java
@Getter
@SuperBuilder
class Parent {
    @lombok.NonNull private final String parentName;
}

@Getter
@SuperBuilder
class Child extends Parent {
    @lombok.NonNull private final String childName;
}
```

```java
Child child = Child.builder()
    .parentName("parent")
    .childName("child")
    .build();

child.getParentName();  // "parent"
child.getChildName();   // "child"
```

부모 이름을 생략하고 `Child.builder().childName("child").build()`를 호출하면 기본 Lombok 설정에서는 `NullPointerException`이 난다. `@SuperBuilder`는 세터 호출을 컴파일 시점에 강제하지 않는다. 여기서는 필드의 `@NonNull`이 객체 생성 때 누락을 잡는다. `final String`만 남기면 이름이 `null`인 객체도 만들어진다.

### 부모 필드는 누가 채우는가

`Child.builder()`에서 상속된 `parentName(...)`과 자식의 `childName(...)`을 차례로 호출할 수 있다. 각 클래스에는 자기 계층의 빌더를 받는 `protected` 생성자가 생긴다. `build()`가 자식 인스턴스를 만들 때 부모 생성자가 빌더에서 부모 필드를 읽고 자식 생성자가 나머지 필드를 채운다.

## 자주 겪는 제약

`Object`를 제외한 상위 클래스에도 모두 `@SuperBuilder`가 있어야 생성자와 빌더가 연결된다. 위 예제에서 부모의 애너테이션을 빼거나 부모에 일반 `@Builder`를 붙이면 컴파일되지 않는다. 둘은 같은 빌더 계층에 섞을 수 없다.

프로젝트에 맞는 import도 확인한다. Lombok 1.18.48에서 `lombok.experimental.SuperBuilder`가 `lombok.SuperBuilder`로 승격됐다. 이 버전에서는 이전 패키지도 호환용으로 남아 있어 의존성을 올린 뒤 import를 바꿀 수 있다. 승격 전 버전에서 새 패키지를 먼저 import하면 애너테이션을 찾지 못한다.

### 부모 클래스에 애너테이션을 붙일 수 없다면

상속을 유지해야 하고 부모가 `Parent(String parentName)`처럼 호출 가능한 생성자를 제공한다면, 자식의 **생성자**에 일반 `@Builder`를 붙이는 방법이 있다. 이때는 필요한 부모·자식 값을 모두 자식 생성자의 매개변수로 선언한다.

다음은 앞 예제의 두 클래스를 대신할 구성이다. 여기서는 부모가 제공하는 생성자를 그대로 사용한다.

```java
class Parent {
    private final String parentName;
    protected Parent(String parentName) { this.parentName = parentName; }
}

class Child extends Parent {
    private final String childName;

    @Builder(builderMethodName = "childBuilder")
    Child(@lombok.NonNull String parentName, @lombok.NonNull String childName) {
        super(parentName);
        this.childName = childName;
    }
}
```

이 대안에서는 `Child.childBuilder().parentName("parent").childName("child").build()`가 위 생성자를 호출한다. 부모에도 별도의 `builder()`가 있으면 반환 타입이 충돌할 수 있어 자식 진입점 이름을 구분했다. 부모 생성자에 필수 인자가 늘면 자식 생성자와 빌더의 입력도 함께 바꿔야 한다.

## 언제 쓰는가

자식 객체가 실제로 부모 타입을 받는 코드에 들어가고 생성 인자는 계층마다 늘어나는 모델에 잘 맞는다. 호출자는 필드가 어느 생성자 인자인지 외우지 않고 이름으로 값을 채울 수 있다. 계층 전체를 함께 고칠 수 있을 때 그 편의도 유지된다.

## `@SuperBuilder`가 해결하지 못하는 것

두 타입이 이름이나 주소 같은 필드만 공유하고 서로를 대신할 수 없다면 공통 값을 별도 객체에 담아 조합하는 편이 자연스럽다. JPA 엔티티에는 ORM이 쓸 기본 생성자가 여전히 필요하고, 여러 값 사이의 제약이 있는 도메인 객체는 생성 시 검증할 지점이 필요하다. 빌더가 만드는 `protected` 생성자만으로 두 계약이 자동 충족되지는 않는다. 허용되는 생성 조합이 적다면 의도를 드러내는 생성자나 팩터리를 앞에 둔다.

## References

- [Baeldung: Lombok Builder with Inheritance](https://www.baeldung.com/lombok-builder-inheritance)
- [Lombok @SuperBuilder](https://projectlombok.org/features/SuperBuilder)
- [Lombok · 생성자에 적용하는 @Builder](https://projectlombok.org/features/Builder)
