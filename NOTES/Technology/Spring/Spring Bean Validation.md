---
id: 60
slug: bean-validation-valid-and-validated
title: "Bean Validation with @Valid and @Validated"
summary: "중첩 DTO에는 `@Valid`로 검증을 전파하고, 서비스 메서드 검증에는 빈 클래스의 `@Validated`를 씀"
tags:
  - technology
  - spring
  - java
  - validation
  - bean-validation
  - spring-mvc
created: 2026-04-20
updated: 2026-12-07
---

# Bean Validation with @Valid and @Validated

요청에 계정 목록 한 개가 들어 있어도 그 계정의 필수 이름이 비어 있을 수 있다. 목록의 길이, 원소의 존재, 원소 내부의 필드는 서로 다른 검증 대상이다. 또 어느 진입점에서 검증을 시작했는지에 따라 오류를 받는 곳이 달라진다.

## 1. `@Valid`와 `@Validated`가 적용되는 위치

검증기는 실행 시점에 제약을 검사한다. `@NotNull`과 `@Size`는 값 하나가 지켜야 할 조건이고, `@Valid`는 그 값이 참조하는 객체의 제약까지 따라가라는 표시다. MVC는 요청 파라미터의 `@Valid`로 DTO 검증을 시작할 수 있다. 서비스 빈의 `@Validated`는 프록시 기반 메서드 검증의 대상을 표시한다. 같은 DTO라도 등록·수정 시 서로 다른 그룹을 검사해야 하면 Spring의 `@Validated(그룹.class)`로 검사할 그룹을 선택할 수 있다.

## 2. 요청 DTO와 컨트롤러 메서드는 어디서 검증하나?

다음은 Spring MVC 컨트롤러의 요청 객체와 핸들러 메서드다. Bean Validation 제공자가 구성돼 있다고 가정한다.

```java
public record CreateUserRequest(
    @NotBlank String name,
    @Email String email
) {}
```

```java
@RestController
class UserController {
    @PostMapping("/users")
    public ResponseEntity<Void> create(@RequestBody @Valid CreateUserRequest request) {
        return ResponseEntity.ok().build();
    }
}
```

요청 본문에 `{"name":"","email":"a@example.com"}`이 들어오면 `@NotBlank` 때문에 `MethodArgumentNotValidException`이 발생한다. 위 선언에서는 `@Valid`가 요청 DTO의 제약을 검사하고, 바로 뒤에 `Errors`나 `BindingResult`가 없다. `@Email`은 null을 허용하므로 이메일 자체도 필수라면 별도의 필수 제약을 둔다.

### 인자 하나의 오류와 메서드 전체의 오류

MVC 내장 메서드 검증은 Spring 6.1부터 지원한다. 이를 쓰려면 컨트롤러 클래스의 `@Validated`를 제거한다. 요청 인자와 반환값 검증은 실행 시점이 다르다. 다음은 컨트롤러에 `BindingResult`가 없고 예외 처리를 재정의하지 않은 Spring MVC 7.0.11에서 확인한 결과다.

앞의 `ResponseEntity<Void>` 메서드를 다음 **숫자를 반환하는** 메서드로 교체한다. 아래 두 선언은 같은 자리에 한 번에 하나씩 둔다. 이름이 비어 있는 DTO와 유효한 DTO를 각각 보내고, 두 번째 선언에는 `?qty=1`을 붙인다.

```java
// 반환값에만 숫자 제약이 있는 경우
@PostMapping("/users")
@Min(1)
public int create(@RequestBody @Valid CreateUserRequest request) {
    return 0;
}
```

```java
// 같은 반환값 제약에 인자 제약 하나를 더한 경우
@PostMapping("/users")
@Min(1)
public int create(@RequestBody @Valid CreateUserRequest request,
                  @RequestParam("qty") @Min(1) int qty) {
    return 0;
}
```

| 컨트롤러 선언과 입력 <!-- row-header --> | 실패 시점 | 예외와 HTTP 상태 |
| --- | --- | --- |
| `@RequestBody @Valid` DTO에 빈 이름. 메서드 반환값에만 `@Min(1)` 추가 | 본문 인자를 만들 때. 컨트롤러 호출 전 | `MethodArgumentNotValidException`, 400 |
| 같은 요청에 유효한 이름을 보내고 컨트롤러가 `0` 반환 | 컨트롤러 실행 후 반환값 검사 | `HandlerMethodValidationException`, 500 |
| 인자에 `@RequestParam @Min(1) int qty`도 선언. `qty=1`이고 DTO 이름만 비어 있음 | 메서드 인자 검사에서 중첩 DTO 제약까지 확인 | `HandlerMethodValidationException`, 400 |

### `BindingResult`로 직접 처리할 수 있는 오류

요청 DTO로 전파된 검증에서 필드 오류가 났을 때는 DTO 바로 뒤에 `Errors`나 `BindingResult`를 두어 컨트롤러에서 처리할 수 있다. 다음은 같은 경로의 대체 핸들러다. 인자 오류가 본문까지 전달되는지 보려고 반환값 제약은 뺐다.

