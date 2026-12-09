---
id: 33
slug: streaming-large-excel-files-with-apache-poi
title: "Streaming Large Excel Files with Apache POI"
summary: "새 행을 순차 추가하고 행 창 안에서 고칠 때는 SXSSF, 메모리에 들어가는 파일의 기존 셀 편집은 XSSF, 대용량 순차 읽기는 SAX를 사용함"
tags:
  - java
  - apache-poi
  - excel
  - xlsx
  - csv
created: 2026-04-05
updated: 2026-12-07
---

# Streaming Large Excel Files with Apache POI

1만 행을 위에서 아래로 채워 내보내는 작업과, 작성이 끝난 뒤 앞쪽 행의 셀을 다시 편집하는 작업은 같은 XLSX라도 메모리에 남겨야 할 정보가 다르다. 최근 행만 메모리에 두고 쓰는 작업에는 SXSSF가 맞고, 그 창 안의 행은 수정할 수 있다. 이미 내보냈을 행까지 다시 편집해야 하고 파일이 메모리에 들어간다면 XSSF를 쓴다. 큰 파일에서 값을 차례로 읽기만 한다면 SAX 방식으로 행을 처리할 수 있다.

## 1. 언제 XSSF, SXSSF, SAX를 고를까

| 작업 조건 <!-- row-header --> | 선택 | 치르는 비용 |
| --- | --- | --- |
| 파일이 메모리에 들어가며 앞뒤 행을 오가거나 셀과 서식을 수정해야 함 | `XSSFWorkbook` | 접근할 워크북을 메모리에 유지함 |
| 큰 XLSX를 위에서 아래로 생성함 | `SXSSFWorkbook` | 오래된 행은 임시 파일로 나가 다시 편집할 수 없음 |
| 큰 XLSX를 가져와 행마다 검증·적재하거나 배치로 변환함 | `XSSFReader`와 SAX 이벤트 처리 | 지나간 행이 다시 필요하면 따로 보관해야 함 |
| SAX 이벤트 대신 행 반복자로 순차 처리하고 싶음 | `excel-streaming-reader` 같은 래퍼 | 사용할 POI 버전과 필요한 기능의 호환성을 확인해야 함 |
| 서식·수식·여러 시트 없이 표 값만 전달함 | CSV | 필드 구분·따옴표·줄바꿈을 받는 쪽과 맞춰야 함 |

## 2. 쓰기에서 가장 먼저 봐야 할 것

`SXSSFWorkbook`은 시트마다 최근 행 일부만 힙에 남기는 슬라이딩 윈도(sliding window)를 사용한다. 다음은 `close()`가 임시 파일도 정리하는 버전에서 위에서 아래로 두 열을 쓰는 예다.

```java
try (SXSSFWorkbook workbook = new SXSSFWorkbook(100);
     OutputStream out = Files.newOutputStream(Path.of("report.xlsx"))) {
    Sheet sheet = workbook.createSheet("report");
    for (int i = 0; i < 10_000; i++) {
        Row row = sheet.createRow(i);
        row.createCell(0).setCellValue("row-" + i);
        row.createCell(1).setCellValue(i);
    }
    workbook.write(out);
}
```

### 101번째 행을 만들면 첫 번째 행은 어디에 있을까?

창 크기 100은 **시트마다 메모리에 남길 행 수**다. 이 순서로 인덱스 100을 만들면 0번 행은 시트의 임시 파일로 나간다. 이후 `sheet.getRow(0)`은 `null`이지만 최종 XLSX를 다시 열면 첫 행에는 `row-0`과 숫자 `0`이 들어 있다. 앞 행의 셀에 합계를 넣어야 하면 합계를 먼저 계산해 그 행이 창 안에 있을 때 쓴다. 워크북을 메모리에 유지할 수 있고 창 밖의 행까지 반복해 수정해야 하면 XSSF가 맞다.

### 서식 파일에 있던 행과 새로 만든 행

템플릿의 0번 행에 제목이 있다고 하자. `XSSFWorkbook`으로 제목을 먼저 고친 뒤 `SXSSFWorkbook`으로 감싸면 기존 서식을 재사용하면서 데이터를 아래에 추가할 수 있다. **원래 템플릿에 있던 행**은 SXSSF의 행 창에 들어오지 않는다. POI 5.5.1에서 `getRow(0)`은 `null`을 반환하고, 같은 자리에 `createRow(0)`을 호출하면 `IllegalArgumentException`이 발생한다.

