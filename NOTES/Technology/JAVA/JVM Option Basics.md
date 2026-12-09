---
id: 46
slug: reading-jvm-options
title: "Reading JVM Options"
summary: "`jcmd`로 시작 인자와 실행 중인 힙·GC·진단 플래그를 대조하고, `-D` 시스템 속성은 별도로 확인함"
tags:
  - technology
  - java
created: 2026-04-20
updated: 2026-12-07
---

# Reading JVM Options

배포 설정에 `-Xmx2g`가 적혀 있는데 지금 요청을 받는 프로세스에는 얼마가 적용됐을까? 실행 명령, JVM이 선택한 값, 현재 사용량은 서로 다른 증거다. 같은 프로세스를 기준으로 옵션의 목적에 맞는 값을 찾아야 한다.

## 1. JVM 옵션을 목적별로 분류하는 이유

`-Dapp.mode=batch`는 애플리케이션이 읽을 시스템 속성의 시작값이다. `-Xms`, `-Xmx`는 JVM이 힙을 얼마나 쓸 수 있는지 정하고, `-XX:+UseG1GC`는 그 힙을 관리할 수집기를 고른다. GC 로그와 힙 덤프 옵션은 실행 중 무슨 일이 있었는지 기록한다. 같은 실행 명령에 있어도 `app.mode`를 확인할 위치와 힙 상한을 확인할 위치가 다르다.

## 2. JVM 시작 옵션과 실행 중인 값 확인

아래 `12345`는 조사할 Java 프로세스의 예시 PID다. 해당 JVM이 실행되는 머신에서 같은 실행 사용자·그룹으로 HotSpot의 `jcmd`를 호출한다.

```bash
jcmd 12345 VM.command_line
jcmd 12345 VM.flags
jcmd 12345 VM.system_properties
```

### 시스템 속성과 VM 플래그의 확인 위치

`VM.command_line`에서 실제 시작 인자를, `VM.flags`에서 실행 중인 VM 플래그의 값을 찾는다. 기본값까지 포함해 특정 플래그를 조회하려면 `jcmd 12345 VM.flags -all`을 사용한다. `-D`로 전달한 `app.mode`의 **현재 값**은 `VM.system_properties`에서 확인한다.

### 메모리 옵션에서 힙과 메타스페이스 구분하기

```bash
-Xms2G -Xmx2G -XX:MaxMetaspaceSize=512m
```

`-Xms2G`는 초기 힙, `-Xmx2G`는 최대 Java 힙을 2 GiB로 지정한다. `MaxMetaspaceSize`는 HotSpot이 클래스 메타데이터를 두는 네이티브 메모리인 메타스페이스에 별도로 512 MiB 상한을 둔다. 두 상한은 서로 다른 영역에 적용된다.

`VM.flags` 출력에서 `MaxHeapSize`만 발췌한 예다.

```text
-XX:MaxHeapSize=2147483648
```

단위는 바이트다. `2147483648 / 1024³ = 2`이므로 2 GiB 상한과 일치한다. `1073741824`가 나오면 이 프로세스의 상한은 1 GiB다. 대상 PID와 시작 인자부터 다시 대조한다. 현재 힙 점유량이나 컨테이너 전체의 메모리 한도는 별도로 확인해야 한다.

### 같은 PID에서 상한과 현재 사용량 읽기

예를 들어 시작 인자가 `-Xms64m -Xmx1g -Dapp.mode=batch`라면 `VM.command_line`에서는 이 인자를, `VM.flags`에서는 `MaxHeapSize=1073741824`를, `VM.system_properties`에서는 현재 `app.mode`를 찾는다. 이어서 같은 PID에 `jcmd 12345 GC.heap_info`를 실행한다. G1의 힙 요약에서 `total`은 현재 확보한 힙 용량, `used`는 그중 점유한 양이다. 예를 들어 `total 65536K, used 4096K`라면 지금 확보한 용량은 64 MiB, 사용량은 4 MiB다. 여기서 상한이 64 MiB라고 판단하면 아직 늘릴 수 있는 힙을 놓친다. 수집기에 따라 출력 형태가 다르므로 조사하는 JVM의 결과에서 해당 항목을 확인한다.

## 3. GC 옵션을 따로 봐야 하는 이유

