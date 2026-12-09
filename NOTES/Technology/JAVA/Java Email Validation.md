---
id: 39
slug: email-address-validation
title: "Email Address Validation"
summary: "Bean Validation에서는 `@Email`을 우선하고, 엄격한 형식은 추가 패턴으로, 메일함 접근은 인증 메일로 확인함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Email Address Validation

가입 폼에서 확인할 수 있는 것은 입력한 주소의 모양이다. `@Email`로 형식을 검사하고 필수 입력은 별도로 검증한다. 사용자가 그 주소로 메일을 받을 수 있는지는 인증 메일에 응답해야 알 수 있다.

## 가장 단순한 형식 검증

```java
String regex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$";
Pattern.matches(regex, "user@example.com"); // true
Pattern.matches(regex, "user@.");          // true
```

두 번째 주소도 통과한다. `@` 오른쪽에 점 하나만 있어도 문자 집합 `[A-Za-z0-9.-]+`를 만족하기 때문이다. 반대로 국제화된 주소에 들어갈 수 있는 비ASCII 문자는 이 패턴에서 모두 거절된다. 이 결과로 확인한 것은 입력이 **이 패턴에 맞는다**는 사실이다.

### regex만으로 끝내기 어려운 이유

단순 패턴, 도메인 구조까지 제한하는 패턴, 유니코드를 허용하는 패턴은 허용하는 문자열의 집합이 다르다. RFC의 예외까지 한 정규식으로 다루려고 하면 변경할 때마다 어떤 주소를 새로 거절하는지 파악하기 어렵다. 로그인·가입 화면이 받을 주소와 서비스가 추가로 제한할 도메인을 먼저 정하고, 보통 주소와 함께 통과하면 안 되는 주소도 예제로 남긴다.

## Bean Validation과 함께 쓰는 예

```java
public class SignupRequest {
    @Email
    @NotBlank
    private String email;
}
```

Bean Validation이 있는 서비스에서는 직접 정규식을 관리하기 전에 `@Email`을 사용한다. `validator.validate(request)`를 호출하거나 프레임워크가 요청 검증을 실행할 때, 검증 구현이 허용하는 메일 형식인지 검사한다. 표준은 세부 형식 판정을 구현에 맡기며 `null`은 `@Email`을 통과한다. 필수 필드에는 `@NotBlank`를 함께 두어 누락, 빈 문자열, 공백뿐인 문자열도 거절한다.

특정 도메인만 서비스에 가입할 수 있다면 `@Email(regexp = ...)`로 기본 이메일 검사에 그 조건을 더할 수 있다. 주소 표기를 검사하는 규칙과 가입 자격으로 선택한 도메인 제한을 구분하면, 나중에 허용 도메인을 넓힐 때 고칠 곳도 분명하다.

## 무엇을 검증하지 못하는가

`@Email`이나 정규식을 통과했다는 사실만으로 도메인이 존재하는지, 사서함이 메일을 받을 수 있는지, 입력한 사람이 그 메일을 읽을 수 있는지는 알 수 없다. 가입 확인 메일의 링크를 열거나 코드를 제출하게 하면 **그 시점의 메일함 접근**을 확인할 수 있다.

### 계정 활성화와 대량 발송의 판단 기준

계정 활성화의 조건이 메일함 접근 확인이라면 가입 필드가 형식 검사를 통과한 뒤에도 인증이 끝날 때까지 기다린다. 이후 마케팅 등 대량 메일을 보낼 때는 반송(bounce)을 추적한다. 과거에 인증에 성공한 주소도 나중에 사라지거나 발송에 실패할 수 있기 때문이다.

## References

- [Jakarta Validation · @Email의 null 처리와 추가 패턴](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta/validation/constraints/Email.html)
- [OWASP · 메일 주소의 형식 검사와 메일함 접근 확인](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html#email-address-validation)
- [Baeldung: Email Validation in Java](https://www.baeldung.com/java-email-validation-regex)
- [GeeksforGeeks: Check if Email Address is Valid](https://www.geeksforgeeks.org/java/check-email-address-valid-not-java/)
