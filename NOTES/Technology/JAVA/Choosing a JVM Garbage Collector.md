---
id: 89
slug: choosing-a-jvm-garbage-collector
title: "Choosing a JVM Garbage Collector"
summary: "할당률·회수 후 점유량·정지 시간 분포를 측정해 처리량과 지연 목표에 맞는 GC를 고름"
tags:
  - java
  - jvm
  - gc
  - g1
  - zgc
created: 2026-12-07
updated: 2026-12-07
---

# Choosing a JVM Garbage Collector

응답 지연이 커졌을 때는 느린 요청의 시간대와 GC 정지 구간을 먼저 맞춰 본다. 힙 사용량이 주기적으로 오르내리는 것은 할당과 회수만으로도 생긴다. 비슷한 부하에서 같은 종류의 회수 **직후** 점유량이 계속 늘어나는지, 회수 사이에 할당만 몰렸는지에 따라 조사할 곳이 달라진다.

## 어떤 객체를 회수하나

실행 중인 스레드의 스택이나 살아 있는 클래스의 정적 필드 같은 GC 루트에서 강한 참조로 도달할 수 있는 객체는 유지된다. 두 객체가 서로 참조하더라도 루트에서 둘 모두로 가는 경로가 끊기면 회수 대상이 될 수 있다. 대상이 된 시점과 실제 메모리를 되찾는 시점은 다르며, 회수 시점은 수집기가 정한다.

세대별 수집은 새로 만든 객체 중 많은 수가 짧은 시간 안에 도달 불가능해진다는 특성을 이용한다. 오래 살아남은 객체와 새 객체를 구분하면 매번 힙 전체를 같은 방식으로 조사하지 않고도 다음 할당에 쓸 공간을 확보할 수 있다.

## G1 로그에서 young, mixed, humongous 읽기

G1에서는 보통 객체를 Eden에 할당한다. Young GC는 살아 있는 객체를 나이와 여유 공간에 따라 survivor 또는 old 영역으로 복사하고 비워진 영역을 돌려받는다. 동시 마킹이 끝난 뒤의 mixed collection은 young 영역과 일부 old 영역을 함께 회수한다. 따라서 로그에서 old 영역 숫자가 줄었다는 사실만으로 Full GC였다고 단정할 수 없다. 해당 GC 이벤트의 종류를 함께 읽는다.

### humongous 객체의 크기 경계

G1은 humongous로 분류한 큰 객체를 Eden을 거치지 않고 연속된 old 영역에 할당한다. JDK 25 튜닝 가이드는 humongous 객체의 경계를 영역 절반 이상으로 설명하지만, OpenJDK 25 GA의 HotSpot 코드는 **객체의 할당 크기가 영역 절반을 초과할 때**로 판정한다. 영역이 1 MiB라면 헤더·정렬을 포함한 크기가 정확히 512 KiB일 때는 이 조건이 거짓이고, 512 KiB를 넘으면 참이다. 배열 원소의 바이트 수만으로 경계를 계산하면 결과가 달라질 수 있다.

Temurin 25.0.3에서 G1 영역을 1 MiB로 고정하고 두 JVM에 각각 `byte[]` 하나를 유지한 채 `System.gc()`를 호출했다. `Instrumentation.getObjectSize`로 잰 배열 전체 크기가 524,288바이트일 때 GC 로그는 `Humongous regions: 0->0`, 524,296바이트일 때는 `1->1`이었다. 큰 배열의 할당이 반복될 때 이 로그로 해당 영역의 점유와 회수를 확인할 수 있다.

같은 경계를 재현하려면 `RegionSize.java`를 아래처럼 작성한다. 에이전트가 받은 `Instrumentation`으로 배열 전체를 재고, GC가 끝날 때까지 배열을 유지한다.

```java
import java.lang.instrument.Instrumentation;
import java.lang.ref.Reference;

public class RegionSize {
    private static Instrumentation meter;
    public static void premain(String args, Instrumentation inst) { meter = inst; }

    public static void main(String[] args) {
        byte[] array = new byte[Integer.parseInt(args[0])];
        System.out.println(meter.getObjectSize(array));
        System.gc();
        Reference.reachabilityFence(array);
    }
}
```

Temurin 25.0.3에서 아래 두 실행은 같은 힙과 객체 정렬을 사용한다. 일반 객체 헤더에서 `byte[524272]`의 측정값은 524,288이고 원소를 한 개 늘리면 정렬 때문에 524,296이 된다. 다른 VM이나 헤더 설정에서는 출력된 **객체 크기**를 기준으로 경계를 비교한다.

```sh
javac RegionSize.java
printf 'Premain-Class: RegionSize\n' > agent.mf
jar cfm size-agent.jar agent.mf RegionSize.class
for length in 524272 524273; do
  java -Xms64m -Xmx64m -XX:+UseG1GC -XX:G1HeapRegionSize=1m \
    -XX:-UseCompactObjectHeaders -XX:ObjectAlignmentInBytes=8 -Xlog:gc+heap=info \
    -javaagent:size-agent.jar -cp size-agent.jar RegionSize "$length"
done
```

## HotSpot 수집기 선택

