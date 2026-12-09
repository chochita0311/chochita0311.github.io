---
id: 93
slug: elasticsearch-text-and-keyword-search
title: "Elasticsearch Text and Keyword Search"
summary: "본문은 분석한 토큰으로 검색하고, 상태·식별자는 keyword 필터로 정확히 일치시킴"
tags:
  - elasticsearch
  - search
  - inverted-index
  - shards
created: 2026-12-07
updated: 2026-12-07
---

# Elasticsearch Text and Keyword Search

상품 제목에서 ‘coffee grinder’를 검색하면 ‘coffee cup’도 결과에 나타날 수 있다. 반대로 제목이 정확히 ‘coffee grinder’여도 비공개 상품은 빠져야 한다. 제목을 분석해 얻은 단어와 공개 상태의 정확한 값을 서로 다른 필드에 저장하고, 세 상품의 검색 결과로 두 조건의 역할을 확인해 보자.

## 제목 검색과 상태 필터를 결합하기

### 검색할 세 상품을 같은 매핑으로 색인하기

Elasticsearch에 연결한 Kibana의 Dev Tools Console에서 아직 사용하지 않은 예제 인덱스 이름으로 아래 요청을 차례로 실행한다. 보안이 켜진 환경에서는 이 인덱스를 만들고 문서를 색인할 권한과 검색용 `read` 권한이 필요하다. 아래 bulk 요청의 `refresh` 옵션에는 이 인덱스의 `maintenance` 또는 `manage` 권한도 필요하다. `title`에는 기본 `standard` 분석기를 쓰고 `status`에는 정규화를 추가하지 않는다.

```http
PUT /note-search-products
{
  "mappings": {
    "properties": {
      "title":  { "type": "text" },
      "status": { "type": "keyword" }
    }
  }
}
```

```http
POST /note-search-products/_bulk?refresh=wait_for
{"index":{"_id":"1"}}
{"title":"coffee grinder","status":"published"}
{"index":{"_id":"2"}}
{"title":"coffee cup","status":"published"}
{"index":{"_id":"3"}}
{"title":"coffee grinder","status":"draft"}
```

`_bulk`에서는 동작과 문서를 한 줄씩 짝지어 보낸다. 응답의 `errors`가 `false`인지 확인한다. 여기서는 기본 자동 refresh를 사용하므로 응답을 받은 뒤 같은 세 문서에 곧바로 검색을 실행할 수 있다.

### 공개된 상품에서 제목 검색하기

```http
GET /note-search-products/_search
{
  "query": {
    "bool": {
      "must": [{ "match": { "title": "coffee grinder" } }],
      "filter": [{ "term": { "status": "published" } }]
    }
  }
}
```

## 분석과 점수

`text` 필드의 analyzer는 입력을 토큰으로 나누고 설정에 따라 소문자화나 형태소 분석을 적용한다. 역색인은 각 토큰을 포함한 문서를 찾는 데 쓰인다. `match`는 검색어도 분석한다. 위 예제는 기본적으로 분석된 단어 중 하나 이상에 일치할 수 있다. 둘 다 필요하면 `operator: "and"`를 지정한다.

응답의 `hits.hits`에서 `_id`를 확인한다. 기본 검색에서 예상하는 ID 집합은 `1`, `2`다. 같은 요청에서 `"match": { "title": "coffee grinder" }`를 `"match": { "title": { "query": "coffee grinder", "operator": "and" } }`로 교체하면 `1`만 남는다. 표는 포함 여부를 비교한다.

| 제목 / 상태 <!-- row-header --> | 기본 `or` | `and` |
| --- | --- | --- |
| `coffee grinder` / `published` | 포함 | 포함 |
| `coffee cup` / `published` | 포함 | 제외. `grinder` 토큰이 없음 |
| `coffee grinder` / `draft` | 제외. 상태 불일치 | 제외. 상태 불일치 |

### 상태의 정확한 일치와 검색 점수

`term`은 입력을 전문 검색처럼 토큰화하지 않는다. 상태처럼 정확한 값이 필요한 필드에는 `keyword` 매핑이 맞다. `normalizer`를 설정했다면 색인값과 검색값에 그 정규화가 적용되므로 `Published`와 `published`의 구분도 매핑에 달려 있다. `filter`는 포함 여부만 결정하고 검색 점수에는 기여하지 않는다. `text`의 기본 유사도인 BM25는 용어 빈도와 문서 길이 등을 점수에 반영한다.

## 쓰기 직후 검색과 노드 장애

색인 요청이 성공한 문서도 refresh 전에는 일반 검색에 바로 보이지 않을 수 있다. 저장 직후 검색 결과가 반드시 보여야 하는 요청에는 `refresh=wait_for`로 검색 가능해질 때까지 기다릴 수 있다. 자동 refresh를 끈 인덱스(`index.refresh_interval=-1`)에서는 다른 작업이 refresh를 일으킬 때까지 응답이 무기한 대기할 수 있다. 이 설정에서 바로 검색해야 한다면 refresh를 누가 수행할지도 함께 정한다. 쓰기마다 강제로 refresh하면 작은 세그먼트가 늘어 색인·병합 비용이 커진다.

### 샤드 복제와 장애 조치

인덱스는 하나 이상의 primary shard로 나뉜다. replica shard는 다른 노드에 둔 복사본이다. 장애 시 정상인 동기화된 복제본이 있어야 primary로 승격할 수 있다. 노드를 추가했을 때의 효과는 샤드 배치, 검색당 접근하는 샤드 수, 데이터 쏠림에 따라 달라진다.

## References

- [Elastic · 명시적 매핑으로 인덱스 생성](https://www.elastic.co/docs/manage-data/data-store/mapping/explicit-mapping)
- [Elastic · bulk 요청 형식과 개별 쓰기 결과](https://www.elastic.co/docs/api/elasticsearch/operation/operation-bulk)
- [Elastic · match 쿼리](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query)
- [Elastic · keyword normalizer](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/normalizer)
- [Elastic · term 쿼리](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-term-query)
- [Elastic · 검색에 보이는 시점](https://www.elastic.co/docs/manage-data/data-store/near-real-time-search)
- [Elastic · refresh 요청 옵션](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/refresh-parameter)
- [Elastic · 클러스터, 노드, 샤드](https://www.elastic.co/docs/deploy-manage/distributed-architecture/clusters-nodes-shards)
