---
id: 40
slug: file-io-and-resource-cleanup
title: "File I/O and Resource Cleanup"
summary: "필요한 상위 폴더는 `Files.createDirectories`로 만들고, 스트림은 `try-with-resources`로 닫음"
tags:
  - technology
  - java
  - createdirectories
created: 2026-04-20
updated: 2026-12-07
---

# File I/O and Resource Cleanup

처음 실행한 환경에서 `logs/app.txt`를 쓰려면 상위 폴더도 준비해야 한다. 파일을 연 뒤에는 쓰기 도중 예외가 나도 핸들을 닫아야 하므로, 디렉터리를 만드는 일과 스트림을 소유하는 구간을 코드에서 구분한다.

## 가장 기본이 되는 쓰기 패턴

```java
Path path = Path.of("logs/app.txt");
Path parent = path.getParent();
if (parent != null) {
    Files.createDirectories(parent);
}

try (BufferedWriter writer = Files.newBufferedWriter(path)) {
    writer.write("hello");
    writer.newLine();
}
```

이 코드는 `logs/app.txt`에 `hello`와 줄바꿈을 쓴다. 파일을 열기 전에 경로를 준비하고, 쓰기가 끝나거나 중간에 예외가 나면 `try-with-resources`가 이미 연 writer를 닫는다.

### 디렉터리 준비를 자주 놓친다

`Files.createDirectories(parent)`는 빠진 상위 디렉터리를 함께 만들고, 지정한 디렉터리가 이미 있으면 그대로 사용한다. `logs`가 이미 **일반 파일**이라면 그 아래에 `app.txt`를 만들 수 없어 실패한다. 경로를 `app.txt`로 바꾸면 `getParent()`가 `null`이므로 준비할 상위 경로가 없다. `FileOutputStream`도 대상 파일은 만들 수 있지만 빠진 상위 디렉터리는 만들지 못해 열 때 `FileNotFoundException`이 날 수 있다.

### 기존 파일을 덮어쓸 때와 이어 쓸 때

옵션 없는 `Files.newBufferedWriter(path)`는 파일이 없으면 만들고, 있으면 내용을 비운 뒤 쓴다. 같은 로그에 이어 쓸 목적이면 `Files.newBufferedWriter(path, StandardOpenOption.CREATE, StandardOpenOption.APPEND)`로 연다. 버퍼에 남은 문자는 writer를 닫을 때 비워지므로 `write` 다음까지 실행됐다는 사실만으로 닫기까지 성공했다고 판단할 수 없다.

## 왜 `try-with-resources`가 사실상 기본인가

열린 스트림을 남기면 파일 핸들이 해제되지 않는다. 직접 `finally`에서 닫는 경우에는 도중 실패한 자원의 획득과 여러 자원의 정리 순서까지 처리해야 한다. 큰 파일을 복사한다면 `transferTo`로 전체 내용을 배열에 올리지 않고 입력에서 출력으로 바이트를 전달할 수 있다.

```java
try (InputStream in = Files.newInputStream(Path.of("input.txt"));
     OutputStream out = Files.newOutputStream(Path.of("output.txt"))) {
    in.transferTo(out);
}
```

### 두 번째 스트림을 열지 못하면

자원은 왼쪽부터 연다. 입력은 열렸지만 대상 디렉터리에 쓰기 권한이 없어 출력 스트림을 열지 못하면 `transferTo`를 실행하지 않고 이미 열린 `in`을 닫은 뒤 예외를 전달한다. 둘 다 열렸다면 닫는 순서는 `out`, `in`이다. 복사와 닫기가 모두 실패하면 복사 예외가 전달되고 닫기 예외는 그 예외의 `getSuppressed()`에서 확인할 수 있다. 정리가 수행된 뒤에도 복사 중 실패한 출력 파일에는 일부만 쓰였을 수 있다.

## 새 코드 기준

`Path`에 디렉터리·파일 이름을 조합하고 같은 값을 `Files`의 디렉터리 생성, 열기, 복사에 전달하면 경로 확인과 `IOException` 처리를 한 흐름에서 읽을 수 있다. `File.mkdirs()`의 `false`는 이미 디렉터리가 있는 경우에도 나올 수 있다. 새 코드에서 `Files.createDirectories`를 쓰면 기존 디렉터리는 성공으로 처리하고 실제 생성 실패는 예외로 다룬다. 읽거나 복사할 데이터가 크면 스트림과 필요에 맞는 버퍼를 사용하고, 이 자원들을 획득한 범위에서 함께 닫는다.

## References

- [Java 언어 명세 §14.20.3 · 자원 열기, 닫기 및 예외 순서](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3)
- [JDK Files · 디렉터리 생성과 버퍼 쓰기](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html)
- [Baeldung: Try-with-resources](https://www.baeldung.com/java-try-with-resources)
- [JDK · FileOutputStream](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/io/FileOutputStream.html)
- [Baeldung: OutputStream](https://www.baeldung.com/java-outputstream)
- [Stack Overflow: `FileOutputStream` create file if not exists](https://stackoverflow.com/questions/9620683/java-fileoutputstream-create-file-if-not-exists)
- [DelftStack: Create Directory in Java](https://www.delftstack.com/howto/java/create-directory-java/)
- [HowToDoInJava: Creating New Directories](https://howtodoinjava.com/java/io/create-directories/)
- [JDK File · mkdirs의 반환값](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/File.html#mkdirs())
