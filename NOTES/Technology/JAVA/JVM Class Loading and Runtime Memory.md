---
id: 88
slug: jvm-class-loading-and-runtime-memory
title: "JVM Class Loading and Runtime Memory"
summary: "클래스는 로딩·링킹·초기화를 거치며, 호출 프레임은 스레드별 스택에, 객체는 공유 힙에 놓임"
tags:
  - java
  - jvm
  - class-loading
  - memory
created: 2026-12-07
updated: 2026-12-07
---

# JVM Class Loading and Runtime Memory

두 스레드가 같은 객체의 메서드를 동시에 호출하면 호출 프레임은 둘이고 대상 객체는 하나다. 클래스가 어떻게 실행 가능한 상태가 되는지와 실행 중 어떤 메모리를 누가 소유하는지 나누어 보면 이 두 개수를 설명할 수 있다.

## 1. 클래스가 처음 사용될 때

1. **로딩** 단계에서 클래스 로더가 클래스 파일의 바이트를 읽어 클래스나 인터페이스를 정의한다. 이름이 같아도 정의한 로더가 다르면 JVM에서는 다른 타입이다.
2. **링킹**은 클래스 파일의 검증, 정적 필드 저장 공간 등의 준비, 심볼 참조의 해석을 포함한다. 검증과 준비를 마쳐야 초기화할 수 있고, 참조 해석 일부는 실제 사용 시점까지 미룰 수 있다.
3. **초기화** 단계에서 실행이 필요한 정적 필드 초기화식과 `static` 블록을 수행한다. 예를 들어 `new`로 그 클래스의 인스턴스를 처음 만들기 전에 초기화가 끝난다. 클래스를 로드했다는 사실만으로 `static` 블록이 이미 실행됐다고 단정할 수는 없다.

### 상수를 읽으면 언제 클래스가 초기화될까?

```java
class Limits {
    static final int PORT = 8080;
    static final Integer BOXED_PORT = 8080;
    static { System.out.println("init"); }
}
```

다른 클래스의 `main`이 처음에 `System.out.println(Limits.PORT)`만 실행하면 `8080`만 보인다. 기본형 `int`에 상수식을 대입한 `PORT`의 값은 호출한 클래스에 들어가므로 이 읽기는 `Limits`의 초기화를 유발하지 않는다. 이어서 `System.out.println(Limits.BOXED_PORT)`를 실행하면 `init` 다음에 `8080`이 출력된다. `Integer` 필드는 같은 `static final`에 같은 숫자를 써도 컴파일 시점 상수 변수가 아니어서 읽기 전에 선언 클래스의 초기화가 필요하다.

### 바이트코드는 어떻게 실행될까?

HotSpot은 바이트코드를 인터프리터로 실행하고 자주 실행되는 경로를 JIT 컴파일러로 기계어로 바꿀 수 있다. 클래스의 로딩·링킹·초기화는 타입을 사용할 조건을 설명하고, JIT 컴파일은 실행 중 코드를 어떻게 수행할지에 관한 구현 선택이다. JVM 명세는 특정 컴파일 전략을 요구하지 않는다.

## 2. 실행 중 메모리의 소유자

아래 구분은 JVM 명세가 실행을 설명하는 **논리적인 영역**이다. 명세는 프레임을 힙에 할당하는 구현도 허용한다. 구현이 프레임 저장 공간을 어디서 얻든, 호출 프레임이 속한 JVM 스택은 해당 스레드의 것이다.

| 영역 <!-- row-header --> | 공유 범위 | 무엇이 남는가 |
| --- | --- | --- |
| 힙 | JVM 안의 스레드가 공유 | 객체와 배열. 메서드가 끝나도 살아 있는 곳에서 계속 참조하면 남는다. |
| 메서드 영역 | JVM 안의 스레드가 공유 | 클래스별 구조, 런타임 상수 풀, 메서드 정보. HotSpot은 클래스 메타데이터에 네이티브 메모리인 Metaspace를 쓴다. |
| JVM 스택 | 스레드별 | 호출마다 로컬 변수와 피연산자 스택을 가진 프레임을 만들고 정상 반환하거나 예외로 호출이 끝나면 제거한다. |
| PC 레지스터 | 스레드별 | 실행 중인 JVM 명령의 위치. 네이티브 메서드 실행 중에는 값이 정의되지 않는다. |
| 네이티브 메서드 스택 | 사용하는 구현에서 보통 스레드별 | 네이티브 메서드 호출을 지원한다. |

### 같은 객체를 호출하는 두 스레드의 프레임

어떤 인스턴스의 메서드를 스레드 A와 B가 동시에 실행하면 각각의 JVM 스택에 새 프레임이 생긴다. 각 프레임의 로컬 변수에는 같은 힙 객체를 가리키는 `this` 참조가 들어갈 수 있다. A의 호출이 반환되거나 예외로 끝나면 A의 프레임은 제거된다. 그때 B의 프레임에서 계속 사용하는 객체나 다른 곳에서 여전히 참조하는 객체까지 제거되는 것은 아니다.

## 3. 오류가 가리키는 메모리 영역

| 증상 <!-- row-header --> | 먼저 확인할 대상 |
| --- | --- |
| 깊은 재귀 중 `StackOverflowError` | 같은 호출이 반복해 중첩되는지, 어떤 조건에서 재귀가 끝나는지 스택 추적으로 확인한다. |
| `OutOfMemoryError: Java heap space` | 힙 상한을 확인하고, 힙 덤프 등에서 어떤 객체와 배열이 얼마나 남고 누가 계속 참조하는지 본다. |
| `OutOfMemoryError: Metaspace` | HotSpot의 클래스 메타데이터 영역을 조사한다. 로드된 클래스 수, 클래스 로더가 살아 있는 기간, 메타스페이스 상한이 단서다. |

힙의 객체와 클래스 메타데이터는 차지하는 영역이 다르다. 오류 메시지에서 어느 영역이 부족했는지 먼저 구분해야 그에 맞는 참조 관계와 메모리 상한을 볼 수 있다.

예를 들어 플러그인을 재로딩할 때마다 Metaspace가 커진다면 HotSpot에서 같은 PID에 `jcmd <pid> VM.classloader_stats`와 `jcmd <pid> VM.metaspace`를 실행한다. 같은 플러그인을 반복해 교체했을 때 이전 로더 수와 클래스 수가 계속 늘고 메타스페이스 사용량도 함께 증가하면, 교체된 로더를 누가 참조하는지 조사할 근거가 된다. 숫자 증가만으로 누수를 확정할 수는 없다. 실제로 새 클래스를 계속 추가하는 정상 작업과 구별하려면 같은 플러그인·부하에서 교체 후 남는 로더를 비교한다.

## References

- [JDK 21 · jcmd의 클래스 로더와 메타스페이스 진단](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
- [JDK 25 · HotSpot의 계층형 컴파일](https://docs.oracle.com/en/java/javase/25/vm/java-hotspot-virtual-machine-performance-enhancements.html)
- [JLS §12.4.1 · 클래스 초기화를 유발하는 사용](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
- [JVM 명세 · 런타임 데이터 영역과 프레임](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html)
- [JVM 명세 · 로딩, 링킹, 초기화](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-5.html)
- [OpenJDK · HotSpot Metaspace](https://openjdk.org/jeps/387)
