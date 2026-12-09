---
id: 92
slug: redis-data-types-and-persistence
title: "Redis Data Types and Persistence"
summary: "키에 수행할 연산으로 자료구조를 고르고, 허용할 데이터 손실 범위로 RDB와 AOF 정책을 정함"
tags:
  - redis
  - persistence
  - replication
  - data-types
created: 2026-12-07
updated: 2026-12-07
---

# Redis Data Types and Persistence

리더보드 전체를 JSON 문자열 하나로 저장하면 사용자 한 명의 점수를 바꿀 때도 목록을 읽고 다시 써야 한다. Sorted Set에 사용자 ID와 점수를 넣으면 점수 변경과 상위 순위 조회를 Redis 명령으로 처리할 수 있다.

## Sorted Set의 점수 갱신과 동률 순위

```text
ZADD leaderboard 125 player-a 140 player-b
ZRANGE leaderboard 0 1 REV WITHSCORES
```

Redis 6.2 이상에서 `REV`는 점수가 높은 쪽부터 읽는다. 결과는 `player-b` 140점, `player-a` 125점 순이다. `player-a`가 125점인 상태에서 이벤트 하나를 두 번 받는 경우를 비교해 보자. 확정 점수라면 `ZADD leaderboard 140 player-a`를 두 번 실행해도 140점이다. 매번 15점을 더하는 `ZINCRBY leaderboard 15 player-a`라면 155점이 된다. 재전달될 수 있는 이벤트에서는 최종 점수와 증분 중 무엇을 받았는지부터 구분한다.

둘 다 140점일 때 `REV`는 멤버 바이트의 역 사전순으로 `player-b`를 먼저 반환한다. 먼저 140점에 도달한 사용자를 앞세우려면 도달 시각 등 별도의 동률 기준을 모델에 담아야 한다.

### 확정 점수가 늦게 도착하면

140점을 저장한 뒤 150점이 도착했고, 그 이후에 과거의 140점이 다시 전달됐다고 하자. 일반 `ZADD`로 마지막 이벤트까지 적용하면 화면에는 140점이 나온다. **최고 기록만 보관**하는 순위표라면 Redis 6.2 이상에서 `ZADD leaderboard GT 140 player-a`로 기존 150점을 유지할 수 있다. 감점도 허용하는 경기에서는 새 140점이 정당한 변경일 수 있다. 그때는 점수 크기 대신 이벤트 버전을 비교해 최신 상태만 반영한다. 증분 이벤트는 ID가 이미 있으면 건너뛰고, 처음 본 ID이면 처리한 ID로 기록하면서 점수를 올린다. ID 확인·기록과 점수 증가를 한 번의 원자적 연산으로 묶고, 재전달될 수 있는 기간만큼 ID를 보관해야 같은 15점을 두 번 더하지 않는다.

## 값에 필요한 연산

| 자료구조 <!-- row-header --> | 맞는 연산 |
| --- | --- |
| String / Hash | 만료 시간이 있는 캐시 항목, 정수 카운터 / 객체 속성 하나만 조회·갱신 |
| List / Set | 양 끝에서 넣고 빼기 / 중복 없는 멤버십과 집합 연산 |
| Sorted Set | 점수 기준 순위와 범위 조회 |
| HyperLogLog | 서로 다른 값의 개수 추정. 멤버 목록이나 정확한 개별 존재 여부는 제공하지 않음 |
| Stream | ID가 붙은 이벤트 보관, 다시 읽기, 소비자 그룹 처리 |

### 연결이 끊긴 구독자가 따라잡아야 할 때

Pub/Sub은 접속한 구독자에게 전달한다. 구독자가 끊긴 동안의 메시지를 복구해야 하면 보관 기간과 소비 위치를 관리할 수 있는 Stream을 검토한다.

## 재시작과 복제는 다른 문제다

### RDB 스냅샷과 AOF 동기화

- **RDB**는 시점 스냅샷이다. 앞의 점수 갱신 직전에 마지막 스냅샷을 마쳤다면, 그것만으로 복구한 순위표에서 `player-a`는 다시 125점이다. 점수 이벤트의 원본이 따로 남아 있으면 그 뒤의 갱신을 재생할 수 있다.
- **AOF**는 쓰기 명령을 기록한다. `appendfsync everysec`는 보통 1초 단위로 디스크에 동기화하므로 장애 직전의 쓰기를 잃을 수 있다. 매 쓰기마다 동기화하면 내구성과 쓰기 지연의 균형이 달라진다.

같은 125 → 140점 갱신이라도 **무엇으로 복구하는지**에 따라 읽는 값이 다르다. RDB와 AOF를 모두 켠 인스턴스를 재시작하면 Redis는 AOF로 데이터를 복원한다. 유효한 AOF에 140점 명령까지 동기화됐다면 140점을 읽는다. 반면 그 갱신을 아직 받지 못한 복제본을 승격하면, 원래 인스턴스의 디스크에 명령이 남아 있어도 새 주 노드에서 보이는 값은 125점이다. 허용할 손실을 정할 때 재시작과 복제본 승격을 각각 시험할 이유다.

### 장애 조치와 키 분산

- **복제**는 다른 노드에 데이터를 전달한다. 기본 비동기 복제에서는 주 노드가 쓰기를 확인한 직후 장애가 나면 승격된 복제본에 그 쓰기가 없을 수 있다. 실수로 삭제한 키도 복제되므로 독립된 백업과 복구 시점이 필요하다.
- **Redis Cluster**는 키를 해시 슬롯으로 나눈다. 여러 키를 한 명령으로 다뤄야 하면 같은 슬롯에 놓여야 하는지 먼저 확인한다. 특정 키로 요청이 쏠리는 부하는 노드를 늘리는 것만으로 분산되지 않는다.

## References

- [Redis 자료구조](https://redis.io/docs/latest/develop/data-types/)
- [Redis · ZRANGE의 순서와 범위](https://redis.io/docs/latest/commands/zrange/)
- [Redis · ZADD 점수 저장](https://redis.io/docs/latest/commands/zadd/)
- [Redis · ZINCRBY 점수 증가](https://redis.io/docs/latest/commands/zincrby/)
- [Redis RDB와 AOF](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)
- [Redis Pub/Sub 전달 보장](https://redis.io/docs/latest/develop/pubsub/)
- [Redis Cluster 명세](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)
