---
id: 36
slug: mysql-index-and-query-planning
title: "MySQL Index and Query Planning"
summary: "비교값의 타입을 컬럼에 맞추고, `EXPLAIN`으로 인덱스 접근 경로와 추가 정렬 여부를 확인함"
tags:
  - technology
  - database
  - mysql
  - indexing
  - query-optimization
created: 2026-04-20
updated: 2026-12-07
---

# MySQL Index and Query Planning

인덱스를 만든 문자열 열에 `WHERE code = 10000001`을 쓰면, 실행 계획에 인덱스 이름이 나와도 처음부터 끝까지 훑을 수 있다. MySQL이 관계형 테이블에서 SQL로 필요한 행을 찾는 비용은 **조건식으로 읽을 범위를 좁힐 수 있는지**, 그리고 **찾은 뒤 그룹화나 정렬이 얼마나 더 필요한지**에 달려 있다.

## 1. 인덱스와 `MUL`의 의미

### PRI, UNI, MUL을 읽는 법

`SHOW COLUMNS`의 `Key`는 열에 걸린 키의 성격을 보여 준다. 한 열에 여러 표시가 적용되면 `PRI`, `UNI`, `MUL` 순서로 하나만 표시한다.

| 표시 <!-- row-header --> | 의미 | 해석할 때 볼 조건 |
| --- | --- | --- |
| `PRI` | 기본 키 또는 복합 기본 키의 구성 열 | 기본 키가 없는 테이블에서는 `NULL`을 허용하지 않는 고유 인덱스가 `PRI`로 보일 수도 있다. |
| `UNI` | 고유 인덱스의 선두 열. 보통 단일 열 키의 값이 고유함을 나타낸다. | `NULL`을 허용하면 여러 행의 값이 `NULL`일 수 있다. |
| `MUL` | 같은 값이 여러 행에 나올 수 있는 인덱스의 선두 열 | 일반 인덱스나 외래 키를 지원하는 인덱스에서 흔히 본다. `UNIQUE(category_id, code)`도 두 값의 **조합**이 고유하므로 `category_id`는 `MUL`일 수 있다. |

빈칸도 주의해서 읽는다. 인덱스가 없는 열일 수 있고, 복합 비고유 인덱스의 두 번째 이후 열일 수도 있다. 인덱스 전체의 구성은 `SHOW INDEX`의 `Key_name`, `Seq_in_index`, `Column_name`, `Non_unique`를 함께 본다.

### category_id 조회와 인덱스 유지 비용

아래 스키마에서 같은 분류를 가진 사용자는 여러 명일 수 있다. 조회에 쓰는 `category_idx`는 중복을 허용하고 `email_uq`는 이메일의 고유성을 검사한다.

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category_id INT NOT NULL,
    email VARCHAR(255),
    INDEX category_idx (category_id),
    INDEX name_idx (name),
    UNIQUE INDEX email_uq (email)
) ENGINE=InnoDB;

INSERT INTO users (name, category_id, email) VALUES
    ('Foo', 7, 'foo@example.org'),
    ('foo', 7, NULL),
    ('Kim', 9, NULL);

SHOW COLUMNS FROM users;
SHOW INDEX FROM users;
EXPLAIN SELECT id, name FROM users WHERE category_id = 7;
```

이 스키마에서 `id`는 `PRI`, `email`은 `UNI`, `category_id`는 `MUL`이다. `category_idx` 덕분에 7이 있는 구간으로 접근할 수 있지만, 거의 모든 행이 분류 7이라면 다른 계획이 더 저렴할 수 있다. 삽입·삭제와 인덱스 열 변경 때는 인덱스 엔트리도 유지해야 하고 저장 공간도 든다. 어떤 필터를 얼마나 자주 실행하며 몇 행으로 줄일 수 있는지가 인덱스를 추가할 기준이다.

## 2. 인덱스를 못 타는 대표 사례

### 비교 타입이 컬럼 타입과 어긋나는 경우

우편번호 코드는 외형이 숫자여도 앞자리 0을 구분해야 할 수 있다. 다음 테이블의 `code`는 그 문자열을, `code_serial_num`은 별도로 부여한 정수 번호를 담는다.

```sql
CREATE TABLE zipcode (
    id INT PRIMARY KEY,
    code VARCHAR(16) NOT NULL,
    code_serial_num INT NOT NULL,
    INDEX idx_code (code),
    INDEX idx_serial (code_serial_num)
) ENGINE=InnoDB;

