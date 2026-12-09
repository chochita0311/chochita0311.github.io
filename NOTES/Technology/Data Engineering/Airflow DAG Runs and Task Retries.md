---
id: 95
slug: airflow-dag-runs-and-task-retries
title: "Airflow DAG Runs and Task Retries"
summary: "하루 구간을 주는 timetable로 집계하고 시작 날짜를 키로 삼아, 재시도나 backfill에서도 같은 날짜의 행을 갱신함"
tags:
  - airflow
  - dag
  - orchestration
  - retries
  - backfill
created: 2026-12-07
updated: 2026-12-07
---

# Airflow DAG Runs and Task Retries

UTC 기준 하루치 이벤트 수를 집계한 뒤, DB 커밋은 성공했지만 워커가 성공 상태를 보고하기 전에 종료됐다고 하자. 다음 날 재시도해도 같은 날짜의 결과 한 행만 남아야 한다. 이를 위해 DAG run이 읽을 구간과 집계 행의 고유 키를 같은 업무 날짜에 맞춘다.

## 1. Airflow 3에서 실행되는 경로

1. DAG processor가 Python 정의를 읽어 태스크와 의존 관계를 직렬화한다. DAG 파일의 최상위 코드에서 외부 API를 호출하면 파싱 때마다 비용이 생긴다.
2. scheduler는 스케줄과 의존 조건을 보고 DAG run의 task instance를 실행 가능 상태로 만든다. 메타데이터 DB에는 실행 상태와 이력이 남는다.
3. executor가 실행 위치를 정한다. LocalExecutor는 로컬 프로세스를, CeleryExecutor는 분산 워커를, KubernetesExecutor는 태스크별 Pod를 사용할 수 있다. 특정 태스크에서 Pod를 띄우는 KubernetesPodOperator는 별도로 선택하는 연산자다. 그 Pod에 쓸 이미지, CPU·메모리 요청량과 한도, 실행 가능한 노드를 지정할 수 있다.
4. Airflow 3의 API server는 UI·API와 태스크 실행 API를 제공한다. 워커의 태스크 코드는 Task SDK를 통해 실행 정보에 접근한다. 여러 스케줄러 구성도 가능하며 DB와 DAG 파싱 처리량을 함께 살핀다.

### Operator, Hook, XCom의 역할

Operator는 태스크가 수행할 일을 정의하고 Hook은 외부 시스템에 연결하는 코드를 제공한다. 예를 들어 아래 태스크는 PostgresHook으로 집계를 저장한다. 다음 태스크가 그 결과 파일을 써야 한다면 큰 파일은 객체 저장소에 두고, XCom으로는 경로나 작은 값만 건넨다.

## 2. 어느 날짜의 집계를 다시 쓸까?

Airflow 3의 기본 `create_cron_data_intervals=False` 설정에서 단순히 `schedule="@daily"`를 쓰면 트리거 시점의 구간 시작과 끝이 같다. `[시작, 끝)`으로 전날 데이터를 읽으려면 실행할 날짜의 의미를 먼저 정해야 한다. 아래 Airflow 3.4 예제는 UTC 자정 사이의 구간을 만드는 타임테이블을 DAG에 직접 지정한다.

```python
from datetime import datetime, timezone

from airflow.sdk import CronDataIntervalTimetable, dag, get_current_context, task
from airflow.providers.postgres.hooks.postgres import PostgresHook

@dag(schedule=CronDataIntervalTimetable("0 0 * * *", timezone="UTC"),
     start_date=datetime(2026, 1, 1, tzinfo=timezone.utc), catchup=False)
def daily_counts():
    @task(retries=2)
    def save_count():
        context = get_current_context()
        start, end = context["data_interval_start"], context["data_interval_end"]
        PostgresHook(postgres_conn_id="reporting_db").run(
            """
            INSERT INTO daily_count (business_date, total)
            SELECT %(day)s, COUNT(*) FROM events
            WHERE occurred_at >= %(start)s AND occurred_at < %(end)s
            ON CONFLICT (business_date) DO UPDATE SET total = EXCLUDED.total
            """,
            parameters={"day": start.date(), "start": start, "end": end},
        )

    save_count()

daily_counts()
```