| HotSpot 수집기 <!-- row-header --> | 후보로 삼을 부하와 비용 |
| --- | --- |
| Serial | 작은 힙이나 제한된 CPU에서 단순하게 운용한다. 애플리케이션이 멈춘 동안 한 스레드가 수집한다. |
| Parallel | 중단 구간에 여러 GC 스레드를 쓴다. 개별 정지 시간보다 배치 전체 처리량이 우선일 때 비교한다. |
| G1 | 일반적인 서버 구성의 기본 선택지다. 동시 마킹과 정지 중 선택 영역 복사로 처리량과 정지 시간을 절충한다. 목표 정지 시간은 보장값이 아니다. |
| ZGC | 표시·재배치의 상당 부분을 애플리케이션과 동시에 수행한다. 짧은 정지가 중요하고 동시 수집에 필요한 CPU와 힙 여유가 있을 때 비교한다. 세대별 ZGC는 참조 메타데이터와 읽기·쓰기 장벽으로 이동 중인 객체를 추적한다. |
| Shenandoah | 동시 압축으로 정지 시간을 줄인다. 사용하는 JDK 배포판이 제공하는지 확인한다. |

### 동시 수집과 애플리케이션 정지

G1은 동시 마킹으로 살아 있는 객체를 찾고 선택한 영역의 살아 있는 객체를 정지 구간에 복사해 공간을 확보한다. 세대별 ZGC는 참조에 담은 메타데이터와 참조를 읽거나 쓸 때의 장벽(load/store barrier)을 이용해 객체를 이동하는 동안에도 애플리케이션을 실행한다. 동시 수집기에도 모든 애플리케이션 스레드가 잠시 멈추는 단계가 있고, 동시에 작업하는 단계에서는 CPU와 메모리 여유가 필요하다.

### 기존 실행 옵션을 다른 JDK로 옮길 때

CMS는 JDK 14에서 제거됐다. JDK 24부터 ZGC는 세대별 방식만 제공한다. 예전에 사용한 수집기나 모드를 그대로 설정하기 전에 대상 JDK 버전과 배포판이 무엇을 지원하는지 확인한다.

## 같은 부하에서 비교할 값

`-Xlog:gc*,safepoint`로 회수 전후 점유량과 정지 이유·시간을 확인한다. 힙·CPU 제한과 요청량을 맞춘 뒤 처리량, 요청의 p95·p99 지연, CPU 사용률, 할당률을 함께 본다. 예를 들어 정지는 짧아졌어도 동일한 배치의 완료 시간이 길어졌다면 처리량을 우선하는 배치에는 손해일 수 있다.

회수 후 점유량이 계속 올라가면 힙 덤프에서 큰 객체를 붙들고 있는 참조 경로를 찾는다. 회수 직후 점유량은 비슷하게 돌아오는데 순간 할당률만 높다면 할당이 몰린 코드부터 조사한다. 요청 지연이 발생한 시각과 GC 정지가 일치하는지도 함께 확인해야 수집기 변경으로 개선할 수 있는 문제인지 평가할 수 있다.

### 정지는 짧아졌는데 처리량도 줄었다면

초당 1,000건이 들어오고 요청의 99%를 100ms 안에 끝내야 하는 API를 예로 들어 보자. 아래 숫자는 수집기를 비교하는 방법을 보여 주기 위한 가상 측정값이다. 동일한 JDK, 힙·CPU 제한, 요청 구성, 예열 시간과 측정 구간을 사용했다고 가정한다.

| 후보 <!-- row-header --> | GC 정지 p99 | 전체 요청 지연 p99 | 초당 완료 건수 | 대기열 |
| --- | ---: | ---: | ---: | --- |
| G1 | 55ms | 135ms | 1,000 | 일정 |
| ZGC | 4ms | 85ms | 1,000 | 일정 |

이 측정이 반복되고 느린 요청이 G1의 정지 구간과 겹친다면 ZGC는 같은 부하에서 지연 목표까지 만족하는 후보다. 그런데 ZGC의 정지가 그대로 4ms여도 초당 완료가 920건으로 떨어지고 대기열이 계속 늘어난다면 결론이 바뀐다. 매초 약 80건씩 처리가 밀린다. 짧은 구간에 완료한 요청만으로 계산한 85ms는 그 뒤에 대기 중인 요청의 지연을 반영하지 못한다. 비교 구간을 늘려 밀린 요청까지 추적하고 동시 수집에 쓸 CPU와 힙 여유를 확인한다. 같은 비교를 배치에 적용한다면 해당 작업의 완료 시각이 판단 기준이 된다.

## References

- [OpenJDK 25 GA · HotSpot G1의 humongous 크기 판정](https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/hotspot/share/gc/g1/g1CollectedHeap.hpp#L1062-L1075)
- [JDK 25 · 수집기 선택](https://docs.oracle.com/en/java/javase/25/gctuning/available-collectors.html)
- [JDK 25 · G1의 영역과 회수 과정](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html)
- [OpenJDK · 세대별 ZGC의 참조 장벽](https://openjdk.org/jeps/439)
- [OpenJDK · CMS 제거](https://openjdk.org/jeps/363)
- [OpenJDK · ZGC의 비세대 모드 제거](https://openjdk.org/jeps/490)
- [OpenJDK · Shenandoah](https://openjdk.org/jeps/379)