INSERT INTO zipcode (id, code, code_serial_num) VALUES
    (1, '10000001', 10000001),
    (2, '010000001', 10000002);

SELECT id, code FROM zipcode WHERE code = '10000001';
SELECT id, code FROM zipcode WHERE code = 10000001;
SELECT id, code FROM zipcode WHERE code_serial_num = '10000001';
```

첫 쿼리는 정확한 문자열을 가진 ID 1만 찾는다. 둘째 쿼리에서는 두 문자열 모두 숫자 10000001이 되어 ID 1과 2가 함께 일치한다. 서로 다른 문자열이 같은 숫자로 해석될 수 있으므로, `idx_code`에서 문자열 한 값만 찾아서는 이 비교를 끝낼 수 없다. 셋째처럼 정수 열에 숫자로 해석 가능한 문자열 상수를 비교하면 정수 키로 찾을 수 있다. 이 예에서는 `code_serial_num`이 10000001인 ID 1이다. 애플리케이션의 `WHERE code = ?`에는 문자열을, `WHERE code_serial_num = ?`에는 정수를 바인딩하면 의도한 비교 의미도 드러난다.

### EXPLAIN으로 키 조회와 전체 인덱스 스캔 구분하기

```sql
EXPLAIN SELECT id, code FROM zipcode WHERE code = '10000001';
EXPLAIN SELECT id, code FROM zipcode WHERE code = 10000001;
```

다음은 같은 스키마에 데이터가 더 많이 쌓였을 때 가능한 **실행 계획을 읽는 예시**다. `rows`는 옵티마이저의 추정치로, 위 두 행을 넣고 측정한 값과는 다르다. InnoDB의 보조 인덱스에는 기본 키가 함께 있으므로 `idx_code` 안에서 `id`와 `code`를 모두 얻을 수 있다.

| 비교할 값 <!-- row-header --> | type | key | rows(추정) | 엔진이 하려는 일 |
| --- | --- | --- | ---: | --- |
| 문자열 `'10000001'` | `ref` | `idx_code` | 2 | 해당 키 범위를 찾아 같은 값을 가진 엔트리만 읽음 |
| 숫자 `10000001` | `index` | `idx_code` | 10000 | 필요한 열을 포함한 인덱스를 처음부터 훑으며 값을 변환해 검사 |

`key`는 **어느 인덱스를 읽는지**, `type`은 **어떻게 접근하는지** 알려 준다. 위 두 행은 인덱스 이름이 같아도 읽을 범위가 다르다. 다음처럼 조건은 그대로 두고 조회 열만 늘리면 `idx_code`에 없는 `code_serial_num`도 가져와야 한다.

```sql
EXPLAIN SELECT * FROM zipcode WHERE code = '10000001';
EXPLAIN SELECT * FROM zipcode WHERE code = 10000001;
```

데이터 분포·통계·필요한 열에 따라 옵티마이저는 `ALL`(테이블 스캔)을 선택할 수도 있다. 우편번호 예시의 출처에서도 `SELECT *`로 문자열 열을 숫자와 비교한 쿼리에 테이블 스캔이 관찰됐다. MySQL 8.0.18 이상에서 직접 실행해도 되는 읽기 쿼리는 `EXPLAIN ANALYZE`로 연산별 실제 행 수와 시간도 확인할 수 있다.

### 인덱스 컬럼에 함수를 적용하는 경우

```sql
EXPLAIN SELECT id FROM users WHERE name = 'foo';
EXPLAIN SELECT id FROM users WHERE LOWER(name) = 'foo';
```

`name_idx`가 정렬한 것은 원래 `name` 값이다. 둘째 쿼리는 각 값을 소문자로 바꾼 결과를 찾으므로 원본 인덱스에서 바로 해당 값의 범위를 찾기 어렵다. 먼저 열의 문자 비교 규칙(collation)과 요구사항을 맞춰 본다. 열의 동등 비교가 이미 원하는 대소문자 무시 규칙을 제공한다면 첫 조건을 쓸 수 있다. 열이 대소문자를 구분하는데 `Foo`와 `foo`를 모두 찾으려는 경우라면, `LOWER`를 빼면 `Foo`가 결과에서 빠진다.

가공한 값 자체를 반복해서 찾는 경우에는 MySQL 8.0.13 이상에서 일치하는 표현식에 함수 인덱스를 만들 수 있다. 아래 인덱스를 선택한 환경에서는 두 번째 `EXPLAIN`을 다시 실행해 선택된 키와 추정 행 수를 비교한다.

```sql
CREATE INDEX name_lower_idx ON users ((LOWER(name)));
```

## 3. `GROUP BY`와 filesort

### 그룹화만 필요한 경우와 결과 순서가 필요한 경우

이름별 사용자 수를 계산하는 일과 이를 이름순으로 반환하는 일은 별도 요구사항이다. 아래처럼 그룹 키와 집계값만 선택하면 `ONLY_FULL_GROUP_BY`에서도 어느 값을 돌려주는지가 명확하다.

```sql
SELECT name, COUNT(*) AS users_per_name
FROM users
GROUP BY name;