```java
@PostMapping("/users")
public ResponseEntity<String> create(@RequestBody @Valid CreateUserRequest request,
                                     BindingResult errors,
                                     @RequestParam("qty") @Min(1) int qty) {
    if (errors.hasFieldErrors("name")) {
        return ResponseEntity.status(422).body("name");
    }
    return ResponseEntity.ok("ok");
}
```

| 이름과 수량 <!-- row-header --> | 핸들러 본문 진입 | 응답을 결정한 곳 |
| --- | --- | --- |
| 빈 이름, `qty=1` | 진입함 | DTO의 `name` 오류가 `errors`에 들어와 컨트롤러가 422를 반환한다. |
| 유효한 이름, `qty=0` | 진입 전 중단 | 숫자 인자 자체의 `@Min` 위반으로 MVC가 `HandlerMethodValidationException`을 발생시켜 400을 반환한다. |

Spring MVC 7.0.11에서 두 번째 요청은 `BindingResult errors`를 `int qty` 바로 뒤로 옮겨도 같은 400이었다. MVC는 객체 안으로 전파된 검증 오류를 바로 뒤의 일치하는 `BindingResult`에 담는다. DTO와 수량이 둘 다 잘못되면 수량에 직접 걸린 제약 위반이 남아 핸들러에 진입할 수 없다.

DTO 타입이어도 **인자 자체**에 건 제약은 같은 경계를 따른다. DTO 인자를 `@RequestBody(required = false) @NotNull @Valid`로 바꾼 뒤 `POST /users?qty=1`에 빈 JSON 요청 본문(0바이트)을 보낸다. 바로 뒤에 `BindingResult`가 있어도 인자의 `@NotNull` 위반으로 `HandlerMethodValidationException`과 400을 받는다. 반환값에 건 제약은 핸들러가 실행되어 값을 돌려준 뒤에 검사한다.

## 3. 목록이 비어 있는 것과 원소가 잘못된 것은 어떻게 다를까?

```java
public class RequestUser {

    @Valid
    @NotNull
    @Size(min = 1)
    private List<SnsAccount> snsAccounts;
}
```

`@NotNull`은 목록 자체가 null인 경우, `@Size(min = 1)`은 빈 목록인 경우를 잡는다. `@Valid`는 목록 안의 각 `SnsAccount`로 검증을 전파한다. 이름이 `@NotBlank`인 계정 한 개의 이름만 빈 문자열이라면 목록의 길이는 통과하고 그 계정의 이름에서 실패한다. null 원소는 전파할 객체가 없으므로 `@Valid`만으로 거절되지 않는다. null 원소도 금지할 때는 타입 인자에 `List<@NotNull SnsAccount>`처럼 원소 제약을 추가한다.

### `@Valid`를 목록 원소의 타입에 붙이는 경우

같은 요구를 타입 인자에 전파 경로가 보이게 선언할 수도 있다. `@NotEmpty`는 목록 자체가 null이거나 비어 있는 경우를 거절한다. `@Valid`는 필드와 원소에 겹쳐 붙이지 않고 원소 쪽에 한 번 둔다.

```java
record SnsAccount(@NotBlank String name) {}
record AccountBatch(@NotEmpty List<@NotNull @Valid SnsAccount> accounts) {}
```

```java
var blankName = new AccountBatch(List.of(new SnsAccount("")));
var missingAccount = new AccountBatch(Collections.singletonList(null));

var nameErrors = validator.validate(blankName);
var elementErrors = validator.validate(missingAccount);
```

여기서 `validator`는 `jakarta.validation.Validator`다. 첫 결과에는 0번째 계정의 `name`에 대한 `@NotBlank` 위반이 하나, 두 번째 결과에는 0번째 원소 자체의 `@NotNull` 위반이 하나 있다. 빈 이름을 채우는 것과 null 원소를 제거하는 것은 서로 다른 수정이다.

JDK 21, Jakarta Validation 3.0.2, Hibernate Validator 8.0.1.Final에서 두 위반의 경로를 출력하면 각각 `accounts[0].name`과 `accounts[0].<list element>`였다. 경로의 문자열 표기는 제공자에 따라 달라질 수 있다.

## 4. 서비스 메서드가 같은 수량을 다르게 받는 이유

서비스 빈의 메서드 검증을 활성화하고 빈 클래스에 `@Validated`를 붙인 예다. 일반 Spring 구성에서는 `MethodValidationPostProcessor`를 등록할 수 있다.

클래스의 `@Validated`는 이 빈을 프록시 검증 대상으로 지정한다. 등록과 수정에 서로 다른 그룹을 쓴다면, 이렇게 선택된 빈의 메서드에 `@Validated(Update.class)`를 붙여 그 메서드에서 검사할 그룹을 바꿀 수 있다. 메서드에만 붙이면 빈 자체를 프록시 검증 대상으로 선택하는 역할까지 하지는 않는다.

