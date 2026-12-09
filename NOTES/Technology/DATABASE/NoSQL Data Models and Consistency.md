---
id: 91
slug: nosql-data-models-and-consistency
title: "NoSQL Data Models and Consistency"
summary: "조회 경로에 맞춰 저장 모델과 파티션 키를 고르고, 원자적 쓰기와 읽기 일관성의 범위를 확인함"
tags:
  - nosql
  - data-modeling
  - consistency
  - partitioning
created: 2026-12-07
updated: 2026-12-07
---

# NoSQL Data Models and Consistency

세션을 ID 하나로 읽는 서비스와 친구의 친구를 여러 단계 따라가는 서비스는 필요한 인덱스와 데이터 배치가 다르다. 저장할 JSON의 모양만 보고 데이터베이스를 고르면 실제 조회 때 전체 파티션을 훑게 될 수 있다.

## 조회 경로에 맞는 데이터 모델

| 모델 <!-- row-header --> | 향하는 조회 | 설계할 때 확인할 점 |
| --- | --- | --- |
| 키–값 | 세션 ID로 값 하나 읽기. Redis, DynamoDB | 키를 모르는 조회와 보조 인덱스 비용 |
| 문서 | 상품과 함께 조회하는 속성을 문서 하나에 저장. MongoDB | 문서 성장, 중복 필드 업데이트, 검증 규칙 |
| 와이드 컬럼 | 장치와 날짜별로 시간 순서의 측정값 읽기. Cassandra | 파티션 키로 조회 범위를 좁히고 파티션 내부 정렬 키를 정함 |
| 그래프 | 사용자 사이의 관계나 여러 단계의 경로 찾기. Neo4j | 간선 방향, 탐색 깊이, 연결이 몰린 노드의 비용 |

## 분산 키와 스키마

수평 확장이 가능한 제품도 한 키에 작업이 집중되면 그 파티션이 병목이다. 장치 ID와 날짜를 파티션 키로 묶으면 한 파티션에 쌓이는 이력은 하루치로 한정된다. 그 장치의 당일 쓰기는 여전히 같은 키에 몰리고, 여러 달을 읽는 쿼리는 날짜별 결과를 합쳐야 한다. 예를 들어 30일 조회라면 한 장치에 대해 날짜별 파티션의 결과를 모은다. 파티션을 더 잘게 나누면 쓰기를 분산할 여지는 커지지만 같은 조회가 찾아갈 키도 늘어난다.

1월 1일 00:00 UTC부터 1월 31일 00:00 UTC 직전까지, 한 장치의 온전한 30일치를 조회한다고 하자. 장치·날짜 키를 시간 단위로 자르면 읽을 키는 30개에서 최대 720개가 된다. 한 시간에 들어오는 쓰기는 여전히 같은 키로 간다. 같은 날짜 안에서도 쓰기를 나누려면 각 이벤트를 서로 다른 버킷에 보낼 값이 필요하다. 이벤트 ID를 고르게 네 버킷에 배정하고 버킷까지 파티션 키에 넣으면 동시 쓰기가 분산될 수 있고, 30일 조회는 최대 120개 키의 결과를 합쳐야 한다. 하나의 파티션에 보관할 기간과 같은 순간에 쓰기를 받을 파티션 수는 서로 다른 설계 변수다.

### 구형 문서와 신형 문서를 함께 읽는 기간

유연한 문서 스키마도 필드 타입을 바꾸는 동안 구형 문서와 신형 문서를 어떻게 읽을지 정해야 한다. 구형 문서에 배송지가 문자열로, 신형 문서에는 주소 객체로 들어 있다면 읽는 쪽이 두 형식을 처리하도록 배포한 뒤 기존 문서를 이행할 수 있다.

## 어디까지 원자적이고 언제 읽을 수 있나

MongoDB의 한 문서 쓰기는 원자적이다. 여러 문서의 쓰기를 한 트랜잭션으로 묶으려면 복제 세트 또는 샤딩 클러스터를 사용해야 한다. 단독 서버에서는 이 트랜잭션을 실행할 수 없다. 여러 값을 한 번에 바꿔야 하는지, 같은 문서에 두어도 되는지가 모델을 바꾼다. 예를 들어 주문과 그 항목을 한 문서에서 함께 갱신하는 설계와 상품별 재고 문서까지 함께 바꾸는 설계는 필요한 트랜잭션 범위가 다르다.

### 주문 승인 직후 어느 경로로 읽을까?

DynamoDB에서는 테이블과 로컬 보조 인덱스에서 강한 일관성 읽기를 선택할 수 있지만 글로벌 보조 인덱스는 최종 일관성 읽기를 제공한다. 글로벌 보조 인덱스의 `Query`에 `ConsistentRead=true`를 주면 최신 버전을 기다려 주는 대신 `ValidationException`이 발생한다.

예를 들어 주문 승인 직후 확인 화면이 주문 ID를 이미 안다면, 쓰기를 승인한 리전의 DynamoDB 기본 테이블에서 키와 `ConsistentRead=true`로 해당 변경을 확인할 수 있다. 다중 리전 최종 일관성(MREC) 글로벌 테이블에서 다른 리전으로 읽기를 보내면 그 리전에는 쓰기가 아직 복제되지 않았을 수 있다. 같은 주문을 '승인됨' 상태로 검색하는 글로벌 보조 인덱스에는 잠시 결과가 없을 수 있다. 확인 화면에서 그 검색 결과만 보고 주문 승인을 재실행하면 중복 처리 위험이 생긴다.

네트워크가 분할돼 복제본끼리 통신할 수 없다고 하자. 정상인 노드가 받은 모든 요청에 응답하려면 반대편에서 승인한 최신 쓰기를 모른 채 오래된 값을 내줄 수 있다. 최신 쓰기를 보지 못한 읽기를 허용하지 않으면 그동안 일부 요청은 대기하거나 실패한다. 주문 승인 확인과 잠시 늦어도 되는 검색 목록은 이 선택이 달라질 수 있다.

## References

- [DynamoDB · Query의 ConsistentRead와 보조 인덱스](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_Query.html)
- [MongoDB · 다중 문서 트랜잭션을 지원하는 배포 형태](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/)
- [DynamoDB · 글로벌 테이블의 리전 간 일관성](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/V2globaltables_HowItWorks.html)

- [AWS · NoSQL 데이터 모델](https://aws.amazon.com/nosql/)
- [MongoDB · 원자성과 트랜잭션](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [DynamoDB · 읽기 일관성과 인덱스](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)
- [IBM · 네트워크 분할 중의 일관성과 가용성](https://www.ibm.com/think/topics/cap-theorem)
