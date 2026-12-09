---
id: 90
slug: ctes-and-window-functions-in-mysql
title: "CTEs and Window Functions in MySQL"
summary: "중간 결과는 CTE로 재사용하고, 행을 유지한 채 그룹별 순위·누계를 구할 때 윈도우 함수를 씀"
tags:
  - mysql
  - sql
  - cte
  - window-functions
created: 2026-12-07
updated: 2026-12-07
---

# CTEs and Window Functions in MySQL

회원별 최신 주문 한 건을 찾을 때 `MAX(ordered_at)`만 구하면 같은 시각에 들어온 두 주문 중 어느 행을 반환할지 정해지지 않는다. MySQL 8.0 이상에서는 먼저 그룹 안에서 행에 번호를 붙이고 바깥 쿼리에서 고를 수 있다.

## 회원별 최신 주문을 한 건 또는 여러 건 고르기

```sql
WITH ranked AS (
    SELECT customer_id, order_id, ordered_at,
           ROW_NUMBER() OVER (
               PARTITION BY customer_id
               ORDER BY ordered_at DESC, order_id DESC
           ) AS rn
    FROM orders
)
SELECT customer_id, order_id, ordered_at
FROM ranked
WHERE rn = 1;
```

`order_id`가 고유하고 같은 시각의 주문이 41번과 42번이면 위 쿼리는 42번을 고른다. 최신 시각에 해당하는 **두 주문 모두**가 필요하면 `RANK() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC)`로 바꾸고 순위 1을 고른다. 이때 ID까지 정렬에 넣으면 두 행의 순위가 갈린다.

### CTE의 범위와 실행 계획

`WITH`로 만든 CTE는 한 문장 안에서 이름으로 참조한다. MySQL은 단순한 CTE를 바깥 쿼리와 병합할 수 있지만, 위 `ranked`는 윈도우 함수를 포함해 병합 대상에서 제외되고 구체화된다.

MySQL은 `SELECT`, `UPDATE`, `DELETE` 앞에 `WITH`를 둘 수 있다. `INSERT ... SELECT`와 `CREATE TABLE ... SELECT`에서는 `SELECT` 바로 앞에 둔다. 예전 쿼리가 사용자 변수로 행 번호를 계산했다면, 위처럼 파티션과 정렬 기준을 명시해 계산 순서를 표현할 수 있다.

## 집계와 윈도우의 결과 행 수

`GROUP BY customer_id`는 회원별 한 행으로 모은다. 윈도우 함수는 원래 주문 행을 유지한다. 동점에 같은 순위를 주려면 `RANK()` 또는 `DENSE_RANK()`를 사용한다. 점수가 10, 10, 8이면 내림차순 순위는 각각 1·1·3과 1·1·2다. 직전 행과 비교하려면 `LAG`, 다음 행을 보려면 `LEAD`가 맞다.

### 누계에서 ROWS와 RANGE가 갈리는 경우

누계에는 프레임도 중요하다. `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`는 정렬된 현재 **행**까지 더한다. `RANGE`에서 현재 행을 경계로 삼으면 정렬값이 같은 행들이 함께 포함될 수 있다. 최종 출력 순서를 보장하려면 바깥 쿼리에도 `ORDER BY`를 둔다.

예를 들어 앞선 주문 없이 같은 시각에 40원과 60원이 들어왔다고 하자. `ORDER BY ordered_at, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`로 두 주문을 ID순으로 구분하면 누계는 40원, 100원이다(40원 주문의 ID가 더 작은 경우). `ORDER BY ordered_at RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`로 시각만 비교하면 두 행 모두 같은 시각까지의 누계인 100원을 받는다.

### 합계와 분포에서 계산 대상이 달라지는 이유

프레임을 생략한 `SUM(amount) OVER (ORDER BY ordered_at)`는 MySQL에서 현재 시각의 동률 행까지 합산한다. 앞의 40원과 60원 뒤에 다음 시각의 20원 주문을 하나 더 넣으면 결과는 100·100·120원이다. 같은 입력에서 ID로 동률을 풀고 앞의 `ROWS` 프레임을 쓰면 40·100·120원, `SUM(amount) OVER ()`로 창의 정렬까지 빼면 세 행 모두 120원이다. 바깥 쿼리의 정렬은 표시 순서만 바꾸고 이 계산 경계를 바꾸지 않는다.