SELECT name, COUNT(*) AS users_per_name
FROM users
GROUP BY name
ORDER BY name;
```

순서가 필요할 때는 `ORDER BY`를 명시한다. `EXPLAIN`의 `Extra`에서 `Using temporary`는 중간 결과를 담을 임시 테이블을, `Using filesort`는 별도 정렬 단계를 뜻한다. 두 표시가 함께 나올 수도 있다. `filesort`는 정렬할 값이 메모리에 들어가면 디스크 파일 없이도 수행될 수 있다.

### 예전 ORDER BY NULL의 효과와 MySQL 8.0

MySQL 5.7 이하에서는 일부 조건에서 `GROUP BY`가 그룹 키를 암묵적으로 정렬했다. **2010년에 공개된 사례**에서 `name` 인덱스가 없는 `user` 테이블의 `SELECT * FROM user GROUP BY name` 계획에는 `Using temporary; Using filesort`가 나왔다. `ORDER BY NULL`을 덧붙인 뒤에는 `Using temporary`만 남았다. 글에 정확한 서버 버전은 적혀 있지 않다.

아래 두 문장은 이 차이를 비교하기 위한 집계 예제다. 원 사례의 `SELECT *`로 비집계 열까지 선택하면 그룹 키에 종속되지 않은 열 때문에 `ONLY_FULL_GROUP_BY`에서 거부될 수 있다.

```sql
EXPLAIN SELECT name, COUNT(*) FROM users GROUP BY name;
EXPLAIN SELECT name, COUNT(*) FROM users GROUP BY name ORDER BY NULL;
```

MySQL 8.0 계열에서는 암묵적 결과 정렬을 끄려고 `ORDER BY NULL`을 붙일 필요가 없다. 그룹을 만드는 데 임시 테이블이나 별도 정렬을 쓰는지는 여전히 실제 계획에서 확인한다. 순서가 요구사항이라면 그 절을 유지한 상태에서 인덱스 순서를 이용할 수 있는지 본다.

## 4. 부분 문자열 검색과 trigram 색인

### 접두 검색과 부분 검색은 다르다

`name LIKE 'blue%'`는 시작 문자열이 정해져 B-tree의 정렬 순서로 범위를 좁힐 수 있다. `name LIKE '%blue%'`는 어디서 일치할지 몰라 이 패턴만으로 시작 범위를 정하기 어렵다. 도메인 이름에서도 같은 차이를 볼 수 있다.

```sql
CREATE TABLE domains (
    id INT PRIMARY KEY,
    fqdn VARCHAR(253) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    INDEX fqdn_idx (fqdn)
) ENGINE=InnoDB;

