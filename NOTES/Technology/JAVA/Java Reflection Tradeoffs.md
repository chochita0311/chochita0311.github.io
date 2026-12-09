---
id: 52
slug: reflection-tradeoffs
title: "Reflection Tradeoffs"
summary: "프레임워크 API를 우선 쓰고, 리플렉션이 필요하면 호출을 한곳에 모아 필드 이름과 모듈 접근 조건을 테스트함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Reflection Tradeoffs

직렬화 도구는 그 도구를 만들 때 없었던 모델도 읽을 수 있다. 리플렉션(Reflection)을 쓰면 실행 중에 클래스가 선언한 필드·메서드와 그 타입을 알아낼 수 있기 때문이다. 같은 기능을 애플리케이션에서 직접 쓰면 이름 변경과 접근 실패를 처리할 책임도 호출자에게 생긴다.

## Reflection이 실제로 하는 일

`user`가 `User`의 인스턴스이고 그 클래스에 쓰기 가능한 `private String name`이 선언돼 있다고 하자. 다음 세 줄은 필드를 찾고, 접근 검사를 해제한 뒤, 이 인스턴스의 값을 바꾼다. `private`이라는 사실은 필드를 찾는 단계와 쓰는 단계에 다르게 작용한다.

```java
Field field = User.class.getDeclaredField("name");
field.setAccessible(true);
field.set(user, "changed");
```

| 바꾼 조건 <!-- row-header --> | 어느 줄까지 실행될까? |
| --- | --- |
| `User`와 호출자가 같은 모듈이고 `name`이 쓰기 가능한 인스턴스 필드 | 세 줄이 모두 실행되어 `user`의 이름이 `"changed"`가 된다. |
| `User`가 다른 이름 있는 모듈에 있고 패키지를 호출자에게 `exports`만 함 | `getDeclaredField`는 필드를 찾는다. `setAccessible(true)`에서 `InaccessibleObjectException`이 발생하여 쓰기까지 도달하지 않는다. 해당 패키지를 호출자에게 `opens`하면 이 접근 검사를 해제할 수 있다. |
| 필드 이름을 `displayName`으로 바꾸고 문자열 `"name"`을 그대로 둠 | 첫 줄에서 `NoSuchFieldException`이 발생한다. 모듈을 열어도 이 이름으로는 필드를 찾을 수 없다. |

`getDeclaredField`는 해당 클래스가 **선언한** 필드를 찾는다. `setAccessible(true)`는 Java의 접근 검사를 해제할 수 있는지 확인하며, 모듈 경계가 허용하지 않으면 그 자리에서 실패한다. 마지막 `set`도 대상 객체와 값의 타입이 맞아야 한다.

## 장점

- **런타임 메타데이터**를 읽어 필드의 이름·타입·애너테이션을 확인할 수 있다. 모델별 필드 목록을 도구 안에 미리 복제할 필요가 줄어든다.
- **동적 객체 처리**가 가능하다. 직렬화 도구는 실행 중에 받은 모델의 메타데이터로 읽을 값을 정할 수 있다.
- 이 기능을 **프레임워크나 테스트 도구 한곳**에 구현하면 여러 모델이 같은 DI·직렬화·ORM 기능을 이용할 수 있다. 업무 코드마다 필드 검색을 다시 작성할 필요가 없다.

## 비용

문자열 `"name"`에는 컴파일러가 검사할 필드 참조가 없다. 모델의 필드를 `displayName`으로 바꿔도 매퍼는 컴파일되고 해당 경로를 실행해야 이름 불일치가 드러난다. 공개 메서드를 거치지 않고 필드에 직접 쓰면 메서드가 담당하던 검증이나 다른 상태 갱신까지 건너뛸 수 있다.

메타데이터 검색과 간접 호출에는 일반 호출과 다른 비용이 든다. 시작할 때 모델 한 번을 검사하는 도구와 요청마다 모든 원소의 필드를 다시 찾는 코드는 호출 횟수부터 다르다. 성능이 민감한 경로라면 실제 JDK·타입·호출 빈도로 측정한다.

## 프레임워크가 쓰는 것과 애플리케이션이 직접 쓰는 것은 다르다

Spring의 DI, Jackson의 직렬화, Hibernate의 객체 매핑을 이용하는 애플리케이션은 보통 공개된 등록·매핑 API를 쓴다. 프레임워크가 여러 모델을 다루는 방법을 내부에 모아 두면 응용 코드는 프레임워크가 제공하는 계약에 의존할 수 있다. 서비스마다 `getDeclaredField("name")`를 직접 쓰면 필드나 모듈 경계가 바뀔 때 각 서비스가 그 변경을 따라가야 한다.

## 언제 직접 써도 괜찮은가