`SUM`, `AVG`, `MIN`, `MAX`에 `OVER`를 붙이면 지정한 프레임 안의 값으로 집계한다. 분포를 읽는 `CUME_DIST()`와 `NTILE(4)`는 파티션 전체를 사용하고 프레임 지정은 무시한다. 전자는 정렬상 현재 행보다 앞서거나 동률인 행의 비율을, 후자는 행 수가 최대한 비슷한 네 구간 중 현재 행의 번호를 반환한다.

## 계층을 따라가는 재귀 CTE

```sql
WITH RECURSIVE tree AS (
    SELECT id, parent_id, 0 AS depth
    FROM categories WHERE id = 1
    UNION ALL
    SELECT c.id, c.parent_id, t.depth + 1
    FROM categories AS c
    JOIN tree AS t ON c.parent_id = t.id
    WHERE t.depth < 10
)
SELECT id, depth FROM tree ORDER BY depth, id;
```

첫 쿼리가 시작 행을 만들고 재귀 쿼리가 한 단계씩 자식을 찾는다. 깊이 제한은 무한 실행을 막지만 제한보다 깊은 정상 자손도 제외한다. 순환이 가능하면 현재 경로에 있던 노드를 다시 따라가지 않도록 방문 경로를 추적한다. 여러 경로가 같은 자손에 닿을 수 있는 그래프에서 고유한 자손 목록이 필요하면 결과도 노드 ID 기준으로 중복을 제거한다. 서버의 `cte_max_recursion_depth`를 넘기면 MySQL은 오류로 쿼리를 중단한다.

### 깊이 제한과 순환 검사가 다른 결과를 내는 입력

다음은 1의 자식이 2, 2의 자식이 3, 3의 자식이 다시 1인 예다. 각 행에 지금까지 방문한 양의 정수 ID를 `/1/2/`처럼 보관한다. 구분자가 있어야 ID 1과 11을 구별할 수 있다. 재귀 CTE의 열 타입은 시작 쿼리에서 결정되므로, 이 예의 최대 깊이와 ID 길이에 맞춰 경로 열의 폭을 처음부터 지정한다.

```sql
WITH RECURSIVE categories (id, parent_id) AS (
    SELECT 1, 3 UNION ALL SELECT 2, 1 UNION ALL SELECT 3, 2
), tree (id, depth, path) AS (
    SELECT id, 0, CAST(CONCAT('/', id, '/') AS CHAR(128))
    FROM categories WHERE id = 1
    UNION ALL
    SELECT c.id, t.depth + 1, CONCAT(t.path, c.id, '/')
    FROM categories AS c JOIN tree AS t ON c.parent_id = t.id
    WHERE t.depth < 10 AND LOCATE(CONCAT('/', c.id, '/'), t.path) = 0
)
SELECT id, depth FROM tree ORDER BY depth, id;
```

예상 결과는 `(1, 0), (2, 1), (3, 2)` 세 행이다. 경로를 검사하는 `LOCATE` 조건만 빼면 1이 깊이 3에서 다시 나타나고, 깊이 10까지 총 11행이 나온다. 깊이 제한은 비용의 상한을 두고 경로 검사는 같은 조상을 다시 방문하는 일을 막는다.

## References

- [MySQL 8.4 · CTE 병합과 구체화 조건](https://dev.mysql.com/doc/refman/8.4/en/derived-table-optimization.html)
- [MySQL 8.4 · 일반·재귀 CTE](https://dev.mysql.com/doc/refman/8.4/en/with.html)
- [MySQL 8.4 · 윈도우 함수](https://dev.mysql.com/doc/refman/8.4/en/window-functions-usage.html)
- [MySQL 8.4 · 순위·분포 함수](https://dev.mysql.com/doc/refman/8.4/en/window-function-descriptions.html)
- [MySQL 8.4 · 윈도우 프레임](https://dev.mysql.com/doc/refman/8.4/en/window-functions-frames.html)
