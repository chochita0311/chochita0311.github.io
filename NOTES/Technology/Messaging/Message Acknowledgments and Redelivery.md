---
id: 94
slug: message-acknowledgments-and-redelivery
title: "Message Acknowledgments and Redelivery"
summary: "처리 ID와 재고 변경을 함께 커밋한 뒤 RabbitMQ ack·Kafka 오프셋 커밋·SQS 삭제로 완료를 알림"
tags:
  - rabbitmq
  - kafka
  - sqs
  - acknowledgment
  - redelivery
created: 2026-12-07
updated: 2026-12-07
---

# Message Acknowledgments and Redelivery

재고가 10개일 때 소비자가 이벤트 `evt-42`를 받아 한 개를 차감했다. DB는 9개를 커밋했는데, 소비자가 완료를 알리기 직전에 종료됐다. 소비자가 다시 뜨면 브로커의 전달 상태와 DB의 재고 수는 서로 독립적으로 남는다. 어느 쪽이 무엇을 기억하는지가 복구 방법을 결정한다.

## 1. 브로커가 기록하는 처리 완료

| 시스템 <!-- row-header --> | 소비자가 완료를 알리는 방법 | 그 신호 전에 프로세스가 종료되면 |
| --- | --- | --- |
| RabbitMQ 큐 | 수동 ack로 해당 전달의 처리를 확인 | 채널이나 연결이 닫히면 미확인 메시지가 재전달될 수 있음 |
| Kafka | 그룹이 파티션의 **다음** 오프셋을 커밋 | 새 소비자가 마지막 커밋 위치부터 읽어 이미 처리한 레코드를 다시 받을 수 있음 |
| Amazon SQS | 가장 최근 수신의 receipt handle로 메시지를 삭제 | visibility timeout 뒤에 메시지가 다시 보일 수 있음. Standard 큐는 중복과 순서 변경을 허용 |

## 2. 재전달돼도 재고를 한 번만 차감하기

`processed_event`의 기본 키를 `(consumer_name, event_id)`로 둔다. 같은 이벤트를 재시도할 때도 같은 ID를 쓴다. 다음 PostgreSQL 예제에서 `processed_event.sku`는 `stock.sku`를 참조하는 외래 키이고, 재고 열은 `on_hand integer NOT NULL CHECK (on_hand >= 0)`이다. 상품 `sku-7`의 시작 재고는 10개다.

```sql
BEGIN;
WITH first_delivery AS (
    INSERT INTO processed_event (consumer_name, event_id, sku)
    VALUES ('inventory', 'evt-42', 'sku-7')
    ON CONFLICT (consumer_name, event_id) DO NOTHING
    RETURNING sku
)
UPDATE stock SET on_hand = on_hand - 1
FROM first_delivery
WHERE stock.sku = first_delivery.sku;
COMMIT;
```

처음에는 `RETURNING`이 상품 키 한 행을 돌려줘 재고가 10 → 9가 된다. **커밋을 확인한 뒤** 브로커에 완료를 알린다. 그 사이에 소비자가 죽어 같은 이벤트가 다시 오면 `RETURNING` 결과가 비어 있어 `UPDATE`도 0행이다. 재고는 9이고, 이제 다시 완료를 알릴 수 있다.

### 커밋 전후의 실패와 외부 효과

커밋 **전**에 죽으면 재고와 이벤트 ID가 함께 롤백된다. 다시 받았을 때 정상적으로 10 → 9가 된다. 상품이 없거나 차감하면 음수가 되는 경우에는 외래 키나 `CHECK` 제약이 실패해 이벤트 ID도 남지 않는다. 반대로 브로커에 먼저 완료를 알리면 DB 반영 전에 죽었을 때 재고가 10으로 남고 메시지는 건너뛸 수 있다. 외부 결제처럼 효과가 이 DB 트랜잭션 밖에 있으면 상대 시스템의 멱등 키 등 별도의 중복 방지 계약이 필요하다.

## 3. RabbitMQ에서 발행 확인과 소비 확인 구분하기

publisher confirm은 브로커가 **발행을 인수**했음을 생산자에게 알린다. 재고가 9로 바뀌었다는 뜻은 아니다. 소비자의 수동 ack는 **그 구독자에게 전달된 작업**에 대한 신호다. 라우팅할 큐가 없는 발행까지 잡으려면 `mandatory`와 반환 메시지도 처리한다.

