---
id: 96
slug: sorting-algorithms-and-stability
title: "Sorting Algorithms and Stability"
summary: "안정 정렬은 동점자의 입력 순서를 보존하며, 입력이 바뀌어도 순서를 고정하려면 동점자를 끝까지 구분하는 키를 추가함"
tags:
  - algorithms
  - sorting
  - stability
  - complexity
created: 2026-12-07
updated: 2026-12-07
---

# Sorting Algorithms and Stability

도착 순서가 A, B, C이고 점수가 90, 80, 90일 때 점수 내림차순의 안정 정렬 결과는 A, C, B다. 점수가 같은 A와 C의 상대 순서를 보존하기 때문이다. 점수 다음에 ID 순서를 원한다면 안정성에 기대지 말고 비교 조건에 ID를 추가한다.

## 정렬 방식의 시간·공간 비용

| 방식 <!-- row-header --> | 비교·이동 방식 | 평균 / 최악 시간 | 보조 공간 | 보통의 구현에서 안정성 |
| --- | --- | --- | --- | --- |
| 버블 | 인접 역전 쌍 교환 | O(n²) / O(n²) | O(1) | 안정. 교환 없는 패스에서 끝내면 이미 정렬된 입력은 O(n) |
| 선택 | 남은 구간의 최솟값을 앞으로 교환 | O(n²) / O(n²) | O(1) | 불안정. 비교 횟수에 비해 교환이 적음 |
| 삽입 | 정렬된 앞부분에 다음 항목을 삽입 | O(n²) / O(n²) | O(1) | 안정. 이미 정렬된 입력은 O(n) |
| 병합 | 정렬된 두 구간을 합침 | O(n log n) / O(n log n) | 배열 기준 O(n) | 동률에서 왼쪽 항목을 먼저 택하면 안정 |
| 퀵 | 피벗으로 분할한 뒤 각 구간을 정렬 | O(n log n) / O(n²) | 단순 재귀 스택 평균 O(log n), 최악 O(n) | 일반적인 제자리 분할은 불안정 |
| 힙 | 힙의 최댓값을 뒤에서부터 배치 | O(n log n) / O(n log n) | 배열 기반 O(1) | 불안정 |

표는 비교 기반 배열 구현을 기준으로 한다. 퀵 정렬의 평균은 피벗이 반복해서 한쪽 끝에 치우치지 않는다는 가정이다.

### 같은 값을 멀리 교환할 때 순서가 뒤집히는 이유

오름차순으로 `[A(2), B(2), C(1)]`을 선택 정렬하면 첫 패스에서 최솟값 C와 맨 앞의 A를 교환한다. 결과는 `[C(1), B(2), A(2)]`다. A와 B를 직접 비교해서 교환한 적이 없어도 두 항목의 순서는 바뀌었다. 삽입 정렬에서 새 원소보다 **큰** 원소만 한 칸씩 밀면 같은 값끼리는 서로를 건너뛰지 않는다.

### 입력이 메모리보다 클 때

메모리에 들어가는 만큼씩 읽어 정렬한 조각을 디스크에 쓴다. 병합할 때는 각 조각의 맨 앞 값만 비교하고, 꺼낸 조각에서 다음 값 하나를 읽는다. 입력 전체를 다시 메모리에 올릴 필요가 없다. 조각을 나누기 전의 동점 순서까지 보존해야 한다면 원래 입력 위치를 동률 비교에 쓸 수 있다.

## Java의 보장 범위

```java
record Entry(String id, int score) {}
var entries = new ArrayList<>(List.of(
    new Entry("A", 90), new Entry("B", 80), new Entry("C", 90)));
entries.sort(Comparator.comparingInt(Entry::score).reversed());
System.out.println(entries.stream().map(Entry::id).toList()); // [A, C, B]
```

입력이 C, B, A로 들어오면 같은 비교기의 결과는 C, A, B다. 항상 A를 먼저 보여 줘야 한다면 비교기에 `.thenComparing(Entry::id)`를 붙인다. 이 예제에서 A와 C의 ID는 서로 다르다. 두 사람의 팀명이 같다면 보조 키로 팀명만 추가해도 동률이 남아 입력 순서를 따른다. 순서를 고정하려면 비교 키의 조합이 구분할 항목 사이의 동률을 모두 풀어야 한다. 안정 정렬은 입력의 동률 순서를 보존하므로, 입력 순서 자체가 바뀔 수 있는 조회에 고정된 순서를 만들어 주지는 않는다.

### 객체와 원시형 배열의 정렬 계약

`List.sort`, `Collections.sort`와 객체 배열의 `Arrays.sort`는 비교 결과가 같은 원소의 상대 순서를 보존한다. JDK 25 문서는 객체 배열에 적응형 병합 정렬을, `int[]` 오버로드에는 듀얼 피벗 퀵 정렬을 구현 설명으로 제시한다. 원시형 배열에는 같은 값의 원소에 별도 객체 ID가 없다. 호출자가 의존할 수 있는 보장은 개별 API의 계약을 기준으로 판단한다.

## References

- [Princeton Algorithms · 정렬 알고리즘 비교표](https://algs4.cs.princeton.edu/cheatsheet/)
- [JDK · Arrays.sort](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Arrays.html)
- [JDK · List.sort의 안정성](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