실행 시점에 처음 만나는 타입을 처리하는 라이브러리, 애너테이션을 읽어 검사 대상을 찾는 제한된 메타프로그래밍, 여러 테스트 모델의 특성을 조회하는 유틸리티에는 공통 구현이 필요할 수 있다. 이미 모델의 동작을 아는 도메인·일반 서비스 코드에서는 타입이 있는 메서드 호출로 표현할 수 있는지 먼저 살핀다. 빈번한 반복 경로에서 직접 검색을 도입할 때는 그 필요성과 비용을 따로 확인한다.

## 실무 기준

직접 호출이 필요한 매퍼에서는 필드 검색과 접근을 한곳에 모으고, 쓰기 가능한 모델과 지원하는 모듈 경계를 명시한다.

### `exports`와 `opens`가 허용하는 접근

예를 들어 `User`가 `example.model` 패키지의 공개 클래스이고 매퍼가 다른 이름 있는 모듈에 있다면 두 모듈의 선언은 다음과 같이 구성할 수 있다.

```java
// example.model/module-info.java
module example.model {
    exports example.model;
    opens example.model to example.mapper;
}

// example.mapper/module-info.java
module example.mapper {
    requires example.model;
}
```

`exports`는 호출자가 공개 타입을 사용할 수 있게 하고, 한정된 `opens`는 해당 매퍼가 이 패키지의 비공개 멤버에도 리플렉션으로 접근할 수 있게 한다. 테스트에서 `opens`만 제거한 경우와 필드 이름만 바꾼 경우를 각각 실행한다. 이름 불일치는 매핑을 고쳐야 하고, 접근 실패는 이 도구에 해당 패키지를 열기로 한 계약이 있는지부터 확인해야 한다.

### 두 모듈로 접근 실패와 이름 오류 구별하기

위의 두 `module-info.java`를 각각 `src/example.model`과 `src/example.mapper`에 둔다. 같은 디렉터리에서 모듈 이름 아래에 패키지 경로를 만들어 다음 두 파일을 추가한다.

```java
// src/example.model/example/model/User.java
package example.model;

public class User {
    private String name = "old";
    public String name() { return name; }
}
```

```java
// src/example.mapper/example/mapper/Main.java
package example.mapper;

import example.model.User;

public class Main {
    public static void main(String[] args) throws ReflectiveOperationException {
        var user = new User();
        var field = User.class.getDeclaredField("name");
        field.setAccessible(true);
        field.set(user, "changed");
        System.out.println(user.name());
    }
}
```

JDK 17에서 `src`의 상위 디렉터리에서 컴파일하고 실행한다. 각 변경 뒤에 두 명령을 다시 실행한다.

```sh
javac --module-source-path src -d out -m example.model,example.mapper
java --module-path out -m example.mapper/example.mapper.Main
```

원래 선언에서는 `changed`가 출력된다. 모델의 `opens` 한 줄만 빼면 컴파일은 성공하고 실행 중 `InaccessibleObjectException`이 난다. 그 줄을 복구하고 모델의 필드와 getter 내부 참조만 `displayName`으로 바꾸면 이번에는 `NoSuchFieldException`이 난다. 공개 메서드 `name()`은 두 경우 모두 컴파일된다. 실패한 줄을 보면 접근을 허용할지, 매퍼가 찾는 이름을 고칠지 정할 수 있다.

## 대안도 먼저 검토할 가치가 있다

회원 이름 변경은 `user.rename("changed")`로 표현하면 모델이 검증을 소유하고 컴파일러가 이름과 인자를 검사한다. 선택할 플러그인들이 이미 정해져 있다면 공통 인터페이스에 구현한 전략들을 키로 등록해 둘 수 있다. 예를 들어 `Map<String, Renderer>`에서 `"html"` 키로 렌더러를 고르고 `render`를 호출하면 구현 클래스·메서드 이름을 문자열로 찾아 호출할 필요가 없다.

## 문자열로 찾을 책임은 어디에 둘까?

새 모델을 추가하는 변경을 생각해 보자. 기존 직렬화 도구에 모델을 등록하는 것으로 끝나면 그 API가 매핑의 경계다. 모델마다 도메인 규칙이 달라지면 해당 모델의 메서드나 전략에 규칙을 둔다. 타입을 미리 열거할 수 없고 실행 중의 구조 자체가 입력일 때는 매퍼 내부에 리플렉션을 두고, 모델이 바뀌었을 때 어떤 테스트가 그 변경을 발견할지까지 정한다.

## References

- [JDK · Field.set의 대상 객체와 값 조건](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Field.html#set%28java.lang.Object,java.lang.Object%29)
- [JDK · Class.getDeclaredField](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getDeclaredField%28java.lang.String%29)
- [JDK · AccessibleObject의 모듈 접근 조건](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html)
- [Baeldung: Reflection Benefits and Drawbacks](https://www.baeldung.com/java-reflection-benefits-drawbacks)