예를 들어 `mandatory`를 켰는데 대체 exchange를 포함해 메시지가 어느 큐로도 라우팅되지 않으면 브로커는 `basic.return`으로 메시지를 돌려준 뒤 그 발행의 confirm도 보낼 수 있다. confirm만 세면 어떤 큐에도 들어가지 않은 일을 성공으로 기록하게 된다. 반대로 재고 차감을 커밋한 소비자는 **전달을 받은 채널에서** `basicAck(deliveryTag, false)`로 그 한 건을 확인한다. 전달 태그는 채널 안에서만 의미가 있다. 새 채널로 이전 태그를 확인하면 프로토콜 오류로 그 채널이 닫힐 수 있다.

### 적체가 소비자 부재인지 처리 지연인지 판별하기

수동 ack와 prefetch를 함께 쓰면 소비자에게 한꺼번에 전달할 미확인 작업 수를 제한할 수 있다. 적체가 생기면 전달 대기 수, 전달됐지만 아직 ack되지 않은 수, 연결된 소비자 수를 함께 본다. `consumers=0`이고 `messages_ready`가 늘면 먼저 구독과 워커의 연결을 확인한다.

이 큐에 소비자가 한 개이고 prefetch가 10이면, 큐의 `messages_unacknowledged`가 10에 머무는 동안 마지막 처리 완료 시각과 DB 지연을 확인한다. 소비자 두 개에 같은 한도가 각각 적용됐다면 큐 전체에는 최대 20건이 전달된 채 남을 수 있다. 처리 불가능한 입력은 무한 requeue를 피하고 재시도 한도 뒤 dead-letter exchange로 별도 큐에 보낸다.

### 실패 큐가 메시지를 실제로 받았는지

기본 dead-letter 재발행에서는 원래 큐가 대상 큐의 확인을 기다리지 않는다. 대상이 일시적으로 쓸 수 없는 상태라면 원래 큐에서 빠진 메시지가 실패 큐에도 없을 수 있다. RabbitMQ 4.x에서 소스가 quorum queue이고 실패한 작업도 보존해야 한다면, 실패 큐를 dead-letter exchange에 해당 라우팅 키로 바인딩한다. 소스 큐에 적용하는 정책의 `dead-letter-exchange`에 그 exchange 이름을 넣고 `dead-letter-strategy=at-least-once`, `overflow=reject-publish`를 함께 설정한다. 이 구성은 대상의 확인을 받을 때까지 원래 큐에 메시지를 보관한다. 전달을 다시 시도하는 동안 생길 수 있는 중복은 실패 큐를 처리하는 소비자도 이벤트 ID로 구분해야 한다.

## 4. Kafka와 SQS의 복구 단위

### Kafka 그룹 오프셋과 토픽 간 트랜잭션

Kafka는 커밋 뒤에도 로그를 보관 정책에 따라 유지한다. 다른 그룹은 같은 파티션을 독립적으로 읽을 수 있고, 각 그룹은 남아 있는 범위에서 되감을 수 있다. 순서는 파티션 안에서 보장된다. Kafka 토픽 사이의 처리라면 출력 레코드와 소비 오프셋을 한 트랜잭션에 묶고 출력 소비자는 `read_committed`로 커밋된 결과만 읽을 수 있다. 외부 재고 DB는 그 트랜잭션의 참여자가 아니다.

### SQS FIFO의 중복 제거와 가시성 시간

SQS FIFO의 순서 보장 단위는 메시지 그룹이다. 같은 중복 제거 ID로 5분 안에 다시 **발행**하면 설정한 범위 안에서 중복 삽입을 막는다. `DeduplicationScope=queue`면 큐 전체, `messageGroup`이면 같은 메시지 그룹 안에서만 적용된다. 두 그룹에 같은 ID를 하나씩 보내면 그룹 단위 설정에서는 두 건 모두 들어갈 수 있다.

소비자가 DB에 저장한 뒤 메시지를 **삭제**하지 못하면 같은 메시지를 다시 받을 수 있다. 수신할 때마다 receipt handle이 새로 발급되므로 재전달 뒤에는 가장 최근 handle로 `DeleteMessage`를 호출한다. 예전 handle을 쓰면 성공 응답이 와도 메시지가 남을 수 있다. 긴 작업은 visibility timeout을 연장하고, 반복 실패는 redrive 정책으로 분리한다. 단, FIFO 작업을 중간에 DLQ로 빼면 해당 그룹의 뒤 작업이 먼저 처리될 수 있으므로 업무 순서를 반드시 유지해야 할 때는 이 조건도 검토한다. 빈 큐 조회 비용을 줄일 때는 long polling을 쓴다.

## 5. RabbitMQ 라우팅과 큐 수명을 선택하는 경우

