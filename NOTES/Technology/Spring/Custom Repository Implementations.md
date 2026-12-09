---
id: 63
slug: custom-repository-fragments-in-spring-data-jpa
title: "Custom Repository Fragments in Spring Data JPA"
summary: "공통 동작을 인터페이스와 구현으로 묶어 필요한 저장소마다 같은 프래그먼트를 조합함"
tags:
  - technology
  - spring
  - java
  - spring-data-jpa
  - repository
  - extension
created: 2026-04-20
updated: 2026-12-07
---

# Custom Repository Fragments in Spring Data JPA

`UserRepository`의 기본 CRUD를 쓰면서 활성 사용자만 읽는 메서드를 직접 구현하려면, 어느 인터페이스의 이름에 `Impl`을 붙여야 할까? Spring Data는 저장소에 조합할 기능을 **프래그먼트 인터페이스와 그 구현**으로 연결한다.

## 1. 저장소 프래그먼트가 필요한 경우

단순 CRUD와 파생 쿼리로 해결되는 일은 기본 저장소가 담당한다. 조건을 조합하는 복잡한 조회, JDBC와 외부 검색을 함께 쓰는 데이터 접근, 여러 저장소에서 공유할 저장 규칙이 생기면 그 기능만 프래그먼트로 분리할 수 있다. 기본 CRUD와 Querydsl 같은 기능도 같은 저장소에 조합할 수 있어 호출자는 하나의 저장소 인터페이스를 사용한다.

## 2. 인터페이스·구현·저장소를 연결하기

```java
interface CustomizedUserRepository {
    List<User> findActiveUsers();
}

class CustomizedUserRepositoryImpl implements CustomizedUserRepository {
    private final EntityManager em;

    CustomizedUserRepositoryImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<User> findActiveUsers() {
        return em.createQuery("select u from User u where u.active = true", User.class)
            .getResultList();
    }
}

interface UserRepository extends CrudRepository<User, Long>, CustomizedUserRepository {}
```

`UserRepository`는 `CrudRepository`와 `CustomizedUserRepository`를 함께 상속한다. 기본 접미사 `Impl`을 붙일 대상은 프래그먼트 인터페이스이므로 구현 이름은 `CustomizedUserRepositoryImpl`이다. 과거에는 저장소 이름에서 `UserRepositoryImpl` 하나를 찾았으나 이 단일 구현 관례는 deprecated다.

## 3. 여러 저장소에서 공통 동작 재사용하기

구현은 의존성을 주입받고 AOP도 적용할 수 있는 일반 Spring 빈으로 만들 수 있다. 예제는 `EntityManager`를 받지만 JDBC나 검색 서비스도 사용할 수 있다. 여러 저장소가 같은 조회나 저장 정책을 공유한다면 해당 저장소들이 같은 프래그먼트 인터페이스를 확장한다. 예를 들어 다음 인터페이스를 실제 구현과 함께 조합하면 기본 `save`의 시그니처를 재사용할 수 있다.

```java
interface CustomizedSave<T> {
    <S extends T> S save(S entity);
}
```

가령 위 `UserRepository`와 별도의 `DocumentRepository`가 동일한 저장 전처리를 사용한다면 두 인터페이스의 상속 선언은 다음과 같다. `CustomizedSaveImpl<T>`에 구현을 한 번 두고 필요한 저장소에만 조합한다.

```java
interface UserRepository extends CrudRepository<User, Long>,
        CustomizedUserRepository, CustomizedSave<User> {}

interface DocumentRepository extends CrudRepository<Document, Long>,
        CustomizedSave<Document> {}
```

### 기본 `save`와 같은 시그니처의 우선순위

시그니처가 겹치면 사용자 정의 프래그먼트가 기본 저장소 구현보다 우선한다. 사용자 정의 프래그먼트끼리 겹치면 저장소 인터페이스에 선언한 순서도 영향을 준다. 기본 `save`까지 자동으로 연이어 실행되지는 않으므로 전처리와 실제 저장이 모두 필요하다면 커스텀 구현이 저장 동작까지 책임져야 한다. 변경하려는 책임이 서비스의 업무 규칙이면 저장소의 `save` 자체를 덮어쓸 필요가 있는지 먼저 본다.

예를 들어 모든 해당 엔티티의 저장 전처리는 공통 구현에 둘 수 있다. 반면 주문 승인과 알림 발송처럼 여러 작업을 조율하는 정책까지 `save`에 넣으면 어떤 저장소 호출이 업무를 시작하는지 알기 어려워진다. 이 경우 서비스가 저장과 후속 동작의 순서를 드러내는 편이 낫다.

## 4. 이름이 맞는데 구현을 찾지 못한다면

예를 들어 탐색 기준 패키지가 `example.accounts.repository`인 경우, 그 아래의 `CustomizedUserRepositoryImpl`은 자동 탐색 대상이다. 구현만 형제 패키지 `example.shared`로 옮기면 이름이 같아도 범위에서 벗어난다. 구현을 기준 패키지 아래로 되돌리면 다시 탐색할 수 있다.

### 기본 `Impl` 접미사를 변경한 구성

저장소 구성이 기본 탐색 규칙을 변경했다면 패키지와 함께 접미사를 맞춰야 한다.

```java
@Configuration
@EnableJpaRepositories(basePackages = "example.accounts.repository",
        repositoryImplementationPostfix = "Custom")
class RepositoryConfig {}
```

이 구성에서는 `CustomizedUserRepository`의 구현 이름이 `CustomizedUserRepositoryCustom`이어야 설정된 이름 규칙에 맞는다. `CustomizedUserRepositoryImpl`을 그대로 두고 패키지만 옮겨도 `Custom` 접미사로 바뀌지는 않는다.

Spring Data JPA 4.1.3과 H2 2.4.240에서 활성·비활성 사용자 한 명씩을 넣고 `Custom` 접미사로 등록했을 때, `findActiveUsers()`는 활성 사용자 한 명을 반환했다. 호출 횟수만 기록하는 공통 `CustomizedSaveCustom` 구현에는 사용자 저장소와 문서 저장소의 `save()`가 각각 한 번씩 전달됐다. 같은 구현을 둔 채 설정의 접미사만 `Different`로 바꾸자 기동 중 `findActiveUsers`를 엔티티 속성으로 해석할 수 없다는 `PropertyReferenceException`이 원인으로 나타났다. 구현을 연결하지 못한 메서드를 파생 쿼리로 해석한 결과다.

### 외부 JAR의 프래그먼트 등록

여러 애플리케이션이 공유하는 JAR라면 인터페이스와 구현을 외부 패키지에서 사용할 수 있게 공개한다. 예를 들어 Spring Data JPA 4.1에서는 JAR의 `META-INF/spring.factories`에 다음 매핑을 둘 수 있다.

```properties
example.accounts.repository.CustomizedUserRepository=example.shared.CustomizedUserRepositoryImpl
```

연결 여부는 저장소의 공개 메서드를 호출해 확인한다. 활성·비활성 사용자를 하나씩 넣었을 때 `userRepository.findActiveUsers()`가 활성 사용자 한 명만 돌려줘야 한다. 구현 빈이 목록에 보인다는 사실만으로는 그 저장소의 호출이 프래그먼트에 전달됐는지 판단할 수 없다.

## References

- [Spring Data JPA 프래그먼트의 조합과 우선순위](https://docs.spring.io/spring-data/jpa/reference/repositories/custom-implementations.html)
- [Spring Data JPA 4.1의 외부 프래그먼트 등록](https://docs.spring.io/spring-data/jpa/reference/4.1/repositories/custom-implementations.html)
