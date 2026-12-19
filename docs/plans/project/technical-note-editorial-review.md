# Technical Note Editorial Review

This review covers all 67 Technology notes as of December 6, 2026. It proposes new summaries for all 67 and title changes for 44. The other 23 titles already identify their topic. Each entry pairs a proposed Korean summary with a finding from the original Markdown. An arrow shows the original title followed by the proposed title. Examples were reviewed as written, with official references cited where a correction depends on API or release behavior. [Technical Note Writing Standard](../../policies/archive/note/technical-note-writing-standard.md)

**Applied December 7, 2026.** The metadata pass applied the 67 summaries and 44 title changes below. All 16 search checks passed against the index regenerated for that pass. Subsequent chapter revisions refined some of those titles and summaries. The original titles, findings and line numbers describe the notes at revision `b3d0b3f`. The search table compares that baseline with the proposed titles and tags. Note links open the revised files. [Subsequent chapter reviews](./technical-note-depth-review.md)

[Java · 28](#java) · [Spring · 37](#spring) · [Database · 1](#database) · [Messaging · 1](#messaging)

## Findings across the archive

- **All 67 baseline summaries ended with “정리한 노트.”** The proposed summaries answer a reader's question and end in a Korean nominal form. The two neighboring file notes illustrate the difference. One explains how to prepare an output path and close its stream. The other tells the reader which API returns a file's byte count. Median summary length falls from 71 to 60 characters, counting spaces and omitting Markdown backticks.
- **Name the decision or the API that distinguishes the note.** Within Java, 11 titles start with the collection name. Keep it where the language defines the answer, as in argument passing. In Spring, keep product names such as Spring Data JPA. Its query-method and projection notes answer different questions, one about expressing a query and the other about shaping its result.
- **Nine body headings differ from the displayed title** after ignoring inline-code markup. They concern `@NotNull`/`@Size`, call by value, `Hashtable`, no-args constructors, `orElse`/`orElseGet`, string joining, Hibernate parameter padding, JPA properties, and JDBC batching. Align the Markdown H1 when adopting a title. Two Spring notes also contain an empty section in the reader's outline. [Event publishing](../../../NOTES/Technology/Spring/Spring%20Event%20Publishing.md) · [Request mapping](../../../NOTES/Technology/Spring/Spring%20Request%20Mapping.md)
- **All 66 notes with source URLs already collect them under a final `## References` heading.** Kafka has no source links. Its lag formula would benefit from a citation that identifies the measurement. Individual references below support technical corrections where versions or API behavior affect the advice.

## Findings to address before reusing examples

These findings describe the December 6 baseline at `b3d0b3f`. For later chapter changes and their verification, see the depth review. [Subsequent verification](./technical-note-depth-review.md#december-8-check-of-the-writing-and-maintenance-guides)

- **Validation.** The enum validator returns `true` for every input. Show one allowed and one unknown value and make the predicate distinguish them, or label the snippet as a skeleton. [Enum validator](../../../NOTES/Technology/Spring/Spring%20Bean%20Validation.md)
- **Java declarations.** The generics note puts a type bound inside `Class<E extends Enum<E>>`. Declare `<E extends Enum<E>>` on the method and accept `Class<E>` as the parameter. The JPA constructor example assigns `this.name` without declaring a `name` field. Both examples need these corrections to compile as shown. [Generic enum parameter](../../../NOTES/Technology/JAVA/Java%20Generics%20Basics.md) · [JPA entity constructor](../../../NOTES/Technology/JAVA/No%20Args%20Constructor.md)
- **Record constructors.** The `Money` example accepts zero while its error message requires a positive amount. If zero is valid, change the message to “must be non-negative”. If amounts must be positive, reject zero as well. [Money constructor](../../../NOTES/Technology/JAVA/Java%20Records.md)
- **MySQL grouping.** The reported `ORDER BY NULL` result needs its version. MySQL 5.7 and earlier could implicitly sort groups. MySQL 8.0 removed that behavior. Use `SELECT name, COUNT(*) … GROUP BY name` to make the plan comparison meaningful with `ONLY_FULL_GROUP_BY`, and add an explicit `ORDER BY` when result order matters. [Original queries](../../../NOTES/Technology/DATABASE/MySQL%20Index%20and%20Query%20Planning.md) · [MySQL 8.0 sorting](https://dev.mysql.com/doc/refman/8.0/en/order-by-optimization.html) · [MySQL grouping rules](https://dev.mysql.com/doc/refman/8.0/en/group-by-handling.html)
- **Repository initialization.** `LAZY` verifies a repository on first use. `DEFERRED` also triggers initialization on `ContextRefreshedEvent`, so verification finishes before the application signals readiness. The current “later” wording obscures when startup can fail. [Bootstrap comparison](../../../NOTES/Technology/Spring/BootstrapMode%20for%20JPA.md) · [Spring Data JPA bootstrap modes](https://docs.spring.io/spring-data/jpa/reference/repositories/create-instances.html)

## Finding notes by API name

The archive indexes titles, tags, and body text. The generator strips inline code and fenced code blocks from the body and omits the summary. A visible API name can therefore be missing from search. The following checks used the project's search controller and its index generator on local copies of the Technology collection. [Search contract](../../policies/archive/note/archive-search-contract.md) · [December 6 index generator](https://github.com/chochita0311/chochita0311.github.io/blob/b3d0b3f88aca0f7e7ec069163a2606368d6499fd/scripts/generate-archives-index.mjs#L143-L156)

| Search queries | Result for the note that teaches the API |
| --- | --- |
| `peek`, `toMap`, `IdClass`, `EmbeddedId`, `getReferenceById`, `Column` | All six missed their notes in the December 6 baseline index and found them with the proposed titles and matching body H1s. |
| `createDirectories`, `computeIfAbsent`, `flushAutomatically`, `qualifiedByName`, `opsForValue` | The proposed titles alone still missed these five. Adding the respective method name as a tag made each query find its note. An occurrence in ordinary, indexable prose is another option. |
| `PK`, `publishing`, `efficiency` | These existing search terms disappear from their notes when the title and H1 change. The tags `pk`, `event-publishing`, and `string-concatenation-efficiency` preserve the three matches. |
| `orElseGet`, `java` | The Optional note already matched `orElseGet`. All 28 Java notes still matched `java` after the title changes because each has that tag. |

## Java

### Call by Value → How Java Passes Arguments

기본형은 값을, 객체는 참조값을 복사해 전달하므로 객체 상태 변경은 호출자에게 보이고 매개변수 재할당은 메서드 안에서만 반영됨

Put `changeName` and `replace` side by side and explain the two caller-visible results there. The later explanation of shared object state repeats the same distinction. [Note, originally line 51](../../../NOTES/Technology/JAVA/Call%20By%20Value.md)

### HashTable vs. ConcurrentHashMap → Hashtable vs. ConcurrentHashMap

동시 접근이 많은 새 코드에는 `ConcurrentHashMap`을 우선하고, 키가 없을 때만 추가하려면 `computeIfAbsent`를 씀

Both maps reject null keys and values. Modern `Hashtable` also implements `computeIfAbsent`. The race in the example comes from separate `containsKey` and `put` calls. Make `computeIfAbsent` searchable. [JDK Hashtable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Hashtable.html) · [Note, originally line 46](../../../NOTES/Technology/JAVA/HashTable%20vs.%20ConcurrentHashMap.md)

### Initialize New HashMap → HashMap vs. Map.of

수정할 맵은 `HashMap`에 `put`으로 채우고, 고정 맵은 크기에 따라 `Map.of`나 `Map.ofEntries`로 만듦

Use “unmodifiable” for the factory results. The map prevents entry changes, while mutable objects stored as keys or values can still change. Keep the double-brace example beside its anonymous-class cost. [JDK Map factories](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable) · [Note, originally line 26](../../../NOTES/Technology/JAVA/Initialize%20New%20HashMap.md)

### Java Email Validation → Email Address Validation

Bean Validation에서는 `@Email`을 우선하고, 엄격한 형식은 추가 패턴으로, 메일함 접근은 인증 메일로 확인함

Show a malformed address such as `user@.` that the sample regex accepts, so readers can see where the coarse prefilter stops. [Note, originally line 18](../../../NOTES/Technology/JAVA/Java%20Email%20Validation.md)

### Java File IO Basics → File I/O and Resource Cleanup

필요한 상위 폴더는 `Files.createDirectories`로 만들고, 스트림은 `try-with-resources`로 닫음

`logs/app.txt` has a parent, while a bare `app.txt` can yield a null `getParent()`. Show the condition before passing it to `createDirectories`. Put that API name in a tag or ordinary prose for search. [Note, originally line 19](../../../NOTES/Technology/JAVA/Java%20File%20IO%20Basics.md)

### Java File Size in Bytes → File Size in Bytes

새 코드에서는 `Files.size(path)`로 바이트 수를 구하고, 기존 `File` 객체에서는 `length()`도 쓸 수 있음

Lead with the two calls on the same file. A missing file makes `File.length()` return zero. `Files.size()` can throw `IOException` even after an existence check. Keep directory totals with the traversal caveat. [File.length](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/File.html#length()) · [Files.size](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#size(java.nio.file.Path)) · [Note, originally line 31](../../../NOTES/Technology/JAVA/Java%20File%20Size%20in%20Bytes.md)

### Java final Keyword → What final Restricts

`final`은 변수 재할당·메서드 재정의·클래스 확장을 막으며, 참조한 객체의 상태는 바뀔 수 있음

Open with `names.add(...)` and the rejected reassignment. Explain the difference once beside the example and retain the separate conditions for object immutability. [Note, originally line 24](../../../NOTES/Technology/JAVA/Java%20final%20keyword.md)

### Java Generics Basics → Generics and Type Safety

컴파일러가 `List<T>`의 원소 타입을 검사하며, 타입 소거로 실행 중에는 타입 인자 확인이 제한됨

`Class<E extends Enum<E>>` is an invalid parameter type. Declare the bound on the method, then accept `Class<E>`, as in `static <E extends Enum<E>> E[] constants(Class<E> type)`. [JDK Enum.valueOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String)) · [Note, originally line 57](../../../NOTES/Technology/JAVA/Java%20Generics%20Basics.md)

### Java Inner Interfaces → Nested Interfaces

한 타입 전용 콜백은 그 안에 두고, 여러 패키지가 공유하거나 독립된 계약은 최상위 인터페이스로 분리함

`JobRunner.run` is public but its `Callback` parameter type has package access. Say who should be able to supply a callback, then choose visibility that fits that audience. [Note, originally line 23](../../../NOTES/Technology/JAVA/Java%20Inner%20Interfaces.md)

### Java Records → Records as Data Carriers

응답 DTO·조회 모델에는 `record`를 우선 검토하고, 상태 변경이나 도메인 동작이 많으면 클래스를 씀

The `Money` constructor accepts zero and reports “must be positive”. Align the guard and message at the zero boundary. Keep the compact constructor as an example of validation on a data carrier. [Note, originally line 45](../../../NOTES/Technology/JAVA/Java%20Records.md)

### Java Reflection Tradeoffs → Reflection Tradeoffs

프레임워크 API를 우선 쓰고, 리플렉션을 직접 써야 할 때는 호출을 한곳에 모아 테스트함

Keep the split between using an established framework API and calling reflection directly. The final criteria already give a narrow use case, a wrapper, and tests for direct use. [Note, originally line 53](../../../NOTES/Technology/JAVA/Java%20Reflection%20Tradeoffs.md)

### Java Stream Pitfalls → Stream Pitfalls with peek() and toMap()

`peek()`는 흐름 관찰에 쓰고, `Collectors.toMap()`에서 키가 겹칠 수 있으면 병합 규칙을 지정함

Explain what `(left, right) -> left` does for a duplicate email in this sequential example. Retaining the first user is a domain choice. The proposed title also makes both method names searchable. [Note, originally line 41](../../../NOTES/Technology/JAVA/Java%20Stream%20Pitfalls.md)

### Java Switch and Pattern Matching → Switch Expressions and Patterns in Java 14 and 21

`switch` 식은 분기 결과를 값으로 반환하고, 타입 패턴은 구체적인 타입부터 배치하며 필요하면 `case null`로 처리함

Mark the first example as standard since Java 14 and the type-pattern example as standard since Java 21. Put case dominance and null handling beside the second example. [Java language changes](https://docs.oracle.com/en/java/javase/21/language/java-language-changes-summary.html) · [Note, originally line 27](../../../NOTES/Technology/JAVA/Java%20Switch%20and%20Pattern%20Matching.md)

### Java Varargs → Varargs and Overloading

가변 인자는 마지막 매개변수에서 배열로 받으며, 오버로드의 모호성과 잦은 호출의 배열 생성 비용을 확인함

`m(String...)` and `m(String[])` have the same signature and cannot be declared as separate overloads. Use distinct parameter types to illustrate ambiguity. [Java Language Specification §8.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.1) · [Note, originally line 40](../../../NOTES/Technology/JAVA/Java%20Varargs.md)

### JVM DNS Cache TTL

장애 조치 때 이전 IP를 허용할 시간과 DNS 조회 비용을 기준으로 캐시 TTL을 정함

Distinguish the standard `networkaddress.cache.ttl` security property (seconds) from the implementation-specific `sun.net.inetaddr.ttl` system property in the example. Identify the intended JVM before describing precedence. [JDK networking properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/doc-files/net-properties.html) · [Note, originally line 23](../../../NOTES/Technology/JAVA/JVM%20DNS%20Cache%20TTL.md)

### JVM Option Basics → Reading JVM Options

`-D` 시스템 속성, 메모리, GC, 진단 옵션을 구분해 실행 중인 JVM의 적용값을 확인함

Identify the flag examples as launch settings and place the instruction to check the running process next to them, since the snippets show configuration inputs. [Note, originally line 29](../../../NOTES/Technology/JAVA/JVM%20Option%20Basics.md)

### MultiLine String → Multiline Strings with Text Blocks

여러 줄 SQL·JSON은 Java 15부터 텍스트 블록으로 쓰고, 들여쓰기와 마지막 줄바꿈을 확인함

The text block includes a trailing newline that the escaped string omits. Align the outputs or point out the difference next to the example. Text blocks became a standard feature in Java 15. [Java language changes](https://docs.oracle.com/en/java/javase/21/language/java-language-changes-summary.html) · [Note, originally line 35](../../../NOTES/Technology/JAVA/MultiLine%20String.md)

### No-Args Constructor → No-Arg Constructors in JPA Entities

JPA용 기본 생성자는 보통 `protected`로 두고, 도메인 규칙은 공개 생성자나 정적 팩토리에서 검사함

`Member(String name)` assigns `this.name`, but the class declares only `id`. Add the missing field to make the constructor example compile. [Note, originally line 30](../../../NOTES/Technology/JAVA/No%20Args%20Constructor.md)

### OrElse vs OrElseGet → Optional.orElse() vs. orElseGet()

기본값이 이미 있으면 `orElse()`를, 계산 비용이나 부작용이 있으면 값이 비었을 때만 계산하는 `orElseGet()`을 씀

Place the two `Optional.of(...)` calls together. Show which fallback runs when a value is already present and fold the repeated side-effect warnings into that comparison. [Note, originally line 23](../../../NOTES/Technology/JAVA/OrElse%20vs%20OrElseGet.md)

### Stream vs For Loop → Streams vs. for Loops

변환 단계를 조합할 때는 스트림을, 인덱스 제어·조기 종료·복잡한 예외 처리가 필요하면 `for` 루프를 씀

The two examples can collect the same names. One returns a mutable `ArrayList`, while `Stream.toList()` returns an unmodifiable list. Qualify their equivalence when later code may modify the result. [JDK Stream.toList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList()) · [Note, originally line 33](../../../NOTES/Technology/JAVA/Stream%20vs%20For%20Loop.md)

### String.join StringBuilder Efficiency → StringBuilder, String.join(), and +

반복 누적은 `StringBuilder`, 구분자가 있는 목록은 `String.join()`, 짧은 문자열 연결은 `+`를 씀

The opening heading calls `StringBuilder` the default. Limit that claim to repeated accumulation. Keep the three selection criteria and carry the former search word `efficiency` into an appropriate tag or ordinary prose. [Note, originally line 20](../../../NOTES/Technology/JAVA/String.join%20StringBuilder%20Efficiency.md)

### Void vs void

반환값 없는 메서드는 `void`로, 결과 없이 완료만 알리는 비동기 작업은 `CompletableFuture<Void>`로 표현함

Generic type arguments include interfaces and arrays. For reflection, a no-return method's `getReturnType()` yields `void.class`, also accessible as `Void.TYPE`. `Void.class` identifies the reference class. [JDK Method.getReturnType](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Method.html#getReturnType()) · [Note, originally line 41](../../../NOTES/Technology/JAVA/Void%20vs%20void.md)

### @Data

가변 DTO에는 자동 setter와 동등성 비교를 활용하고, JPA 엔티티에서는 상태 변경과 동등성 기준을 직접 정함

Explain that generated setters can bypass validated state-change methods, and have the alternative `Order.changeAddress` show the state update it currently leaves as a comment. [Note, originally line 67](../../../NOTES/Technology/JAVA/@Data.md)

### @NotNull @Size → @NotNull and @Size vs. @Column

`@NotNull`·`@Size`는 입력값을 검증하고, `@Column`은 DB 열의 길이와 null 허용 여부를 지정함

Add an `@Id` to `UserProfile` or label it a field-only excerpt. Explain `length` and `nullable` beside the field. Hibernate can generate some DDL from validation metadata, while the database enforces its own constraints. [Note, originally line 30](../../../NOTES/Technology/JAVA/@NotNull%20@Size.md)

### @SuperBuilder

상속 계층 전체에 `@SuperBuilder`를 붙이면 자식 빌더에서 부모 필드까지 설정할 수 있음

The `Parent`, `Child`, and `Child.builder()` examples demonstrate the full inheritance chain. State explicitly that every superclass in the chain needs `@SuperBuilder` and that it is incompatible with `@Builder`. Keep the criterion for choosing inheritance. [Lombok @SuperBuilder](https://projectlombok.org/features/SuperBuilder) · [Note, originally line 24](../../../NOTES/Technology/JAVA/@SuperBuilder.md)

### @UtilityClass

상태 없는 계산·포맷 변환을 정적 메서드로 묶고, 비즈니스 규칙은 도메인 객체나 서비스에 둠

State that `maskPhone` expects digits without separators. Its regex leaves an already hyphenated number unchanged, an important precondition for a masking example. [Note, originally line 55](../../../NOTES/Technology/JAVA/@UtilityClass.md)

### @With

기존 불변 객체의 일부만 바꿀 때는 `withXxx()`를, 처음부터 여러 필드를 채울 때는 빌더를 씀

Keep the `MailSettings` example and the constructor requirement together. Qualify the allocation claim at line 17. A generated wither can return the same instance when the field and argument compare equal with `==`. [Lombok @With](https://projectlombok.org/features/With) · [Note, originally line 43](../../../NOTES/Technology/JAVA/@With.md)

### Apache POI → Streaming Large Excel Files with Apache POI

대용량 XLSX는 SXSSF 쓰기와 SAX 순차 읽기를 우선 검토하고, 엑셀 서식·수식·여러 시트가 필요 없으면 CSV도 고려함

The explicit `dispose()` follows `write()` and is skipped if writing fails. In POI 5.0, arrange separate temporary-file disposal on every exit. POI 6.0 documents disposal as part of `close()`. Label the example with its target version. [POI 5.0](https://poi.apache.org/apidocs/5.0/org/apache/poi/xssf/streaming/SXSSFWorkbook.html) · [POI 6.0](https://poi.apache.org/apidocs/6.0/org/apache/poi/xssf/streaming/SXSSFWorkbook.html) · [Note, originally line 34](../../../NOTES/Technology/JAVA/Apache%20Poi.md)

## Spring

### BootstrapMode for JPA → BootstrapMode in Spring Data JPA

`DEFAULT`는 보통 기동 중, `LAZY`는 첫 사용 때, `DEFERRED`는 컨텍스트 갱신 시점에 저장소를 검증함

Replace “later” in the table and the `DEFERRED` section with the context-refresh trigger. Keep the verification deadline beside the first-use cost of `LAZY`. [Note, originally line 88](../../../NOTES/Technology/Spring/BootstrapMode%20for%20JPA.md)

### Composite PK → Composite Keys with @IdClass and @EmbeddedId

키 필드를 엔티티에 직접 두려면 `@IdClass`를, 값 객체 하나로 묶으려면 `@EmbeddedId`를 씀

Show a matching `AccountId` and equality methods for `BookId`. Keep `PK` searchable as a tag and version the checklist at line 87. Jakarta Persistence 3.2 also allows a record key without a no-arg constructor. Its rules require value equality and do not require every key type to be public or serializable. [Jakarta Persistence 3.2 §2.4.1](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html) · [Note, originally line 68](../../../NOTES/Technology/Spring/Composite%20PK.md)

### Custom Repository Implementations → Custom Repository Fragments in Spring Data JPA

공통 동작을 인터페이스와 구현으로 묶어 필요한 저장소마다 같은 프래그먼트를 조합함

Show `CustomizedUserRepository` beside `UserRepository` and `CustomizedUserRepositoryImpl`. Explain why the implementation takes its name from the fragment interface. Keep the old repository-name convention labeled as historical. [Note, originally line 41](../../../NOTES/Technology/Spring/Custom%20Repository%20Implementations.md)

### Customizing the Nature of a Bean → Bean Lifecycle and Shutdown Order

`SmartLifecycle`은 의존 관계가 따로 없으면 낮은 phase부터 시작해 역순으로 정지함

Open with the Redis connection factory that stops before its consumer. Separate bean initialization and destruction from lifecycle start and stop. An explicit dependency also takes precedence over phase order. [Spring SmartLifecycle](https://docs.spring.io/spring-framework/docs/6.2.9/javadoc-api/org/springframework/context/SmartLifecycle.html) · [Note, originally line 38](../../../NOTES/Technology/Spring/Customizing%20the%20Nature%20of%20a%20Bean.md)

### Formatting JSON Dates

필드별 날짜 형식은 `@JsonFormat`으로 지정하고, `java.time`에 공통 포맷이 적용되지 않으면 `ObjectMapper`를 조정함

Put the `Contact` example next to the choice of field-level or global formatting. Label which date types the shown `spring.jackson.date-format` property covers and how the Java Time fields differ. [Note, originally line 71](../../../NOTES/Technology/Spring/Formatting%20JSON%20Dates.md)

### Hibernate Parameter Padding → Hibernate IN Clause Parameter Padding

길이가 자주 달라지는 `IN` 절을 몇 가지 크기로 맞춰, DB가 캐시한 실행 계획을 재사용할 가능성을 높임

Keep the three-to-four and five-to-eight placeholder examples and the cache-reuse condition together. Align the H1 and identify the Hibernate version if explaining the value bound to the extra slots. [Note, originally line 14](../../../NOTES/Technology/Spring/Hibernate%20parameter%20padding.md)

### Jackson Annotations

DTO의 필드명·null 생략은 `@JsonProperty`·`@JsonInclude`로 정하고, 공통 규칙은 `ObjectMapper`에 둠

Open with the JSON produced by `UserResponse`. A renamed `user_name` and an omitted null `email` demonstrate both field rules. Combine the repeated advice on DTO overrides and global configuration. [Note, originally line 37](../../../NOTES/Technology/Spring/Jackson%20Annotations.md)

### JDBC Batch → Batch Writes with JdbcTemplate

`batchUpdate()`로 쓰기를 묶고, 배치 크기는 드라이버 특성에, 풀 크기는 DB가 감당할 동시성에 맞춤

Distinguish a JDBC batch of separate updates from a single set-based `UPDATE`. When discussing how long locks are held, identify the commit boundary as well as the batch size. [Note, originally line 58](../../../NOTES/Technology/Spring/Jdbc%20Batch.md)

### JPA AttributeConverter

enum 이름은 `@Enumerated(STRING)`으로 저장하고, 레거시 코드값 등 별도 형식은 `AttributeConverter`로 변환함

Specify how the read-side converter handles a null column and an unknown legacy code, connecting `Status.fromCode` to the compatibility checks later in the note. [Note, originally line 66](../../../NOTES/Technology/Spring/JPA%20AttributeConverter.md)

### JPA Properties → Hibernate SQL Logging in Spring Boot

SQL은 `org.hibernate.SQL`의 DEBUG로 수집하고, 바인딩 값은 필요할 때만 버전에 맞는 로거의 TRACE로 확인함

The binding logger in the snippet is version-sensitive. Label its Hibernate generation and show `org.hibernate.orm.jdbc.bind` for Hibernate 6. Keep console `show_sql` separate from logger-based collection. [Hibernate 6.5 logging](https://docs.hibernate.org/orm/6.5/logging/logging.html) · [Note, originally line 72](../../../NOTES/Technology/Spring/JPA%20properties.md)

### MapStruct Mapper Customization

단위 변환은 `@Named` 메서드를 `qualifiedByName`으로 연결하고, 비즈니스 규칙은 도메인이나 서비스에 둠

Keep the inch-to-centimeter example with its selection rule. Put `qualifiedByName` in a targeted tag or ordinary prose so readers can find the example using its API name. [Note, originally line 41](../../../NOTES/Technology/Spring/MapStruct%20Mapper%20Customization.md)

### Max Http Request Header Size → HTTP Request Header Size Limits

큰 헤더로 요청이 거절되면 쿠키·JWT·프록시 헤더부터 점검하고, 한도를 올리기 전에 어느 구간에서 거절됐는지 확인함

Show the setting the current summary promises. Boot 2.7 uses `server.max-http-header-size`, while Boot 3.2 documents `server.max-http-request-header-size`. Keep the rejecting proxy or server with each limit. [Boot 2.7 properties](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/application-properties.html) · [Boot 3.2 properties](https://docs.spring.io/spring-boot/docs/3.2.10/reference/html/application-properties.html) · [Note, originally line 37](../../../NOTES/Technology/Spring/Max%20Http%20Request%20Header%20Size.md)

### Open Session in View

단순 관리 화면에서는 지연 로딩을 허용할 수 있고, 추가 SQL을 통제할 API에서는 OSIV를 끄고 미리 조회함

Keep the request-lifetime opening and use the serialization example to explain late SQL queries. The note already pairs its alternative, `spring.jpa.open-in-view=false`, with an explicit fetch plan. [Note, originally line 17](../../../NOTES/Technology/Spring/Open%20Session%20in%20View.md)

### Persist a JSON Object → Storing JSON with JPA and Hibernate

저장·복원만 하면 `AttributeConverter`로 문자열에 매핑하고, DB의 JSON 기능이 필요하면 Hibernate 6 이상의 JSON 매핑을 검토함

Replace the dangling reference to an older converter example with a local example that shows both the write conversion and the read conversion. [Note, originally line 31](../../../NOTES/Technology/Spring/Persist%20a%20json%20Object.md)

### Projections → Interface vs. DTO Projections in Spring Data JPA

필드 몇 개를 노출할 때는 인터페이스 getter를, 응답 계약을 고정할 때는 생성자 기반 DTO를 씀

Show a DTO constructor beside `NamesOnly` using the same fields. An open projection can prevent query optimization, and a nested property can materialize an entire join. Give the reader both the DTO shape and the columns that the query fetches. [Spring Data JPA projections](https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html) · [Note, originally line 37](../../../NOTES/Technology/Spring/Projections.md)

### Qualifier → @Qualifier and @Primary

같은 타입의 빈이 여럿이면 `@Primary`로 기본 후보를 정하고, `@Qualifier`로 주입 후보를 좁힘

The `PaymentService` constructor appears twice. Keep the qualified injection and use the second example to show a default `@Primary` candidate at an unqualified injection point. [Note, originally line 43](../../../NOTES/Technology/Spring/Qualifier.md)

### Querydsl with Spring Data JPA

고정 조회는 보통 `@Query`로 충분하고, 동적 조건은 Q 타입과 `JPAQueryFactory`로 조합함

Keep the generated Q-type setup beside the dynamic query and the database-specific `DATE_FORMAT` caveat beside that expression. Merge the repeated advice about static `@Query` methods. [Note, originally line 52](../../../NOTES/Technology/Spring/Querydsl%20with%20Spring%20Data%20JPA.md)

### ReferenceById → findById vs. getReferenceById

실제 값이나 존재 여부는 `findById`로 확인하고, 연관관계에 참조만 필요하면 `getReferenceById`를 씀

The example uses `findById(...).orElseThrow()` for a required order. A reference can defer the existence check until first access, though some providers reject an invalid ID immediately. Mark `getById` as the older reference API. [JpaRepository](https://docs.spring.io/spring-data/data-jpa/docs/current/api/org/springframework/data/jpa/repository/JpaRepository.html) · [Note, originally line 37](../../../NOTES/Technology/Spring/ReferenceById.md)

### RestTemplate with Apache HttpClient

연결 풀을 재사용하고, 풀에서 연결을 빌리는 시간·TCP 연결 시간·응답 읽기 시간을 각각 제한함

The references mix HttpClient 4.x and 5.x. Label the version and connection-manager setup for the timeout advice. Spring Framework 6's request factory requires HttpComponents 5.1 or later. Keep the pool-exhaustion and slow-response examples. [Spring 6 request factory](https://docs.spring.io/spring-framework/docs/6.1.x/javadoc-api/org/springframework/http/client/HttpComponentsClientHttpRequestFactory.html) · [Note, originally line 40](../../../NOTES/Technology/Spring/RestTemplate%20with%20Apache%20HttpClient.md)

### Spring Bean Validation → Bean Validation with @Valid and @Validated

중첩 DTO에는 `@Valid`로 검증을 전파하고, 서비스 메서드 검증에는 빈 클래스의 `@Validated`를 씀

Replace the enum validator’s unconditional return with a membership check and defined null behavior, or label it clearly as a skeleton. [Note, originally line 108](../../../NOTES/Technology/Spring/Spring%20Bean%20Validation.md)

### Spring Cloud AWS → Spring Cloud AWS Service Starters

S3·SQS 등 필요한 스타터만 추가하고 AWS 자격 증명·권한·리전을 배포 환경에 맞춤

The Maven snippet omits the starter version. Show the release-matched `spring-cloud-aws-dependencies` BOM that supplies it, or declare it explicitly. Keep the Spring Boot compatibility check beside it. [Spring Cloud AWS 3.4.0](https://docs.awspring.io/spring-cloud-aws/docs/3.4.0/reference/html/index.html) · [Note, originally line 37](../../../NOTES/Technology/Spring/Spring%20Cloud%20AWS.md)

### Spring Data JPA Query Methods

단순 조건은 메서드 이름으로, 조인·서브쿼리는 `@Query`로 표현하며, 반환 타입은 조회 목적에 따라 선택함

The conclusion presents projection as a third way to declare a query. Turn the use case at line 27 into one `@Query` returning a DTO, so readers can see both decisions together. Retain the criteria for entities, DTOs, and dynamic projections. [Note, originally line 54](../../../NOTES/Technology/Spring/Spring%20Data%20JPA%20Query%20Methods.md)

### Spring Event Publishing → Transaction Phases with @TransactionalEventListener

커밋 후 알림은 기본값인 `AFTER_COMMIT`에, 롤백 후처리는 `AFTER_ROLLBACK`에 연결함

Move rollback work out of the post-commit list, remove the empty heading at line 25, and add an `event-publishing` tag to preserve the old search term. Explain the difference between event publication and listener execution. With no active transaction, the listener runs only if fallback execution is enabled. [Spring transaction-bound events](https://docs.spring.io/spring-framework/reference/7.0/data-access/transaction/event.html) · [Note, originally line 58](../../../NOTES/Technology/Spring/Spring%20Event%20Publishing.md)

### Spring Request Mapping → @RequestMapping Conditions

경로가 같아도 HTTP 메서드·헤더·파라미터와 요청·응답의 미디어 타입 조건에 따라 핸들러가 달라짐

Remove the empty heading. The class and method paths combine, but a method's `consumes` or `produces` declaration overrides the class-level value. Pair `consumes` with request `Content-Type` and `produces` with the client's `Accept`. [Spring MVC request mapping](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html) · [Note, originally line 50](../../../NOTES/Technology/Spring/Spring%20Request%20Mapping.md)

### Spring Session with Redis

`HttpSession`을 유지하면서 Redis에 세션을 저장해 여러 서버가 같은 ID로 로그인 상태를 조회함

Distinguish the servlet container's usual `JSESSIONID` from Spring Session's configurable cookie name, which defaults to `SESSION`. Both carry an ID. Redis holds the shared session data. [Spring Session cookie configuration](https://docs.spring.io/spring-session/reference/api.html) · [Note, originally line 27](../../../NOTES/Technology/Spring/Spring%20Session%20with%20Redis.md)

### Spring Unit Testing → Unit Tests vs. Spring Context Tests

서비스 로직은 테스트 대역으로 검증하고, 빈 연결·설정 바인딩·트랜잭션 프록시를 확인할 때는 Spring 컨텍스트를 사용함

Keep the `fakeRepository` example. Group helpers such as `ReflectionTestUtils` with context-free tests and keep bean wiring or binding checks with the tests that load the container. [Note, originally line 21](../../../NOTES/Technology/Spring/Spring%20Unit%20Testing.md)

### StringRedisTemplate

캐시·토큰을 문자열 키와 값으로 저장하고, 복잡한 객체는 직렬화 형식을 먼저 정함

The example sets and retrieves the same key with a 30-minute TTL. Keep it alongside the serializer choice. A targeted tag or ordinary prose would also let readers find it by `opsForValue`. [Note, originally line 45](../../../NOTES/Technology/Spring/StringRedisTemplate.md)

### Swagger and springdoc → OpenAPI and Swagger UI with springdoc

MVC·WebFlux에 맞는 UI 스타터로 OpenAPI 문서와 Swagger UI를 제공하고 접근 범위를 제한함

The “where” section gives use cases. Show the default paths `/v3/api-docs` and `/swagger-ui.html` relative to the application context, and label the Boot compatibility of the pinned 2.8.17 example. [springdoc v2 guide](https://springdoc.org/v2/getting-started.html) · [Compatibility matrix](https://springdoc.org/v2/faq.html) · [Note, originally line 39](../../../NOTES/Technology/Spring/Swagger%20and%20springdoc.md)

### TransactionSynchronizationManager

트랜잭션 자원과 콜백은 현재 스레드에 묶이며, `@Async`로 스레드가 바뀌면 호출자의 트랜잭션은 자동 전파되지 않음

Identify the imperative `transaction.support` class. Explain thread changes once using `@Async`, and retain `isActualTransactionActive()` as a state-inspection example. Reactive transactions use Reactor context. [Spring transaction contexts](https://docs.spring.io/spring-framework/reference/7.0/data-access/transaction/event.html) · [Note, originally line 59](../../../NOTES/Technology/Spring/TransactionSynchronizationManager.md)

### @Async & Thread Pool → Thread Pools for @Async

DB·외부 API·CPU 한도에 맞춰 스레드 풀을 구성하고, 풀과 대기열이 모두 찼을 때의 처리 방식을 정함

The overview promises a separate thread. Under a caller-runs rejection policy, a saturated executor can run the task on the submitting thread. Put that exception beside the overview. [Note, originally line 23](../../../NOTES/Technology/Spring/@Async%20%26%20Thread%20Pool.md)

### @EnableJpaAuditing

생성·수정 시각을 자동 기록하고, 작성자나 수정자도 남기려면 `AuditorAware`로 현재 사용자를 제공함

The example enables auditing but stops before any fields are populated. Show the annotated fields and register `AuditingEntityListener` on the entity, its superclass, or through XML. [Spring Data JPA auditing](https://docs.spring.io/spring-data/jpa/reference/auditing.html) · [Note, originally line 44](../../../NOTES/Technology/Spring/@EnableJpaAuditing.md)

### @Modifying

`@Modifying`을 붙인 `@Query`로 일괄 변경하면 DB와 이미 읽어 둔 엔티티의 상태가 어긋날 수 있음

The bulk update needs an active transaction. Identify the caller or method that starts it. Keep `flushAutomatically` searchable and explain when to flush pending changes before clearing the persistence context. [Spring Data JPA transactions](https://docs.spring.io/spring-data/jpa/reference/jpa/transactions.html) · [Note, originally line 29](../../../NOTES/Technology/Spring/@Modifying.md)

### @Scheduled

`fixedRate`는 시작 간격을, `fixedDelay`는 완료 후 대기를, `cron`은 실행 시각을 정함

A long run can delay the next invocation of the same fixed-rate task on a `ScheduledThreadPoolExecutor`. Separate that case from overlapping runs on multiple instances or after an asynchronous handoff. Keep `cron` for calendar schedules. [JDK scheduling contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledThreadPoolExecutor.html) · [Note, originally line 51](../../../NOTES/Technology/Spring/@Scheduled.md)

### @SQLRestriction

항상 적용할 조회 조건은 매핑에 고정하고, 실행 중 조건을 바꾸거나 끄려면 Hibernate 필터를 씀

The `@Where` heading promises a comparison. Specify the migration point there. Hibernate 6.3 deprecated `@Where` in favor of `@SQLRestriction`. Keep runtime-switchable filters beside the static restriction. [Hibernate 6.3 @Where](https://docs.hibernate.org/orm/6.3/javadocs/org/hibernate/annotations/Where.html) · [Note, originally line 44](../../../NOTES/Technology/Spring/@SQLRestriction.md)

### Abstract Class DI → Dependency Injection in Abstract Classes

의존성은 구체 빈의 생성자에서 부모 생성자로 넘기는 방식을 우선하고, 필요하면 상속한 setter로 주입함

Clarify who invokes the setter and where `@Autowired` belongs, using a small code example to distinguish inherited Spring injection from a subclass making an explicit call. [Note, originally line 56](../../../NOTES/Technology/Spring/abstract%20class%20DI.md)

### AOP & Self Invocation → Self-Invocation in Spring AOP

같은 빈 안에서 직접 호출하면 프록시를 우회하므로, `@Transactional`·`@Async`가 필요한 메서드는 별도 빈으로 분리함

`this.progress()` bypasses the callee's transaction advice. Its body can still run inside a transaction opened by the caller. Explain why moving the callee to another bean changes interception. [Note, originally line 40](../../../NOTES/Technology/Spring/AOP%20%26%20Self%20Invocation.md)

### Spring Boot ApplicationRunner

기동 작업에서 파싱된 옵션은 `ApplicationRunner`로, 원본 문자열 배열은 `CommandLineRunner`로 받음

Tie “before traffic” to the readiness signal. Boot runs the runners after context refresh and before publishing readiness. Whether external traffic respects readiness depends on routing. [Spring Boot lifecycle](https://docs.spring.io/spring-boot/3.3/reference/features/spring-application.html) · [Note, originally line 15](../../../NOTES/Technology/Spring/Spring%20Boot%20ApplicationRunner.md)

## Database

### MySQL Index and Query Planning

비교값의 타입을 컬럼에 맞추고, `EXPLAIN`으로 인덱스 접근 경로와 추가 정렬 여부를 확인함

Use the versioned grouping comparison above. Open with the two `zipcode` predicates and state the column type and index. Keep the substring example's three steps together, from trigram candidates through the join to the final `LIKE` check. [Note, originally line 119](../../../NOTES/Technology/DATABASE/MySQL%20Index%20and%20Query%20Planning.md)

At line 54, qualify `MUL`. A leading column of a composite unique index can also display `MUL` when its individual values can repeat. At line 175, label plain `EXPLAIN.rows` as an estimate. [MySQL column keys](https://dev.mysql.com/doc/refman/8.0/en/show-columns.html) · [MySQL EXPLAIN output](https://dev.mysql.com/doc/refman/8.0/en/explain-output.html)

## Messaging

### Kafka → Kafka Partitions and Consumer Groups

컨슈머 그룹마다 파티션 로그를 독립적으로 읽고, 이벤트가 보관돼 있으면 오프셋을 되돌려 재처리할 수 있음

With the same keyed partitioning, adding partitions alone cannot split one hot key across consumers. Tie key redistribution to the ordering it changes. Show the order-event example first and label each independent service as a separate group. [Kafka partitioning](https://kafka.apache.org/40/design/design/) · [Note, originally line 333](../../../NOTES/Technology/Messaging/Kafka.md)

For group lag at line 252, define the group and partition, the log-end offset, and the group's committed next offset. A consumer's live position can be ahead of its commit. Adding a consumer can spread assignments only while the group has fewer active consumers than partitions for the workload. Update the contents at line 42, which skips the cautions and misnumbers the conclusion. [Kafka group metrics](https://kafka.apache.org/40/operations/basic-kafka-operations/) · [Kafka consumer positions](https://kafka.apache.org/40/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html)