```java
@Service
@Validated
public class QuantityService {
    public int accept(@Min(1) int quantity) {
        return quantity;
    }

    public int forward(int quantity) {
        return accept(quantity);
    }
}
```

다른 빈이 주입받은 `service.accept(0)`을 호출하면 프록시가 `@Min(1)`을 검사해 본문에 들어가기 전에 실패한다. `service.forward(0)`에는 진입점의 제약이 없고 내부의 `accept` 호출은 프록시를 거치지 않아 `0`을 반환한다. 두 진입점에서 모두 수량을 보장해야 한다면 공개 메서드 양쪽에 제약을 붙이거나 값 객체의 생성 규칙으로 둔다.

## 5. 문자열을 enum 이름으로 제한하기

서비스별 전화번호 형식이나 허용할 상태 이름처럼 여러 요청이 같은 입력 규칙을 사용한다면 `@Constraint` 어노테이션과 `ConstraintValidator`를 만든다. 다음 어노테이션과 검증기는 각각 별도 파일에 둔다.

```java
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = EnumValidator.class)
public @interface EnumValid {
    Class<? extends Enum<?>> value();
    String message() default "허용되지 않는 값입니다";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
```

```java
public class EnumValidator implements ConstraintValidator<EnumValid, String> {
    private Set<String> names;

    @Override
    public void initialize(EnumValid rule) {
        names = Arrays.stream(rule.value().getEnumConstants())
            .map(Enum::name)
            .collect(Collectors.toSet());
    }

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        return value == null || names.contains(value);
    }
}
```

```java
enum OrderStatus { APPROVED, REJECTED }

class UpdateRequest {
    @NotNull
    @EnumValid(OrderStatus.class)
    String status;
}
```

`"APPROVED"`는 통과하고 `"UNKNOWN"`은 실패한다. 검증기가 null을 허용하므로 필수인 `UpdateRequest.status`에는 `@NotNull`을 함께 둔다.

### `@Target`과 제약을 붙일 위치

`@Target`이 `FIELD`·`PARAMETER`이면 필드와 파라미터에만 붙일 수 있다. 여러 필드를 함께 보는 규칙이면 `TYPE`, 메서드 반환값이면 `METHOD`, 제약 어노테이션을 조합한다면 `ANNOTATION_TYPE`처럼 적용 위치와 검증할 타입을 맞춘다. 오류 메시지는 어떤 입력이 허용되는지 호출자가 알 수 있게 정한다.

예를 들어 시작일이 종료일보다 늦을 수 없다는 규칙은 어느 한 필드만 받아서는 판단할 수 없다. 클래스에 붙일 제약을 선언하고 두 날짜가 있는 객체를 검증기에 전달한다. 같은 규칙을 여러 DTO에서 공유할 때 어노테이션을 만들면 허용값과 메시지도 한 곳에서 관리할 수 있다.

## 6. `LocalValidatorFactoryBean`으로 직접 검증하거나 빈을 주입하기

`LocalValidatorFactoryBean`은 Bean Validation 제공자를 Spring에서 구성하고 `jakarta.validation.Validator`와 Spring의 `Validator` 인터페이스로 사용할 수 있게 한다. 직접 검증이 필요한 곳에 주입하거나, Spring이 생성하는 사용자 정의 `ConstraintValidator`에 필요한 빈을 주입할 수 있다.

예를 들어 HTTP를 거치지 않고 DTO를 검사하는 배치에서도 `jakarta.validation.Validator.validate(dto)`를 호출해 반환된 위반 목록을 살필 수 있다. 어떤 진입점에서 같은 규칙을 실행할지 정해 두면 검증 로직을 복제할 필요가 줄어든다.

## References

- [Spring MVC 7.0.11 · 인자와 반환값의 검증 여부를 결정하는 코드](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-web/src/main/java/org/springframework/web/method/HandlerMethod.java)
- [Spring MVC 7.0.11 · BindingResult에 담을 오류와 예외가 되는 오류](https://github.com/spring-projects/spring-framework/blob/v7.0.11/spring-web/src/main/java/org/springframework/web/method/annotation/HandlerMethodValidator.java#L93-L113)
- [Spring MVC의 요청 객체 검증과 메서드 검증](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html)
- [Spring의 Bean Validation 구성과 커스텀 검증기](https://docs.spring.io/spring-framework/reference/core/validation/beanvalidation.html)
- [Spring Validated · 빈 클래스 선택과 메서드별 검증 그룹](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/validation/annotation/Validated.html)
- [Jakarta Validation 3.1의 연쇄 검증과 컨테이너 원소 제약](https://jakarta.ee/specifications/bean-validation/3.1/jakarta-validation-spec-3.1.html)
- [커스텀 제약 구성 예제](https://www.baeldung.com/spring-mvc-custom-validator)
- [@Target의 적용 위치](https://velog.io/@ysm103408/JAVA-Target-annotation-%EC%95%8C%EC%95%84%EB%B3%B4%EA%B8%B0) · [@Valid 사용 예](https://developerbee.tistory.com/247) · [중첩 객체 검증 예제](https://lemontia.tistory.com/999)