INSERT INTO domains (id, fqdn) VALUES
    (1, 'rs.drown.example'),
    (2, 'dro.row.own.example');

EXPLAIN SELECT fqdn FROM domains WHERE fqdn LIKE 'rs.drown%';
EXPLAIN SELECT fqdn FROM domains WHERE fqdn LIKE '%drown%';
```

Dan Drown의 2021년 사례에서는 두 계획 모두 같은 도메인 인덱스 이름이 나왔다. 접두 조건은 `type=range`에 추정 1행, 중간 조건은 `type=index`에 추정 2,000,866행이었다. 이는 해당 데이터에서의 계획이다. 위의 작은 테이블에서는 옵티마이저의 선택이 달라질 수 있다.

### trigram으로 후보를 찾고 원문으로 검증하기

중간 문자열 검색이 빈번하면 원본을 세 글자씩 한 칸 옮겨 자른 **trigram**을 별도 테이블에 색인할 수 있다. `drown`에서 나오는 검색 조각은 `dro`, `row`, `own`이다. 아래 예제는 앞의 두 도메인에서 이 검색어와 관련된 여섯 색인 행만 채운다.

```sql
CREATE TABLE domain_trigram (
    gram CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    domain_id INT NOT NULL,
    PRIMARY KEY (gram, domain_id)
) ENGINE=InnoDB;

INSERT INTO domain_trigram (gram, domain_id) VALUES
    ('dro', 1), ('row', 1), ('own', 1),
    ('dro', 2), ('row', 2), ('own', 2);

