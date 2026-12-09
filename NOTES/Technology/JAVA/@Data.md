---
id: 22
slug: lombok-data-on-dtos-and-jpa-entities
title: "@Data on DTOs and JPA Entities"
summary: "가변 DTO에 `@Data`를 붙이면 접근자와 필드 기반 동등성 메서드가 생기며, JPA 엔티티는 상태 변경 경로와 동등성 기준을 직접 정함"
tags:
  - java
  - lombok
  - data
created: 2026-04-05
updated: 2026-12-07
---

# @Data on DTOs and JPA Entities

`@Data`를 붙이면 한 객체의 수정 방법, 동등성 비교, 로그 표현이 함께 결정된다. 요청 DTO에서는 편리하지만 JPA 엔티티에서는 필드 변경이나 연관관계 접근까지 영향을 받으므로 필요한 메서드를 따로 고를 이유가 생긴다.

## `@Data`가 실제로 만드는 것

다음 `MemberDto`에 `@Data`를 붙였을 때의 기본 동작을 다섯 애너테이션으로 풀어 쓰면 다음과 같다.

```java
@Getter
@Setter
@ToString
@EqualsAndHashCode
@RequiredArgsConstructor
public class MemberDto {
    private final Long id;
    private String name;
}
```

`new MemberDto(42L)`로 만든 객체에는 `getId()`, `getName()`, `setName(...)`이 생긴다. `id`는 `final`이라 setter가 없다. 직접 작성한 생성자가 없으면 초기화되지 않은 `final` 필드와 초기값 없는 `@NonNull` 필드를 받는 생성자를 만든다. 접근자는 기본적으로 `public`이다. `static` 필드는 건너뛰고, `transient` 필드는 `equals`와 `hashCode` 계산에서 제외한다. 즉 호출자가 어떤 필드를 바꾸고 어떤 두 객체를 같다고 볼지도 함께 정해진다.

## DTO에서는 왜 상대적으로 괜찮은가

```java
@Data
public class CreateOrderRequest {
    private String ordererName;
    private String address;
    private Integer quantity;
}
```

요청 바인더가 새 객체를 만든 뒤 `setAddress(...)`로 값을 채우고 서비스가 `getAddress()`로 읽는다면 두 접근자는 DTO의 쓰임에 맞는다. 생성된 `toString()`과 필드 기반 동등성까지 쓸지는 별도 결정이다. 예를 들어 요청 수신과 처리 사이에만 쓰는 가변 DTO에도 주소가 들어 있으므로, 로그에는 공개해도 되는 항목만 남겨야 한다.

## 엔티티와 도메인 모델에서는 왜 위험한가

```java
@Data
@Entity
public class Order {
    @Id @GeneratedValue
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private Member member;
}
```

### 저장 전후에 같은 주문을 찾을 수 있을까?

```java
Order order = new Order();
Set<Order> pending = new HashSet<>();
pending.add(order);          // id == null
order.setId(42L);            // DB가 ID를 부여한 상황을 흉내 냄
boolean found = pending.contains(order);
```

`id`가 `hashCode()`에 참여하면 같은 인스턴스도 저장 전후에 해시가 달라질 수 있다. `HashSet`은 조회할 때의 해시로 후보를 찾기 때문에 `found`가 `false`일 수 있다. 중복 판정에 쓸 키는 집합에 있는 동안 고정해야 한다. 생성 ID로 식별하려면 ID가 확정된 뒤 그 값 자체를 보관하는 방법도 있다.

### 엔티티가 허용할 변경과 출력

주소 변경에 검증이 필요하면 공개 setter가 그 검증을 우회하는 경로가 된다. 다음 주문에는 ORM이 호출할 기본 생성자를 두고, 주소를 바꾸는 호출은 `changeAddress`로 모은다.

```java
@Getter
@Entity
public class Order {
    @Id @GeneratedValue
    private Long id;
    private String address;

    protected Order() {}

    public void changeAddress(String address) {
        if (address == null || address.isBlank()) {
            throw new IllegalArgumentException("address must not be blank");
        }
        this.address = address;
    }
}
```

출력 메서드도 연관관계의 영향을 받는다. `Order.toString()`이 `member`를 읽으면 지연 로딩이 일어날 수 있고, `Member.toString()`이 주문 목록까지 출력하면 서로를 다시 따라갈 수 있다. 로그에 필요한 필드를 명시하고 동등성에 사용할 필드는 별도로 정한다.

## `@Data`보다 나은 조합이 자주 있다

| 객체가 제공할 계약 <!-- row-header --> | Lombok과 메서드 선택 |
| --- | --- |
| 필드별 읽기·쓰기가 필요한 요청/응답 DTO | 접근자만 필요하면 `@Getter`와 `@Setter`를 고른다. 필드 기반 동등성과 출력까지 적합할 때 `@Data`를 쓴다. |
| 생성 시 값이 정해지는 응답 DTO나 값 객체 | 명시적 생성자와 읽기 접근자, 또는 `@Value`로 생성 후 재할당을 제한한다. |
| 엔티티·애그리거트 등 도메인 모델 | 필요한 getter와 생성자만 열고 상태 변경과 동등성의 조건을 직접 정의한다. |
| 로그에 일부 필드만 남길 수 있는 객체 | `@ToString`에 포함할 필드를 정하거나 출력 메서드를 직접 작성한다. |

팀에서 생성 규칙을 정해 두지 않았다면 호출자가 실제로 쓸 메서드부터 선택하면 된다. 나중에 추가한 필드 하나가 기존 객체의 해시나 로그 내용까지 바꿀지 확인하기도 쉽다.

## Maven에서 생성된 메서드가 보이지 않을 때

JDK 23 이상으로 빌드하거나 JDK 9 이상에서 `module-info.java`로 모듈을 빌드하면 Lombok을 컴파일 의존성과 annotation processor 양쪽에 등록한다. 프로세서가 실행되어야 호출하는 코드에서 생성된 접근자와 생성자를 쓸 수 있다.

## References

- [Lombok · @Data가 생성하거나 생략하는 메서드](https://projectlombok.org/features/Data)
- [Java Set · 동등성에 참여하는 필드를 바꿀 때의 계약](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
- [Lombok Maven 설정](https://projectlombok.org/setup/maven)
- [@Data 어노테이션 사용해야 되나?](https://medium.com/mo-zza/data-%EC%96%B4%EB%85%B8%ED%85%8C%EC%9D%B4%EC%85%98-%EC%82%AC%EC%9A%A9%ED%95%B4%EC%95%BC-%EB%90%98%EB%82%98-34d04fb23fea)
