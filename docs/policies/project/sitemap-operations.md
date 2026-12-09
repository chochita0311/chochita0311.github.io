# GitHub Pages 사이트맵 운영 정책

이 문서는 `chochita0311.github.io`의 사이트맵 배포·제출·오류 진단 기준을 정한다. 배포와 Search Console에서 확인한 결과는 확인일, 대상 URL, 배포본과 함께 날짜가 붙은 검증 절에 기록한다.

## 배포와 제출

루트의 `sitemap.xml` 한 파일로 운영한다. Google의 사이트맵 한도는 파일당 URL 50,000개, 비압축 50MB다. 수록할 URL과 수정일(`lastmod`)의 기준은 노트 유지보수 절차에 있다. [Google 사이트맵 제작 지침](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=ko) · [프로젝트의 수록 기준](../archive/note/note-maintenance-workflow.md#generated-outputs)

1. 노트나 공개 주소가 바뀌면 정적 페이지, 탐색·검색 인덱스, 사이트맵을 함께 재생성한다. 사이트맵 생성기만 바꾸면 `npm run generate:sitemap`으로 XML을 다시 만든다. 생성기나 `robots.txt`만 수정한 경우에도 배포 전에 `sitemap.xml`이 유효한 XML인지, 주소가 모두 사이트의 절대 URL인지, `robots.txt`의 `Sitemap` 줄이 공개 사이트맵을 가리키는지 확인한다. `node scripts/check-note-urls.mjs`로 수록 주소와 페이지를 대조한다. [노트 재생성 절차](../archive/note/note-maintenance-workflow.md#core-workflow)
2. 배포 후 공개 `/sitemap.xml`이 올바른 XML로 읽히고 최종 절대 URL을 담고 있는지 확인한다. 대표 글은 수록된 주소에서 바로 HTTP 200으로 열려야 하며, HTML에 선언한 대표 주소도 일치해야 한다. 공개 `/robots.txt`가 크롤링을 허용하고 같은 사이트맵을 가리키는지 확인한다. 탐색 구조를 바꿨다면 자바스크립트를 끄고 홈에서 Notes와 카테고리를 거쳐 글 본문까지 연다. [공개 사이트맵](https://chochita0311.github.io/sitemap.xml) · [공개 robots.txt](https://chochita0311.github.io/robots.txt)
3. 소유권을 확인한 URL 접두어 속성 `https://chochita0311.github.io/`에서 **Sitemaps → 새 사이트맵 추가**를 연다. 사이트 주소가 이미 표시되므로 입력란에는 `sitemap.xml`을 넣는다. 최초 공개, 대규모 URL 변경, 가져오기 오류 수정 뒤에 제출한다. 일반적인 글 추가 시에는 같은 주소의 파일을 갱신한다. Google은 성공적으로 읽은 사이트맵을 주기적으로 다시 가져온다. [Google 사이트맵 보고서 안내](https://support.google.com/webmasters/answer/7451001?hl=ko)

   Google 로그인에 ‘브라우저 또는 앱이 안전하지 않을 수 있습니다’가 표시되면, 평소 사용하는 지원 브라우저에서 소유자 계정으로 Search Console을 연다. [Google 계정의 지원 브라우저 안내](https://support.google.com/accounts/answer/7675428?hl=ko)

## 처리 결과와 오류 진단

| 확인할 사항 | 판단 근거 |
| --- | --- |
| Google이 사이트맵을 읽었는가 | 사이트맵 보고서에서 제출일, 표시된 마지막 읽은 날짜, 상태, 발견된 페이지 수를 기록한다. ‘사이트맵이 제출됨’은 접수 확인이고, ‘성공’은 Google이 파일을 가져와 읽었다는 뜻이다. 발견 수는 그 배포본에 수록한 URL 수와 대조한다. |
| Google이 지금 해당 URL을 가져올 수 있는가 | 정확한 URL로 **URL 검사 → 실제 URL 테스트**를 실행해 크롤링 허용 여부와 페이지 가져오기 결과를 확인한다. |
| 특정 글이 실제로 색인됐는가 | 글의 대표 URL을 **URL 검사 → Google 색인**에서 열어 등록 여부와 Google이 선택한 표준 URL을 확인한다. Google은 사이트 내부 링크를 통해서도 글을 발견할 수 있다. [URL 검사 안내](https://support.google.com/webmasters/answer/9012289?hl=ko) · [Google의 내부 링크 지침](https://developers.google.com/search/docs/crawling-indexing/links-crawlable?hl=ko) |

‘가져올 수 없음’이면 사이트맵 상세 화면에서 오류 사유를 열고, 제출한 사이트맵 URL에 실제 URL 테스트를 실행한다. 결과를 공개 HTTP 응답, `robots.txt`, **설정 → 크롤링 통계 → 호스트 상태**, **직접 조치** 보고서와 대조한다. Google은 실패한 사이트맵 가져오기를 며칠간 재시도한다. 구체적인 오류를 고쳤으면 같은 주소를 다시 제출하고 원래 사이트맵 보고서에서 결과를 확인한다. 실시간 검사만 성공하고 상세 사유가 없으면 두 결과와 시각을 함께 기록한다. 재확인 후에도 같은 상태라면 이 자료로 Search Console 도움말 커뮤니티에 문의할 수 있다. [Google의 사이트맵 오류 안내](https://support.google.com/webmasters/answer/7451001?hl=ko)

중요한 신규·변경 페이지가 소수라면 각 페이지에서 **URL 검사 → 색인 생성 요청**을 사용할 수 있다. 같은 URL에 요청을 반복해도 크롤링이 빨라지지는 않는다. [Google 재크롤링 안내](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl?hl=ko)

## 2026-12-09 검증 기록

12월 9일(한국 시간), 새 노트 주소를 배포한 뒤 Google Search Console에 `sitemap.xml`을 다시 제출했다. Google은 제출을 접수했고 실시간 검사로 파일을 가져오는 데 성공했다. 같은 날 사이트맵 보고서는 **가져올 수 없음**, **발견된 페이지 0개**를 표시했다. 당시 보고서에는 원인을 특정할 정보가 없었다.

### 제출한 주소

저장소에 사이트맵을 처음 추가한 날은 2026년 4월 18일이다. 리뉴얼 전 사이트맵의 `/archive/note?id=95`는 슬래시가 붙은 `/archive/note/?id=95`로 301 이동했다. 처음 받은 HTML의 제목·설명·대표 주소는 목록용이었다. 자바스크립트가 글을 연 뒤에도 공유용 제목과 설명은 목록용으로 남았다. [최초 사이트맵 커밋](https://github.com/chochita0311/chochita0311.github.io/commit/89c2945a235d75e342f479e6a46b5a36d8edb7a3) · [이전 Notes HTML](https://github.com/chochita0311/chochita0311.github.io/blob/1728160d/archive/note/index.html)

12월 9일 배포부터는 분류와 글 이름이 드러나는 `/archive/note/<category>/<collection>/<slug>/`에 제목·요약·본문·대표 주소가 담긴 HTML을 제공한다. 글을 직접 열거나 공유해도 같은 글을 식별할 수 있다. 사이트맵 경로는 계속 `/sitemap.xml`이고, 12월 제출본에는 새 글 주소를 실었다. [12월 9일 배포 커밋](https://github.com/chochita0311/chochita0311.github.io/commit/0bd4c8af84cbfdd0dbfa2b902b944b05a8a8752b) · [Google의 URL 구조 지침](https://developers.google.com/search/docs/crawling-indexing/url-structure?hl=ko)

제출본에는 노트 98개, 카테고리 2개, 컬렉션 7개, 주요 진입 페이지 4개가 있어 총 **111개**다. Design은 항목을 한 화면 안의 프래그먼트로 여는 구조여서 `/archive/design/`만 수록했다. 수정일(`lastmod`)은 개별 노트 98개에 들어 있다. 공개 사이트맵은 HTTP 200과 `application/xml`로 응답했고, 111개 URL 모두 리디렉션 없이 해당 배포본의 HTML을 HTTP 200으로 반환했다. 노트 98개와 분류 페이지 9개는 처음 받은 HTML에 각자의 대표 주소를 선언했다. Notes 입구는 분류 쿼리와 HTML을 공유하며 초기 HTML에서 대표 주소를 생략한다. `robots.txt`도 HTTP 200이었고, 전체 크롤링을 허용하며 같은 사이트맵을 가리켰다. [공개 사이트맵](https://chochita0311.github.io/sitemap.xml) · [공개 robots.txt](https://chochita0311.github.io/robots.txt)

### Search Console에서 확인한 결과

자동화 브라우저의 Google 로그인 화면에는 ‘브라우저 또는 앱이 안전하지 않을 수 있습니다’가 표시됐다.

| 확인 위치 | 당시 관찰한 결과 |
| --- | --- |
| 사이트맵 보고서 | 기존 제출일은 10월 3일이었다. 12월 9일 같은 주소를 다시 제출해 ‘사이트맵이 제출됨’을 확인했고 제출일도 갱신됐다. 목록은 ‘가져올 수 없음’이었고 마지막 읽은 날짜 칸은 비어 있었다. 상세 화면에는 마지막 읽은 날짜 12월 9일, ‘사이트맵을 읽을 수 없음’, 발견된 페이지 0개가 표시됐다. 구체적인 오류 사유는 제공되지 않았다. |
| 사이트맵 URL의 실시간 검사 | 12월 9일 11:43에 Google 스마트폰 검사 도구가 크롤링 허용 여부를 ‘예’, 페이지 가져오기를 ‘성공’으로 표시했다. |
| 사이트 전체와 홈의 색인 | 12월 4일 기준 ‘알려진 모든 페이지’의 색인 수는 1개였다. 12월 9일 홈 URL 검사에서 ‘URL이 Google에 등록되어 있음’을 확인했다. 기록된 마지막 크롤링은 10월 3일 18:08이었고 Google이 선택한 표준 URL은 홈 자체였다. |
| Notes 입구와 Elasticsearch 글 | 두 URL 모두 Google 색인 검사에서 ‘Google에는 아직 알려지지 않은 URL’로 표시됐다. 같은 날 실시간 검사에서는 둘 다 색인을 생성할 수 있는 상태였다. Elasticsearch 글은 12:03에 가져오기에 성공했고 글 자체를 대표 주소로 선언했다. 12:06에 검사한 Notes 입구의 렌더링 HTML에는 카테고리 링크와 실제 글 링크가 있었다. [검사한 글](https://chochita0311.github.io/archive/note/technology/data-engineering/elasticsearch-text-and-keyword-search/) |
| 호스트와 직접 조치 | 12월 7일 갱신된 크롤링 통계에서 최근 90일간 호스트 문제는 없었다. 기록된 요청 110건의 응답은 모두 HTTP 200이었고 목적은 모두 새로고침이었다. 직접 조치 보고서에도 감지된 문제가 없었다. |

여기서 0개는 **그 사이트맵에서 Google이 읽어 낸 URL 수**다. 같은 시점에 홈은 이미 색인돼 있었다. 실시간 가져오기 성공은 검사 시점의 접근 가능성을 보여 주며, 특정 글이 실제 검색 색인에 들어갔는지는 그 글의 URL 검사에서 확인한다. [사이트맵 보고서](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fchochita0311.github.io%2F) · [페이지 색인 생성 보고서](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Fchochita0311.github.io%2F)

### 내부 링크 배포 전후 비교

13:26에 확인한 기존 공개본에서는 홈의 초기 HTML 링크를 따라 홈, Archive, Notes, Design 네 곳에 도달했다. Notes 입구의 카테고리와 글 링크는 자바스크립트가 실행된 뒤 생겼다. Notes 첫 HTML에 `English`와 `Technology` 링크를 생성한 뒤 로컬에서는 같은 방법으로 노트 98개를 포함한 111개 URL에 도달했다. 모바일 홈 본문의 **Notes** 링크도 이 입구로 연결했다. [정적 카테고리 링크 변경](https://github.com/chochita0311/chochita0311.github.io/commit/5ed6ac0f86b218c42b579ed232519ebb800a2dcc) · [홈의 Notes 링크 변경](https://github.com/chochita0311/chochita0311.github.io/commit/cedadabcc00bd9c2ecd06bf97bb792188e765a8f)

13:38에 공개 배포본에서 홈의 초기 HTML 링크를 다시 따라가 **111개 URL 전체**에 도달했다. 각 URL이 리디렉션 없이 HTTP 200을 반환했고, HTML은 모두 배포 커밋의 파일과 바이트 단위로 일치했다. 공개 `robots.txt`는 같은 XML 사이트맵을 가리켰고, 사이트맵에는 노트 98개의 수정일만 들어 있었다. 잘못 입력한 `/archive/not/technology`는 HTTP 404를 반환했다.

자바스크립트를 끈 모바일·데스크톱 Chrome에서 홈 본문의 **Notes → Technology → Elasticsearch 글**을 직접 눌러 본문을 읽었다. [GitHub Pages 배포 결과](https://github.com/chochita0311/chochita0311.github.io/actions/runs/48229756015) · [공개 Notes 입구](https://chochita0311.github.io/archive/note/)

이 결과는 사이트 내부 링크로 글을 발견할 수 있음을 확인한 것이다. Google이 다시 방문했는지, 사이트맵을 처리했는지, 개별 글을 색인했는지는 다음 Search Console 점검에서 확인한다. [로드맵의 재확인 항목](../../plans/project/roadmap.md#near-term-priorities)

## 2026년 12월 9일 About 배포 검증

20:28 KST에 `86e9db59` 배포본을 확인했다. 공개 Home, About, 대표 Spring 글, About 스타일시트, FLO 아이콘, 사이트맵과 `robots.txt`가 리디렉션 없이 HTTP 200으로 응답했다. 각 응답의 내용은 배포 커밋의 파일과 바이트 단위로 일치했다. GitHub Pages 배포는 성공했고, 관리형 작업에서 `actions/upload-artifact@v4`에 대한 Node.js 20 지원 종료 안내가 표시됐다. [배포 결과](https://github.com/chochita0311/chochita0311.github.io/actions/runs/48291210728) · [공개 About](https://chochita0311.github.io/about/) · [대표 Spring 글](https://chochita0311.github.io/archive/note/technology/spring/spring-jdbc-template-batch-writes/)

공개 사이트맵에는 URL 112개와 개별 글의 `lastmod` 98개가 있다. 추가된 `/about/` 항목에는 수정일이 없다. `robots.txt`는 같은 사이트맵을 가리킨다. Search Console의 사이트맵 재처리와 About 색인 여부는 별도 점검 항목으로 남아 있다. [공개 사이트맵](https://chochita0311.github.io/sitemap.xml) · [공개 robots.txt](https://chochita0311.github.io/robots.txt)