```bash
-XX:+UseG1GC
```

이 플래그는 G1을 선택한다. 힙 상한이 같아도 수집기에 따라 객체를 언제 옮기는지, 어떤 단계에서 애플리케이션이 멈추는지, 로그에서 무엇을 찾아야 하는지가 달라진다. 지연과 처리량을 비교할 때는 `VM.flags`에서 확인한 힙 크기와 수집기를 함께 기록한다. 배포 환경의 기본 수집기를 추정하는 것만으로는 비교 조건을 맞출 수 없다.

## 4. 진단 옵션으로 장애 증거 남기기

```text
-Xlog:gc*
-XX:+HeapDumpOnOutOfMemoryError
-XX:HeapDumpPath=app.hprof
```

`-Xlog:gc*`로 G1의 수집 시각과 수집 전후 힙 점유량을 확인한다. 예를 들어 두 번의 GC 사이에 같은 양의 객체가 생겼다면, 첫 GC 직후에 몰렸든 다음 GC 직전에 몰렸든 두 번째 GC에 같은 점유량이 찍힐 수 있다. 이 로그만으로는 그 사이의 할당 시점을 구분할 수 없다.

### 어느 코드에서 객체를 할당했는지 확인하기

실행 중인 HotSpot 21에서 Java Flight Recorder(JFR)로 30초 동안 할당 표본을 수집한다. 아래 명령은 대상 JVM과 같은 머신에서 실행한다. `12345`는 대상 PID다. 대상 JVM이 상대 경로를 자신의 기본 디렉터리를 기준으로 해석하므로 파일을 쓸 권한이 있어야 한다. `jcmd`가 출력한 절대 경로로 저장 위치를 확인한다.

```bash
jcmd 12345 JFR.start name=alloc settings=profile duration=30s filename=alloc.jfr
```

기록 중에 조사할 작업을 실행한다. 30초가 지난 뒤 기록 파일이 있는 디렉터리에서 다음 명령을 실행한다.

```bash
jfr print --events jdk.ObjectAllocationSample alloc.jfr
```

`startTime`, `objectClass`, `stackTrace`를 함께 보면 어느 시각에 어떤 호출 경로에서 할당이 관찰됐는지 알 수 있다. 예를 들어 JDK 21에서 16 KiB 배열을 반복 생성한 `AllocationProbe.allocateBatch()`는 `objectClass = byte[]`인 표본의 호출 스택에 나타났다. 이 이벤트는 할당을 샘플링한다. 어떤 메서드가 출력에 없어도 그 메서드의 할당 횟수가 0이라고 단정할 수 없다.

### 메모리 부족 뒤에 남은 객체 확인하기

메모리가 부족해 JVM이 힙 덤프를 남겼다면 어떤 객체를 계속 참조하는지 살필 수 있다. 상대 경로 `app.hprof`는 프로세스의 작업 디렉터리를 기준으로 한다. 절대 경로 `/var/log/app.hprof`를 쓸 수도 있다. 어느 쪽이든 프로세스의 쓰기 권한과 덤프를 저장할 공간이 필요하다.

오류 시 실행할 명령이나 덤프 플래그의 적용값은 같은 PID에서 다시 확인한다. 옵션이 켜졌는지와 실제 파일이 쓰였는지는 별도의 확인 대상이다.

## References

- [JDK 21 · java 실행 옵션](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html)
- [Baeldung: Most Important JVM Parameters](https://www.baeldung.com/jvm-parameters)
- [Baeldung: JVM Garbage Collectors](https://www.baeldung.com/jvm-garbage-collectors)
- [How to find JVM flag?](https://mangchhe.github.io/java/2024/03/04/how-to-find-jvm-flag/)
- [JVM Option 설정에 대하여](https://nesoy.github.io/blog/JVM-Options)
- [JDK 21 jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
- [JDK 21 · G1의 GC 로그 읽기](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-first-garbage-collector-tuning.html)
- [OpenJDK 21 JFR · ObjectAllocationSample 이벤트의 표본 수와 호출 스택 설정](https://github.com/openjdk/jdk/blob/jdk-21-ga/src/jdk.jfr/share/conf/jfr/profile.jfc#L686-L690)
- [JDK 21 · jfr print로 이벤트 선택하기](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html)