마지막 템플릿 행이 0번이면 1번부터 추가한다. 새 행은 창 안에서 다시 고칠 수 있다. 파일을 저장해 XSSF로 열면 미리 바꾼 제목과 마지막으로 수정한 새 행이 함께 보인다. POI의 템플릿 API 문서도 기존 행을 덮어쓰는 방식은 지원하지 않으며, 허용되는 구현에서도 손상된 파일이 생길 수 있다고 경고한다.

### 행 창 밖의 메모리와 임시 디스크

창을 줄이면 행은 더 일찍 디스크로 나간다. 임시 XML은 최종 압축 XLSX보다 클 수 있고, 셀 스타일과 병합 영역은 행 창 밖에서도 힙을 차지한다. 공유 문자열 표를 켜면 서로 다른 문자열도 메모리에 남는다. 같은 출력에서 행 창을 줄였는데 힙이 계속 커지면 생성한 스타일 수와 고유 문자열 수를, 힙은 안정적인데 쓰기가 실패하면 임시 디스크의 여유 공간도 확인한다.

### POI 버전에 따라 달라지는 임시 파일 정리

POI 5.3.0부터 `SXSSFWorkbook.close()`가 임시 파일 정리까지 시도한다. POI 6.0에서도 첫 예제처럼 `try-with-resources`를 쓸 수 있다. POI 5.0처럼 `close()`와 `dispose()`가 분리된 버전에서는 둘 다 호출한다. Java 9 이상의 다음 예는 출력 스트림을 열지 못했거나 쓰기가 실패해도 워크북 닫기와 임시 파일 삭제를 시도한다.

```java
SXSSFWorkbook workbook = new SXSSFWorkbook(100);
try (workbook; OutputStream out = Files.newOutputStream(Paths.get("report.xlsx"))) {
    workbook.createSheet("report").createRow(0).createCell(0).setCellValue("ok");
    workbook.write(out);
} finally {
    workbook.dispose();
}
```

## 3. 읽기에서는 왜 SAX를 검토하는가

`XSSFReader`로 시트 XML의 입력 스트림을 열면 SAX 처리기가 차례로 셀·행 이벤트를 받는다. 필요한 열을 행 버퍼에 모으고, 행의 끝에서 검증한 값을 저장 작업에 넘긴 뒤 버퍼를 비운다. 업로드 전체를 하나의 객체 그래프로 구성할 필요가 없다. 반대로 소비자가 받은 행을 모두 리스트에 쌓아 처리하면 파서의 메모리를 줄여도 전체 입력은 여전히 힙에 남는다.

`excel-streaming-reader` 같은 래퍼의 행 반복자는 SAX 콜백을 직접 연결하는 비용을 줄여 준다. 이전 행을 다시 읽거나 워크북 전체의 기능을 사용할 일이 있으면, 반복자가 보여 주는 API와 실제로 지원하는 접근 범위를 먼저 확인한다.

### SAX로 읽을 때 빈 B열의 자리 보존하기

예를 들어 첫 시트의 A2에는 `item-7`, C2에는 일반(General) 서식의 숫자 `12`가 있고 B2는 파일에 기록되지 않았다고 하자. 셀 이벤트 두 개를 받은 순서대로 넣으면 12가 B열로 밀린다. 다음 `org.apache.poi:poi-ooxml:5.5.1` 예제는 좌표가 기록된 XLSX에서 처음 세 열을 읽는다.

실습 파일을 만들 때는 B2에 빈 문자열조차 쓰지 않는다. 다음 코드를 실행한 뒤 아래의 `printFirstSheet(file)`을 호출하면 된다.

```java
Path file = Path.of("note-sparse.xlsx");
try (var workbook = new XSSFWorkbook();
     var out = Files.newOutputStream(file)) {
    var row = workbook.createSheet("items").createRow(1);
    row.createCell(0).setCellValue("item-7");
    row.createCell(2).setCellValue(12);
    workbook.write(out);
}
```

```java
static void printFirstSheet(Path file) throws Exception {
    try (OPCPackage pkg = OPCPackage.open(file.toFile(), PackageAccess.READ)) {
        var reader = new XSSFReader(pkg);
        var rows = new XSSFSheetXMLHandler.SheetContentsHandler() {
            private final String[] values = new String[3];

            @Override public void startRow(int row) { Arrays.fill(values, null); }
            @Override public void cell(String ref, String text, XSSFComment comment) {
                int column = new CellReference(ref).getCol();
                if (column < values.length) values[column] = text;
            }
            @Override public void endRow(int row) {
                System.out.println(Arrays.toString(values));
            }
        };
        var parser = XMLHelper.newXMLReader();
        parser.setContentHandler(new XSSFSheetXMLHandler(reader.getStylesTable(),
            null, reader.getSharedStringsTable(), rows, new DataFormatter(java.util.Locale.US), false));
        try (InputStream sheet = reader.getSheetsData().next()) {
            parser.parse(new InputSource(sheet));
        }
    }
}
```

