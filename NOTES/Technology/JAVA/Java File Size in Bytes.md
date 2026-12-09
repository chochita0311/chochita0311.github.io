---
id: 42
slug: file-size-in-bytes
title: "File Size in Bytes"
summary: "새 코드에서는 `Files.size(path)`로 바이트 수를 구하고, 빈 파일과 없는 경로를 구분할 필요가 없으면 기존 `File`의 `length()`도 쓸 수 있음"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# File Size in Bytes

파일 크기를 검사할 때는 빈 파일과 읽을 수 없는 경로를 구별해야 한다. `Files.size(path)`는 크기를 구하지 못하면 예외를 주지만, `File.length()`가 돌려준 `0`만으로는 파일이 비었는지 존재하지 않는지 구분할 수 없다.

## 가장 흔한 두 가지 방법

```java
Path report = Path.of("report.csv");
long bytes = Files.size(report);
long legacyBytes = report.toFile().length();
```

일반 파일에 UTF-8로 인코딩한 `가` 한 글자와 줄바꿈 한 바이트(`\n`)만 들어 있으면 두 결과는 모두 `4`다. 측정한 값은 파일 내용의 바이트 수다. 이를 글자 수나 파일시스템이 할당한 디스크 공간으로 해석하면 같은 파일에도 다른 답이 나온다.

## 왜 `Files.size()`를 기본으로 보나

새 코드에서는 복사·이동·접근 권한 조회 등에 사용하던 `Path`를 `Files.size(path)`에 그대로 넘길 수 있다. 크기 조회가 실패하면 `IOException`을 처리하거나 호출자에게 전파할 수 있다. `Files.exists(path)`를 먼저 검사해도 그 직후 파일이 삭제되거나 접근 권한이 바뀔 수 있으므로 조회 자체의 예외 처리는 필요하다.

## `File.length()`도 틀린 것은 아니다

기존 API가 이미 `File`을 전달하고 읽을 수 있는 일반 파일의 크기가 필요하면 `file.length()`를 쓸 수 있다. 성공할 때에는 같은 바이트 단위를 돌려준다. 빈 파일과 사라진 파일을 구별해야 할 때는 실패를 전달하는 방식이 선택을 가른다.

### 빈 파일과 사라진 파일 구별하기

| 조회 시점의 상태 <!-- row-header --> | `File.length()` | `Files.size(path)` |
| --- | --- | --- |
| 일반 파일에 0바이트가 있음 | `0` | `0` |
| 지정한 파일이 사라짐 | `0` | `IOException`으로 실패 |

`length()`의 결과 `0`만 보고 유효한 빈 파일이라고 단정할 수 없다. 반대로 파일이 없을 때 다운로드를 중단해야 한다면 `Files.size`가 던진 예외를 정상 크기와 구별해 처리할 수 있다.

## 디렉터리나 실제 디스크 사용량이 필요하면

디렉터리 자체의 `size`나 `length` 결과는 내부 파일 크기의 합계가 아니다. 하위 파일의 **논리적 크기 합계**가 목적이면 디렉터리를 순회하고 대상 파일의 바이트 수를 각각 더한다. 희소 파일(sparse file)이나 파일시스템 압축을 쓰면 논리적 크기와 디스크에서 실제 점유한 공간이 다를 수 있다. ZIP에 `Files.size`를 호출하면 ZIP 파일 자체의 바이트 수가 나온다. 압축을 풀었을 때의 크기는 내부 항목을 따로 살펴야 한다.

## 파일 업로드/다운로드 문맥에서 자주 쓰인다

업로드한 파일의 제한이 4바이트면 위 파일은 경계에 맞고 `가` 한 글자를 더 쓰면 7바이트로 넘는다. 다운로드할 파일을 변환 없이 그대로 보낼 때는 그 길이를 응답의 `Content-Length`로 쓸 수 있다. 전송 전에 압축하거나 인코딩을 바꾸면 실제로 보낼 데이터의 길이가 달라진다. 로그 파일이 기준 크기에 도달했는지 판단할 때도 바이트 수를 쓰되, 쓰기 중인 파일은 조회한 시점 이후 더 커질 수 있다.

## References

- [Techie Delight: Get file size in bytes in Java](https://www.techiedelight.com/get-file-size-bytes-java/)
- [File.length](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/File.html#length%28%29)
- [Files.size](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#size%28java.nio.file.Path%29)
- [RFC 9110 · HTTP Content-Length의 단위와 대상](https://www.rfc-editor.org/rfc/rfc9110.html#section-8.6)