재고와 알림이 각각 주문을 처리해야 한다면 두 큐를 exchange에 따로 바인딩한다. 같은 큐를 구독한 두 소비자는 그 큐의 일을 나눠 받는다. 생산자는 TCP 연결의 AMQP 0-9-1 채널로 발행하고, exchange는 아래 바인딩 규칙으로 받을 큐를 정한다.

| Exchange <!-- row-header --> | 큐가 선택되는 조건 | 주문 예시 |
| --- | --- | --- |
| `direct` | 발행 키와 바인딩 키가 정확히 일치 | `order.paid`에 바인딩한 큐는 `order.cancelled`를 받지 않는다. |
| `topic` | 점으로 구분한 단어 패턴이 일치. `*`는 한 단어, `#`는 0개 이상의 단어 | `order.*`는 `order.paid`를 받지만 `order.eu.paid`는 받지 않는다. |
| `fanout` | 라우팅 키에 관계없이 바인딩된 모든 큐 | 재고와 알림이 각자의 큐로 같은 주문을 받는다. |
| `headers` | 바인딩한 헤더의 값이 일치 | `region=eu` 헤더를 기준으로 해당 큐를 선택한다. |

### 재시작 또는 연결 종료 뒤의 큐 수명

- **재시작 후에도 일할 큐**는 durable로 선언하고 메시지를 persistent로 발행할지도 정한다. durable classic 큐가 재시작 뒤 다시 나타나도 그 안에 있던 transient 메시지는 복구되지 않는다. 일반 작업은 classic queue, 복제 내구성이 필요하면 quorum queue, 위치를 지정해 재생하려면 stream을 검토한다. Classic 큐의 lazy 설정은 3.12부터 무시되고, 비내구성·비독점 classic 큐는 4.3부터 기본 설정에서 선언이 제한된다.
- **수명이 짧은 큐**에서는 삭제 조건을 확인한다. Exclusive 큐는 선언한 연결이 닫힐 때, 소비자가 붙은 적이 있는 auto-delete 큐는 마지막 소비자가 떠날 때 삭제된다.

### 요청과 응답을 짝짓는 방법

요청자는 요청에 응답을 받을 큐 `reply_to`와 식별자 `correlation_id`를 넣는다. 소비자는 그 큐에 같은 식별자를 붙여 응답하고, 요청자는 기다리던 요청과 응답을 짝짓는다. 서버가 응답을 보낸 뒤 요청을 ack하기 전에 종료되면, 재전달된 요청이 같은 식별자의 응답을 한 번 더 만들 수 있다. 클라이언트는 이미 완료한 요청을 중복 응답으로 다시 완료하지 않도록 한다. 임의의 작업 ID로 대상을 찾거나 처리 순서를 바꿔야 한다면 별도 상태 저장소나 우선순위 설계를 검토한다.

## References

- [RabbitMQ · dead-letter 재발행의 보장 범위](https://www.rabbitmq.com/docs/dlx#safety)
- [RabbitMQ · quorum queue의 at-least-once dead-letter 설정](https://www.rabbitmq.com/docs/quorum-queues#dead-lettering)
- [PostgreSQL · INSERT의 ON CONFLICT와 RETURNING](https://www.postgresql.org/docs/current/sql-insert.html)
- [RabbitMQ · publisher confirms와 consumer acknowledgments](https://www.rabbitmq.com/docs/confirms)
- [RabbitMQ · 소비자마다 적용되는 prefetch](https://www.rabbitmq.com/docs/consumer-prefetch)
- [RabbitMQ · 큐 종류와 수명](https://www.rabbitmq.com/docs/queues)
- [RabbitMQ · exchange별 라우팅](https://www.rabbitmq.com/docs/exchanges)
- [RabbitMQ · classic 큐의 lazy 설정](https://www.rabbitmq.com/docs/lazy-queues)
- [RabbitMQ · 요청과 응답 연결](https://www.rabbitmq.com/tutorials/tutorial-six-java)
- [Kafka · 소비 위치와 커밋](https://kafka.apache.org/40/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html)
- [Kafka · 메시지 전달과 트랜잭션](https://kafka.apache.org/40/design/design/)
- [AWS · DeleteMessage와 최신 receipt handle](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_DeleteMessage.html)
- [AWS · FIFO 큐의 DeduplicationScope](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_SetQueueAttributes.html)
- [AWS · FIFO 큐의 DLQ와 처리 순서](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html)
- [AWS · SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)
- [AWS · FIFO 메시지 그룹과 전달 순서](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html)
- [AWS · FIFO 발행 시 중복 제거](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html)
- [AWS · SQS long polling](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html)