### UTC 구간과 저장 키를 맞춰 결과 확인하기

Postgres provider와 업무 DB 연결 `reporting_db`를 준비하고 `events.occurred_at`은 시간대를 포함한 타임스탬프, `daily_count.business_date`는 기본 키로 둔다. 1월 1일 구간은 1월 2일 00:00 UTC에 닫힌다. `catchup=False`인 이 DAG를 1월 2일 오후에 처음 활성화하면 그때의 최근 완료 구간은 1월 1일이다. 이미 더 최근 구간이 닫힌 뒤에 처음 활성화했다면 1월 1일을 지정해 backfill해야 그 날짜를 재현할 수 있다.

태스크가 실제로 시작한 시각과 관계없이 1월 1일 00:00 이상, 1월 2일 00:00 미만의 이벤트를 센다. 그 구간에 2건이 있으면 `(2026-01-01, 2)` 한 행이 남고, 정확히 1월 2일 자정의 이벤트는 다음 구간에 속한다.

예제를 재현하려면 `reporting_db`가 가리키는 빈 실습 DB에 다음 데이터를 한 번 넣는다. 업무 날짜를 기본 키로 두어 같은 구간의 재실행이 기존 행을 찾게 한다.

```sql
CREATE TABLE events (occurred_at timestamptz NOT NULL);
CREATE TABLE daily_count (business_date date PRIMARY KEY, total bigint NOT NULL);
INSERT INTO events VALUES
    ('2026-01-01 00:00:00+00'), ('2026-01-01 23:59:59+00'),
    ('2026-01-02 00:00:00+00');
```

| 같은 구간을 쓰는 시점 <!-- row-header --> | `daily_count`에 남는 값 |
| --- | --- |
| 1월 1일 구간을 처음 집계 | `(2026-01-01, 2)` |
| 커밋 뒤 워커가 중단돼 다음 날 재시도 | 같은 DAG run의 구간으로 덮어써 같은 한 행, 2건 |
| 1월 1일 이벤트 한 건이 뒤늦게 도착해 backfill | 같은 한 행, 3건 |

이 예제의 `data_interval_end`는 **다음 날** 자정이다. 그 날짜나 실행하는 날의 `now()`로 저장 키를 만들면 전날 집계가 다른 날짜에 들어간다. 재시도 때 합계를 계속 더하면 같은 주문도 두 번 센다.

### 재시도 횟수와 시도별 시간 한도

`retries=2`는 최초 시도 뒤 최대 두 번 더 시도한다는 뜻이다. `retry_delay`는 다음 시도까지의 간격, `retry_exponential_backoff`는 간격을 늘리는 옵션, `execution_timeout`은 시도 한 번의 실행 시간 한도다. 예를 들어 첫 시도가 제한 시간을 넘겨 실패했더라도 재시도 횟수가 남아 있으면 같은 구간으로 다시 시도할 수 있다.

## 3. 재시도, catchup, backfill

재시도는 같은 task instance에서 실패한 작업을 다시 시도한다. `catchup`은 타임테이블에 따라 놓친 과거 스케줄의 DAG run을 만들지 결정한다. backfill은 원하는 과거 구간을 명시적으로 다시 처리할 때 쓴다. Airflow 3.4에서 성공한 날짜도 다시 계산하려면 재처리 옵션을 `completed`로 선택한다. 위 예제처럼 파티션 키가 없는 타임테이블에서 3.4.0은 해당 논리 날짜의 run이 없으면 새로 만들고, 재처리할 기존 run이 있으면 그 태스크를 초기화하고 같은 run을 다시 대기열에 넣는다. 일시 장애를 복구할 때와 몇 달 치 데이터를 다시 계산할 때의 동시 실행 한도는 따로 정할 수 있다.