SELECT d.id, d.fqdn
FROM domains AS d
JOIN (
    SELECT domain_id
    FROM domain_trigram
    WHERE gram IN ('dro', 'row', 'own')
    GROUP BY domain_id
    HAVING COUNT(*) = 3
) AS candidate ON candidate.domain_id = d.id
WHERE d.fqdn LIKE '%drown%';
```

1. 안쪽 쿼리는 세 조각을 **모두** 가진 후보 ID 1과 2를 고른다. 기본 키가 `(gram, domain_id)`라서 같은 조각이 같은 ID에서 두 번 세어지지 않는다. 다른 검색어로 바꿀 때는 중복을 뺀 서로 다른 조각의 개수에 `HAVING` 조건을 맞춘다.
2. 후보 ID를 원본 도메인에 조인한다. `dro.row.own.example`에도 세 조각이 모두 있지만 점으로 떨어져 있다. 조각의 존재만으로는 원래 순서와 연속성을 확정할 수 없다.
3. 마지막 `LIKE '%drown%'`이 원문을 검사하므로 ID 1의 `rs.drown.example`만 남는다. 후보가 충분히 적을 때 검사해야 할 원본 행이 줄어든다.

사용자가 입력한 `%`와 `_` 자체를 찾는 검색이라면 마지막 검사에서도 두 문자를 문자 그대로 비교해야 한다. 예를 들어 `LIKE ? ESCAPE '!'`에는 입력의 `!`, `%`, `_`를 각각 `!!`, `!%`, `!_`로 바꾼 뒤 양끝에 `%`를 붙인 패턴을 바인딩한다. 검색어 `a_b`라면 `%a!_b%`가 `a_b`를 찾고 `axb`는 제외한다.

임의 검색어를 받는 서비스는 각 문자열의 **모든** 서로 다른 3글자 조각을 같은 문자 비교 규칙으로 색인하고, 원본을 수정·삭제할 때도 반영한다. 색인이 누락되면 마지막 검증 단계로 보내야 할 후보 자체를 놓친다. 세 글자보다 짧은 검색어에는 trigram이 없으므로 짧은 입력을 허용한다면 직접 검사 등 별도 경로가 필요하다.

### 검색 방식은 어떤 질문에 맞는가?

| 찾는 대상 <!-- row-header --> | 먼저 검토할 방식 | 확인할 비용이나 경계 |
| --- | --- | --- |
| 이름이나 코드의 접두사 | 기본 B-tree 인덱스와 `LIKE 'prefix%'` | 선행 와일드카드가 생기면 같은 범위 조회를 기대하기 어렵다. |
| 단어를 기준으로 찾는 자연어 문서 | 전문 검색(FULLTEXT) 또는 검색 엔진 | 토큰 단위 검색이 원하는 언어와 단어 경계에 맞는지 확인한다. |
| 도메인·식별자·코드 조각의 임의 부분 문자열 | 자주 쓰이는 기능이면 n-gram/trigram 보조 색인 | 후보 수와 원문 검사량을 측정하고, 색인 행 추가와 갱신·저장 비용을 함께 본다. |

## 5. 실행 계획으로 병목을 좁히는 순서

1. 대표 입력과 기대 결과를 정하고 `EXPLAIN`에서 `type`, `key`, 추정 `rows`, `Extra`를 함께 본다. 키를 찾아 소수 엔트리를 읽는지, 전체 인덱스나 테이블을 스캔하는지 구분한다.
2. 조건에 쓰인 열의 타입과 실제 바인딩 타입을 대조한다. 우편번호처럼 앞자리 0이 의미 있는 값은 **결과 집합**도 함께 비교한다.
3. 열에 함수나 변환을 적용했는지 본다. 원래 값으로 동등한 의미를 표현할 수 있는지, 가공값에 별도 인덱스가 필요한지 확인한다.
4. 집계 결과에 정렬이 필요한지 결정한다. 필요한 `ORDER BY`는 유지하고, 임시 테이블과 정렬 비용은 각 계획에서 따로 읽는다.
5. 접두·단어·임의 부분 검색 중 실제 요구사항에 맞는 방식을 정한다. trigram이면 후보 수와 원문 검증 후 결과 수를 구분한다.
6. 한 조건을 바꾼 뒤 같은 데이터와 입력으로 결과와 계획을 다시 비교한다. 실행해도 되는 쿼리라면 `EXPLAIN ANALYZE`로 추정과 실제 행 수·시간을 대조하고, 읽기에서 줄인 비용이 쓰기와 저장 공간에 추가되는 비용을 정당화하는지 본다.

## References

- [MySQL · SHOW COLUMNS의 PRI, UNI, MUL 판정](https://dev.mysql.com/doc/refman/8.0/en/show-columns.html)
- [MySQL · EXPLAIN 출력과 접근 방식](https://dev.mysql.com/doc/refman/8.0/en/explain-output.html) · [EXPLAIN ANALYZE의 실행 통계](https://dev.mysql.com/doc/refman/8.0/en/explain.html)
- [MySQL · 비교식의 타입 변환](https://dev.mysql.com/doc/refman/8.0/en/type-conversion.html) · [우편번호의 문자열·정수 비교 사례](https://idea-sketch.tistory.com/51)
- [MySQL · 표현식에 대한 함수 인덱스](https://dev.mysql.com/doc/refman/8.4/en/create-index.html)
- [MySQL · GROUP BY와 비집계 열](https://dev.mysql.com/doc/refman/8.0/en/group-by-handling.html) · [ORDER BY 최적화와 filesort](https://dev.mysql.com/doc/refman/8.0/en/order-by-optimization.html)
- [2010년 GROUP BY의 filesort 관찰 사례](https://intomysql.blogspot.com/2010/12/group-by-filesort.html) · [MySQL 8.0.1의 암묵적 그룹 정렬 변경](https://dev.mysql.com/doc/relnotes/mysql/8.0/en/news-8-0-1.html)
- [MySQL · 접두 조건과 인덱스 범위](https://dev.mysql.com/doc/refman/8.4/en/range-optimization.html) · [Dan Drown · 도메인 부분 문자열 색인](https://blog.dan.drown.org/database-substring-indexes/)
