---
id: 29
slug: lombok-utility-class-static-members
title: "Static Members with @UtilityClass"
summary: "`@UtilityClass`는 모든 멤버를 정적으로 만들어 상태 없는 변환에 쓰며, 주문 취소처럼 상태와 결합된 규칙은 도메인 객체에 둠"
tags:
  - java
  - lombok
  - utility-class
  - oop
created: 2026-04-05
updated: 2026-12-07
---

# Static Members with @UtilityClass

문자열 앞뒤의 공백을 없애는 함수는 입력만으로 결과를 정할 수 있다. 주문 취소 가능 여부처럼 객체의 상태를 알아야 하는 규칙까지 `@UtilityClass`에 모으면, 호출할 때마다 그 상태를 밖으로 꺼내야 한다.

## Lombok이 실제로 해 주는 일

Lombok의 실험 기능인 `lombok.experimental.UtilityClass`를 import해 붙이면 호출자가 인스턴스를 만들 수 없는 `final` 클래스가 된다. 다음 두 형태에서 호출식은 모두 `SlugUtils.normalize("  NEWS  ")`이고 결과는 `"news"`다.

```java
@UtilityClass
public class SlugUtils {
    public String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }
}
```

```java
public final class SlugUtils {
    private SlugUtils() {
        throw new UnsupportedOperationException();
    }

    public static String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }
}
```

생성된 기본 생성자는 `private`이며 호출하면 `UnsupportedOperationException`을 던진다. 메서드뿐 아니라 필드와 멤버 타입도 `static`이 된다. 생성자를 직접 두거나 인스턴스마다 다른 상태를 보관하려면 일반 클래스로 표현한다.

### javac에서 정적 import가 실패할 때

`javac`가 정적 import를 처리하는 시점 때문에 유틸리티 클래스와 호출자를 함께 컴파일하면 개별 멤버를 지정한 정적 import가 실패할 수 있다. 예제처럼 클래스 이름을 붙여 호출하거나, 정적 import가 필요하면 `import static example.SlugUtils.*;`처럼 전체 멤버를 지정한다.

## 어디까지 허용할 것인가

문자열 정규화, 날짜 포맷처럼 입력만으로 결과를 정할 수 있고 여러 곳에서 같은 규칙을 쓰는 계산은 정적 유틸리티에 어울린다. 작은 함수라도 입력 조건과 실패 동작은 호출자가 알 수 있어야 한다.

### 전화번호 마스킹은 어떤 입력을 받는가

```java
@UtilityClass
public class MaskingUtils {
    public String maskPhone(String digits) {
        if (digits == null || !digits.matches("[0-9]{11}")) {
            throw new IllegalArgumentException("expected 11 digits");
        }
        return digits.substring(0, 3) + "****" + digits.substring(7);
    }
}
```

`MaskingUtils.maskPhone("01012345678")`은 `"010****5678"`을 돌려준다. `"010-1234-5678"`은 구분자 없는 11자리라는 조건에서 벗어나 예외가 난다. `replaceAll("(\\d{3})\\d+(\\d{4})", "$1****$2")`만 사용하면 패턴에 맞지 않는 두 번째 입력을 원문 그대로 돌려준다. 호출자가 결과를 그대로 출력할 수 있는 마스킹 함수라면 이 차이가 중요하다.

한 시스템이 전화번호를 **항상** 구분자 없는 11자리로 보관한다면 `PhoneNumber` 값 객체의 생성자에서 그 규칙을 한 번 검사할 수 있다. 저장과 비교에는 검증된 값을 쓰고, 화면에 표시할 때는 `number.masked()`를 호출한다. 마스킹이 특정 내보내기 형식에만 필요한 경우에는 그 출력 경로의 변환 함수로 두어도 된다.

### 주문 취소 규칙은 어디에 두는가

배송 시작 예정 시각을 알고 있고, 결제된 주문을 그 시각 전까지만 취소할 수 있다고 하자. `OrderPolicyUtils.canCancel(order, now)`를 만들면 주문 상태를 외부로 꺼내 판정한다. 그 규칙이 주문에 귀속된다면 다음처럼 시간만 전달할 수 있다.

```java
// Order 안에 정의
public boolean canCancel(LocalDateTime now) {
    return isPaid() && now.isBefore(deliveryStartsAt);
}
```

`order.canCancel(now)` 호출에는 어떤 주문의 규칙인지 드러난다. 여러 객체의 협력이나 외부 시스템 조회가 필요하면 그 의존성을 받는 도메인 서비스가 더 적합하다.

## 왜 남용되기 쉬운가

공개 정적 메서드는 어디서나 바로 호출할 수 있다. 외부 응답을 읽는 규칙까지 그렇게 연결하면 호출자가 의존 대상을 드러내지 않고, 테스트에서 다른 응답을 주려 할 때도 대체 지점을 찾기 어렵다. 특정 모듈 안에서만 쓰는 보조 도구(helper)는 그 모듈의 접근 범위 안에 두고, 여러 호출자가 공통으로 쓰는 상태 없는 변환만 공개한다.

## References

- [Lombok · @UtilityClass가 바꾸는 멤버와 정적 import 제약](https://projectlombok.org/features/experimental/UtilityClass)
- [devkuma: `@UtilityClass`](https://www.devkuma.com/docs/java/lombok/utility-class/)
- [Avoid Utility Classes](https://www.vojtechruzicka.com/avoid-utility-classes/)
- [객체지향 프로그래밍으로 유틸리티 클래스를 대체하자](https://www.mimul.com/blog/oop-alternative-to-utility-classes/)
- [[Java] utility class는 무엇으로 구현하는 것이 좋을까?](https://seoarc.tistory.com/122)
- [Baeldung: Helper vs Utility Classes](https://www.baeldung.com/java-helper-vs-utility-classes)
