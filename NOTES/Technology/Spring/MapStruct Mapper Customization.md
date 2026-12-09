---
id: 72
slug: mapstruct-mapper-customization
title: "MapStruct Mapper Customization"
summary: "단위 변환은 `@Named` 메서드를 `qualifiedByName`으로 연결하고, 비즈니스 규칙은 도메인이나 서비스에 둠"
tags:
  - technology
  - spring
  - java
  - mapstruct
  - mapper
  - qualifiedbyname
created: 2026-04-20
updated: 2026-12-07
---

# MapStruct Mapper Customization

MapStruct는 같은 이름의 필드를 옮기는 Java 코드를 빌드할 때 만든다. 단위가 다른 두 숫자처럼 이름만으로 변환 방법을 정할 수 없는 필드는 변환 함수를 지정하고, 업무 상태에 따른 판단은 도메인이나 서비스에 둔다.

## MapStruct가 컴파일할 때 만드는 코드

MapStruct의 annotation processor는 매퍼 인터페이스를 읽고 getter·생성자·setter와 변환 메서드를 호출하는 Java 구현을 생성한다. 반복되는 DTO 변환을 매번 작성할 필요가 줄고, 런타임에 리플렉션으로 필드를 탐색하는 비용도 들지 않는다. 한 필드의 결과가 예상과 다르면 생성된 매퍼에서 대입 순서와 호출한 메서드를 따라갈 수 있다.

## 커스텀 매핑이 필요한 순간

정수 `inch`를 실수 `centimeter`에 그대로 복사하면 Java 타입은 호환돼도 단위가 틀린다. 아래 매퍼는 두 속성을 연결하면서 `org.mapstruct.Named`로 표시한 변환 메서드까지 지정한다.

```java
@Mapper
public interface UserMapper {
    @Mapping(source = "inch", target = "centimeter", qualifiedByName = "inchToCentimeter")
    UserBodyValues toMetric(UserBodyImperialValuesDTO dto);

    @Named("inchToCentimeter")
    static double inchToCentimeter(int inch) {
        return inch * 2.54;
    }
}
```

입력의 `inch`가 10이면 생성된 `toMetric`은 `inchToCentimeter(10)`을 호출해 `centimeter`에 `25.4`를 넣는다. `qualifiedByName`을 `"inchToCentimeters"`로 바꿨는데 그 이름과 타입에 맞는 메서드가 없다면 annotation processor가 컴파일 중 매핑 오류를 보고한다. 실행 결과가 이상할 때는 생성된 `UserMapperImpl`에서 대상 속성에 어떤 값을 넘겼는지 확인할 수 있다.

### 속성 경로, expression, 변환 메서드 중 고르기

이름과 타입이 같은 속성은 기본 매핑에 맡긴다. 주소의 도시만 결과에 꺼낸다면 `@Mapping(source = "address.city", target = "city")`처럼 중첩 경로를 명시할 수 있다. enum·코드를 표시 문자열로 바꾸거나 단위와 포맷을 바꾸는 연산은 커스텀 메서드로 표현한다. 짧고 한 매핑에서만 쓰는 계산은 `expression`으로도 넣을 수 있다. 여러 DTO가 공유하는 계산은 이름 있는 메서드로 두면 고른 변환을 읽고 따로 테스트하기 쉽다. Spring 빈으로 주입할 매퍼는 `@Mapper(componentModel = "spring")`로 등록한다.

## 매퍼와 서비스가 결정할 일

인치를 센티미터로 바꾸는 공식은 주문 상태가 달라도 같다. 화면에 표시할 날짜 형식이나 enum 설명을 바꾸는 작업도 매퍼 또는 뷰 모델을 조립하는 계층에 둘 수 있다. 할인 자격이나 배송 허용 여부는 정책이 바뀌면 DTO 구조가 그대로여도 달라진다. 그 결정은 도메인이나 서비스가 맡고 매퍼에는 결정된 값을 넘긴다. 그래야 다른 화면에서도 같은 판정을 재사용하고, 정책 변경을 매퍼마다 반영하는 일을 피할 수 있다.

## References

- [MapStruct · 한정자로 매핑 메서드 선택](https://mapstruct.org/documentation/stable/reference/html/index.html#selection-based-on-qualifiers)
- https://www.baeldung.com/mapstruct-custom-mapper
