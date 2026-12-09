---
id: 82
slug: spring-cloud-aws-service-starters
title: "Spring Cloud AWS Service Starters"
summary: "S3·SQS 등 필요한 스타터만 추가하고 AWS 자격 증명·권한·리전을 배포 환경에 맞춤"
tags:
  - technology
  - spring
  - java
  - aws
  - cloud
  - spring-cloud-aws
created: 2026-04-20
updated: 2026-12-07
---

# Spring Cloud AWS Service Starters

S3 클라이언트 빈이 생성돼도 배포 환경에서 객체 읽기가 거절될 수 있다. 스타터는 사용할 클라이언트를 구성하고, 실제 요청의 대상과 허용 범위는 리전·자격 증명·권한이 결정한다.

## 1. 코어 스타터와 서비스별 스타터

Spring Cloud AWS는 Spring Boot의 자동 구성으로 자격 증명과 리전을 찾는 공통 구성, 서비스별 AWS SDK 클라이언트와 Spring 연동 기능을 제공한다. 같은 SDK 설정을 빈마다 되풀이할 필요가 줄어든다. 애플리케이션이 수행하는 작업에 따라 클래스패스에 넣을 스타터를 고른다.

| 애플리케이션이 할 일 <!-- row-header --> | 필요한 연동 |
| --- | --- |
| 공통 AWS 클라이언트 구성 | `io.awspring.cloud:spring-cloud-aws-starter`가 자격 증명·리전 등의 공통 구성을 제공한다. |
| 파일 저장·조회 | S3 스타터(`spring-cloud-aws-starter-s3`)로 S3 클라이언트를 주입받는다. |
| 큐 메시지, 알림 발행, 이메일 | SQS(`spring-cloud-aws-starter-sqs`), SNS, SES 중 사용하는 서비스의 스타터를 고른다. |
| 배포 설정과 시크릿 읽기 | Parameter Store, Secrets Manager 중 실제 저장소에 해당하는 모듈을 고른다. |

파일 한 개를 읽는 데 메시지 소비자까지 설정할 이유는 없다. 서비스 단위로 고르면 어떤 클라이언트와 접속 대상, 권한을 운영해야 하는지도 드러난다.

### 메시지 발행에는 SNS, 큐 소비에는 SQS

주문 완료를 알리면 정산 작업과 메일 발송 작업이 각각 같은 이벤트를 받아야 한다고 하자. SNS 주제에 구독자별 SQS 큐를 연결하면 각 큐가 메시지를 받아 자기 속도로 처리할 수 있다. 이 구성에서 발행 애플리케이션은 SNS 연동을 사용하고, 각 소비 애플리케이션은 SQS 스타터의 `@SqsListener`를 빈 메서드에 붙여 자신의 큐를 읽을 수 있다. 메일을 실제로 SES로 보내는 소비자만 SES 연동이 필요하다. 주제와 큐 사이의 구독, 발행·수신 역할의 권한도 각각 설정한다.

### Parameter Store·Secrets Manager 설정을 읽는 시점

배포 설정을 읽는 경우에는 요청 처리 중 SDK로 객체를 가져오는 S3 예제와 실행 시점이 다르다. 예를 들어 Cloud AWS 3.4의 `spring.config.import=aws-parameterstore:/config/sample/`는 시작할 때 해당 경로의 값을 Spring 설정으로 읽는다. Secrets Manager의 항목은 `aws-secretsmanager:` 접두사와 실제 시크릿 이름으로 지정한다. 지정한 경로나 시크릿의 부재가 시작 실패여야 하는지 정한다. 없어도 실행 가능한 항목에만 `optional:`을 붙인다.

## 2. 빌드할 모듈과 버전 고르기

다음 Maven 예는 Boot 4.0.x·Spring Cloud 2025.1.x에서 Cloud AWS 4.2.2를 사용하는 조합이다. BOM을 가져오면 개별 스타터의 버전은 같은 릴리스로 결정된다. Boot 3.5.x·Spring Cloud 2025.0.x를 유지하는 경우에는 호환표의 Cloud AWS 3.4.x 계열을 고른다.

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>io.awspring.cloud</groupId>
            <artifactId>spring-cloud-aws-dependencies</artifactId>
            <version>4.2.2</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.awspring.cloud</groupId>
        <artifactId>spring-cloud-aws-starter-s3</artifactId>
    </dependency>
</dependencies>
```

Boot나 Spring Cloud 계열을 바꿀 때는 릴리스 노트와 호환표에서 함께 지원하는 Cloud AWS 계열을 확인한다. BOM으로 버전을 맞췄더라도 S3 접근의 성공 여부는 배포 환경에서 결정된다.

## 3. 빌드에 성공하고도 S3 읽기가 거절되는 경우

버킷 이름은 배포 설정으로 받고, 스타터가 자동 구성한 AWS SDK v2의 `S3Client`로 작은 예시 객체를 읽는다.

```java
String readGreeting(S3Client s3, String bucket) {
    var request = GetObjectRequest.builder()
        .bucket(bucket).key("samples/greeting.txt").build();
    return s3.getObjectAsBytes(request).asUtf8String();
}
```

| 배포 후 달라진 조건 <!-- row-header --> | 구분할 결과 |
| --- | --- |
| 올바른 리전·유효한 자격 증명·읽기 권한·내용이 `hello`인 객체 | 메서드가 `hello`를 반환 |
| 같은 객체와 리전, 요청 주체에게 필요한 `s3:GetObject` 권한이 없음 | 서명된 요청이 S3에 도달한 뒤 `403 AccessDenied`가 날 수 있음 |

### 자격 증명·리전·IAM 정책과 네트워크

BOM은 의존성 버전을 정한다. 로컬 개발 프로필로 읽던 바이너리를 역할이 부여된 서버에 배포하면 같은 `S3Client`를 주입받더라도 실제 요청 주체가 달라질 수 있다. 서명에 쓸 자격 증명을 구하지 못했다면 SDK가 사용할 수 있는 자격 증명 공급자를, 연결 자체가 실패했다면 엔드포인트와 네트워크를 확인한다.

서명된 요청이 S3에 도착해 거절됐다면 요청 리전, 역할, 객체 경로와 적용된 IAM·버킷·객체 정책을 대조한다. 403 하나로 어떤 정책이 부족한지 특정하기 어렵다. 이 비교에는 자격 증명 원문을 출력할 필요가 없다.

일반 S3 버킷에서 없는 키를 읽으면 요청 주체에게 `s3:ListBucket` 권한이 있을 때는 404, 없을 때는 403이 반환된다. 예를 들어 테스트 버킷에 존재를 확인한 `samples/greeting.txt`는 읽히는데 같은 역할로 오타가 난 경로만 403이라면, 먼저 배포 설정의 키와 실제 객체를 대조한다. 정상 키의 읽기 권한과 다른 키의 존재 여부는 별개의 확인이다.

## References

- [Amazon S3 · GetObject의 권한과 응답](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html)
- https://github.com/awspring/spring-cloud-aws/releases
- https://docs.awspring.io/spring-cloud-aws/docs/3.4.0/reference/html/index.html#getting-started
- [Spring Cloud AWS 4.2.2](https://github.com/awspring/spring-cloud-aws/releases/tag/v4.2.2)
- [Spring Cloud AWS 버전 호환표](https://github.com/awspring/spring-cloud-aws)
- [AWS · SNS 주제에서 구독한 SQS 큐로 메시지 전달](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html)