1월 1일 run이 성공한 뒤 `events`에 `2026-01-01 12:00:00+00` 이벤트를 한 건 더 넣는다. 위 DAG를 등록한 Airflow 3.4에서 다음 명령은 시작과 끝을 모두 포함해 **1월 1일 한 구간**을 다시 처리한다.

```sh
airflow backfill create --dag-id daily_counts \
  --from-date 2026-01-01 --to-date 2026-01-01 --reprocess-behavior completed
```

원래 run의 구간이 1월 1일 하루였다면 완료 뒤 `SELECT total FROM daily_count WHERE business_date = DATE '2026-01-01'`의 예상값은 3이다. 같은 논리 날짜의 최신 run이 아직 대기 또는 실행 중이면 이번 backfill에서는 그 날짜를 건너뛴다.

기존 DAG의 트리거 타임테이블을 데이터 구간 타임테이블로 바꿀 때는 같은 논리 날짜가 겹쳐 한 회차가 건너뛰어질 수 있다. 먼저 그 날짜의 run과 저장된 `data_interval_start`·`data_interval_end`를 확인한다. run 자체가 없으면 새 타임테이블로 backfill할 수 있다. 시작과 끝이 같은 옛 run이 존재하면 3.4.0에서 이를 재처리해도 저장된 구간은 그대로다. 이 경우 같은 날짜에 쓰는 다른 작업을 먼저 마친다. 의도한 두 UTC 경계를 명시한 보정 작업으로 그 날짜를 다시 집계하고 저장된 값을 확인한다.

### 지연을 찾는 로그와 Deadline Alerts

지연을 조사할 때는 DAG run과 task instance의 상태·시도별 로그를 함께 본다. 기존 SLA 기능은 Airflow 3.0에서 제거됐다. 3.1에서 도입된 Deadline Alerts는 3.4에서도 실험 기능이다. 기준 시각에 설정한 간격을 더해 마감 시각을 계산한다. 스케줄러가 마감 경과를 감지하면 콜백이 실행되며, 진행 중인 태스크는 계속 실행된다.

## References

- [Airflow 3.4 CLI · backfill create의 날짜와 재처리 옵션](https://airflow.apache.org/docs/apache-airflow/3.4.0/cli-and-env-variables-ref.html#backfill)
- [Airflow 3.4 · 트리거 시점과 데이터 구간 타임테이블](https://airflow.apache.org/docs/apache-airflow/3.4.0/authoring-and-scheduling/timetable.html)
- [Airflow 3.4.0 소스 · 파티션 키가 없는 run을 재처리하는 분기](https://github.com/apache/airflow/blob/3.4.0/airflow-core/src/airflow/models/backfill.py#L386-L465)
- [Airflow 3.4.0 소스 · 기존 run을 다시 대기열에 넣을 때 갱신하는 필드](https://github.com/apache/airflow/blob/3.4.0/airflow-core/src/airflow/models/backfill.py#L576-L619)
- [Airflow 3.4 · backfill 재처리 옵션](https://airflow.apache.org/docs/apache-airflow/3.4.0/core-concepts/backfill.html)
- [PostgresHook · 업무 DB 연결](https://airflow.apache.org/docs/apache-airflow-providers-postgres/stable/_api/airflow/providers/postgres/hooks/postgres/index.html)
- [Airflow · 구성요소와 실행 구조](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/overview.html)
- [Airflow 3 · Task SDK와 API server 변경](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)
- [Airflow · DAG run과 데이터 구간](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html)
- [Airflow · XCom](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/xcoms.html)
- [Airflow · 태스크 실행 시간 한도](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html)
- [Airflow · KubernetesPodOperator의 Pod 구성](https://airflow.apache.org/docs/apache-airflow-providers-cncf-kubernetes/stable/operators.html)
- [Airflow 3.4 · Deadline Alerts의 상태와 동작](https://airflow.apache.org/docs/apache-airflow/3.4.0/howto/deadline-alerts.html)
- [Airflow · SLA에서 Deadline Alerts로 옮기기](https://airflow.apache.org/docs/apache-airflow/stable/howto/sla-to-deadlines.html)