이 행의 출력은 `[item-7, null, 12]`다. 콜백이 받는 값은 서식을 적용한 문자열이다. 예제는 미국 로캘로 표시하므로 같은 숫자 셀의 서식만 `0.00`으로 바꾸면 마지막 값은 `12.00`이 된다. 행 버퍼는 다음 행에서 재사용하지만 서식 표와 공유 문자열 표는 행 밖에서도 참조한다. 고유 문자열이나 서식이 많으면 SAX를 써도 파일 전체의 메모리 사용량이 세 칸으로 제한되지는 않는다. 마지막 인자 `false`는 수식 셀에서 저장된 계산 결과를 읽도록 한다.

## 4. CSV를 진지하게 대안으로 봐야 하는 이유

다운로드가 느릴 때는 받는 사람이 엑셀로 표를 열기만 하면 되는지, 수식·셀 서식·여러 시트가 있는 통합 문서가 필요한지부터 구분한다. 전자라면 CSV는 행을 만들 때마다 바로 쓸 수 있고 워크북·스타일·시트 XML을 구성하는 비용이 사라진다. 후자라면 XLSX가 전달해야 할 정보까지 CSV로는 보존할 수 없다.

CSV도 값에 쉼표나 줄바꿈이 들어가면 단순 문자열 연결로 만들 수 없다. RFC 4180 형식을 따를 때 필드 값 `a,b`는 `"a,b"`로, 값 `say "hi"`는 `"say ""hi"""`로 쓴다. 내려받은 뒤 같은 값이 두 열로 갈라지거나 다음 행으로 넘어가지 않는지 확인할 수 있다.

## References

- [Apache POI · SXSSF의 행 창과 임시 파일](https://poi.apache.org/components/spreadsheet/how-to.html#sxssf)
- [Apache POI 5.3.0 · SXSSFWorkbook의 close 구현](https://github.com/apache/poi/blob/REL_5_3_0/poi-ooxml/src/main/java/org/apache/poi/xssf/streaming/SXSSFWorkbook.java)
- [Apache POI · SXSSF 임시 파일 정리 변경 이력](https://poi.apache.org/changes.html)
- [Solving Slow Excel Generation using Apache POI](https://andriymz.github.io/misc/apache-poi-slow-excel-generation/#)
- [Baeldung: Working with Microsoft Excel in Java](https://www.baeldung.com/java-microsoft-excel)
- [IntelliJ CPU and memory live charts](https://www.jetbrains.com/help/idea/cpu-and-memory-live-charts.html)
- [POI API: SXSSFWorkbook](https://poi.apache.org/apidocs/dev/org/apache/poi/xssf/streaming/SXSSFWorkbook.html)
- [Apache POI 5.5.1 · 템플릿의 행 번호를 검사하는 createRow](https://github.com/apache/poi/blob/REL_5_5_1/poi-ooxml/src/main/java/org/apache/poi/xssf/streaming/SXSSFSheet.java#L169-L174)
- [OKKY: 대용량 ROW 엑셀파일 처리문제](https://okky.kr/questions/348270)
- [POI로 메모리를 적게 쓰면서 대용량 엑셀 읽기](https://m.blog.naver.com/windboy83/220657730365)
- [POI How-To: XSSF and SAX](https://poi.apache.org/components/spreadsheet/how-to.html#xssf_sax_api)
- [[JAVA] 대용량 엑셀 업로드 기능 구현](https://velog.io/@jonghne/1ouzapm0)
- [Apache POI로 일반·대용량 Excel 파일 읽기](https://blog.naver.com/hyoun1202/220245067954)
- [Java·JSP에서 엑셀을 업로드할 때의 고려 사항](https://blog.naver.com/kim-stone/222281824906)
- [excel-streaming-reader](https://github.com/monitorjbl/excel-streaming-reader)
- [RFC 4180 · CSV의 레코드와 필드 형식](https://datatracker.ietf.org/doc/html/rfc4180)
- [FastExcel](https://zetcode.com/java/fastexcel/)
- [POI 5.0](https://poi.apache.org/apidocs/5.0/org/apache/poi/xssf/streaming/SXSSFWorkbook.html)
- [POI 6.0](https://poi.apache.org/apidocs/6.0/org/apache/poi/xssf/streaming/SXSSFWorkbook.html)
