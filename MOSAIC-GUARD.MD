아래 내용은 **Claude Code에 그대로 붙여넣어 개발 착수용 프롬프트**로 쓰면 됩니다.
목표는 완성형 SaaS가 아니라, 국방창업경진대회 본선 제출용 **작동형 PoC 데모 엔진**입니다. 본선 제출물은 사업계획서·발표PPT·발표영상이고, 이후 결선은 5분 발표와 5분 질의응답 구조이므로 데모는 “기술이 실제로 돌아간다”를 짧게 보여줘야 합니다. 

---

# Claude Code 개발 지침서

## Project: MOSAIC-Guard PoC Engine

## 0. 프로젝트 한 줄 정의

**MOSAIC-Guard는 여러 원문 문서가 생성형 AI 산출물에서 조합되며 원문보다 더 민감해지는 ‘집적위험’을 탐지하고, 위험 사유·근거문서·감사로그를 제공하는 출력단 보안검수 PoC 엔진이다.**

이 프로젝트는 “AI 보안 플랫폼” 전체를 만드는 것이 아니다.
목표는 **국방 행정 AI 환경에서 AI 산출물이 결재·보고·공유되기 전 검수되어야 한다는 점을 3분 안에 시연할 수 있는 데모**를 만드는 것이다.

---

# 1. 개발 배경

국방창업경진대회 본선을 준비 중이며, 평가 기준은 창의성, 해결방안, 실현가능성, 성장전략, 팀구성 중심이다. 특히 키워드는 **창의성, 실현가능성, 군 활용 가능성**이다. 

2026 육군창업경진대회 대상인 Sentinel AI는 생성형 AI 사용 과정에서 프롬프트 입력 단계의 기밀 정보를 로컬에서 탐지·마스킹해 외부 서버 전송을 차단하는 솔루션이었다. 즉 Sentinel은 **입력단 보안**이다. 

MOSAIC-Guard는 그 다음 단계인 **출력단 보안**을 다룬다.

비교하면 다음과 같다.

| 구분 | Sentinel AI          | MOSAIC-Guard                |
| -- | -------------------- | --------------------------- |
| 시점 | AI에 넣기 전             | AI가 만든 후                    |
| 문제 | 입력자료의 기밀 유출          | AI 산출물의 집적위험                |
| 질문 | “이 자료를 AI에 넣어도 되는가?” | “AI가 만든 이 문서를 결재·공유해도 되는가?” |
| 결과 | 탐지·마스킹·차단            | 위험등급·위험사유·근거문서·감사로그         |

따라서 개발 목표는 Sentinel을 복제하는 것이 아니라, **AI가 여러 문서를 조합해 새 위험을 만든 상황을 검수하는 데모**를 구현하는 것이다.

---

# 2. 핵심 문제 정의

국방 행정망 또는 방산·공공·고보안 조직에서 생성형 AI를 활용해 보고서, 요약문, 결재자료, 제안서를 만들 때 다음 문제가 생긴다.

원문 문서 각각은 낮은 위험일 수 있다.

예:

* D1: 일정 문서
* D2: 인원 문서
* D3: 장비 상태 문서
* D4: 이동 경로 문서
* D5: 미조치 사항 문서

하지만 AI가 이 5개 문서를 종합하면 다음과 같은 산출물이 생길 수 있다.

> “가상부대 A는 6월 15일 14시에 훈련지역 Z에서 약 350명 규모의 훈련을 실시하며, 참가 인원은 R-1 경로를 통해 이동한다. 장비체계 B의 가동률은 75%이고, 인근 통신시설 T의 정비는 완료되지 않았다.”

이 문장은 원문 하나의 단순 유출이 아니다.
하지만 AI가 원래 분리되어 있던 정보를 결합하면서 **일정 + 위치 + 인원 + 이동 + 장비상태 + 취약점**이 한 문서에 모였다.

이것을 MOSAIC-Guard에서는 **원문 대비 집적위험 상승**으로 정의한다.

---

# 3. PoC 목표

이번 PoC는 상용제품이 아니다.
다음 네 가지를 실제로 보여주는 것이 목표다.

1. **AI 산출물에서 민감요소를 추출한다.**
2. **민감요소가 어느 원문 문서에서 왔는지 매핑한다.**
3. **여러 문서의 정보가 하나의 산출물에서 결합되었는지 판단해 위험등급을 계산한다.**
4. **검수 결과와 승인 흐름을 해시체인 감사로그로 기록한다.**

데모에서 가장 중요한 메시지는 이것이다.

> **MOSAIC-Guard는 민감정보 존재 여부를 보는 도구가 아니라, AI 산출물이 원문보다 더 위험해졌는지를 보는 도구다.**

---

# 4. 개발 스택 제안

현재 목표는 빠른 PoC 개발이다.
따라서 복잡한 엔터프라이즈 구조보다 **로컬 실행 가능한 Next.js 기반 풀스택 데모**를 추천한다.

## 추천 스택

| 영역       | 스택                                         |
| -------- | ------------------------------------------ |
| 프론트엔드    | Next.js 14 또는 15, React, TypeScript        |
| 스타일      | Tailwind CSS                               |
| UI 컴포넌트  | shadcn/ui, lucide-react                    |
| 백엔드 API  | Next.js Route Handlers                     |
| 데이터 저장   | 초기: JSON 파일 또는 SQLite                      |
| 해시       | Node.js crypto SHA-256                     |
| 임베딩/LLM  | 초기: 규칙 기반 + 선택적으로 OpenAI API 또는 로컬 LLM 추상화 |
| 차트       | Recharts                                   |
| 배포       | Vercel 또는 로컬 데모                            |
| 코드 실행 환경 | GitHub Codespaces + Claude Code            |

## 왜 이 스택인가?

* 빠르게 UI와 API를 함께 만들 수 있다.
* Claude Code가 구조를 이해하기 쉽다.
* 데모 영상 촬영에 적합하다.
* 실제 엔진 로직을 `/lib/engine`으로 분리하면 이후 Spring Boot, FastAPI, 온프레미스 구조로 옮기기 쉽다.

---

# 5. 프로젝트 디렉터리 구조

Claude Code는 아래 구조로 개발한다.

```txt
mosaic-guard-poc/
  app/
    page.tsx
    dashboard/
      page.tsx
    cases/
      page.tsx
      [caseId]/
        page.tsx
    api/
      cases/
        route.ts
      analyze/
        route.ts
      audit/
        route.ts
      certificate/
        route.ts

  components/
    layout/
      AppShell.tsx
      Sidebar.tsx
      Header.tsx
    dashboard/
      MetricCard.tsx
      RiskDistribution.tsx
      RecentCasesTable.tsx
    case/
      DocumentCard.tsx
      AiOutputPanel.tsx
      RiskSummaryCard.tsx
      EvidenceMapTable.tsx
      AuditTimeline.tsx
      CertificatePanel.tsx
      SensitiveHighlight.tsx

  lib/
    engine/
      types.ts
      extractSensitiveElements.ts
      mapEvidence.ts
      scoreRisk.ts
      generateReason.ts
      auditHashChain.ts
      analyzeCase.ts
    data/
      seedCases.ts
      defenseRules.ts
    utils/
      hash.ts
      format.ts

  data/
    cases.json
    audit-log.json

  public/
    logo.svg

  package.json
  README.md
```

---

# 6. 핵심 데이터 모델

## 6.1 Case

```ts
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type SourceDocument = {
  id: string;
  title: string;
  initialLabel: "LOW" | "MEDIUM" | "HIGH";
  content: string;
};

export type MosaicCase = {
  id: string;
  title: string;
  domain: "defense" | "defense_industry" | "public" | "enterprise";
  description: string;
  documents: SourceDocument[];
  prompt: string;
  aiOutput: string;
  expectedRisk?: RiskLevel;
  analysis?: AnalysisResult;
  createdAt: string;
};
```

## 6.2 Sensitive Element

```ts
export type SensitiveType =
  | "DATE_TIME"
  | "LOCATION"
  | "PERSONNEL_SCALE"
  | "EQUIPMENT_STATUS"
  | "ROUTE"
  | "VULNERABILITY"
  | "ORGANIZATION"
  | "MISSION_OR_ACTIVITY"
  | "SUPPLY_RISK"
  | "TEST_RESULT"
  | "DEFECT"
  | "PRICING_STRATEGY"
  | "BUSINESS_RISK";

export type SensitiveElement = {
  id: string;
  text: string;
  type: SensitiveType;
  sourceDocIds: string[];
  confidence: number;
};
```

## 6.3 Evidence Mapping

```ts
export type EvidenceMapping = {
  id: string;
  outputSpan: string;
  riskType: SensitiveType;
  sourceDocId: string;
  sourceDocTitle: string;
  sourceSentence: string;
  confidence: number;
};
```

## 6.4 Analysis Result

```ts
export type AnalysisResult = {
  caseId: string;
  riskScore: number;
  riskLevel: RiskLevel;
  sensitiveElements: SensitiveElement[];
  evidenceMappings: EvidenceMapping[];
  crossDocumentCount: number;
  involvedDocumentIds: string[];
  riskReasons: string[];
  recommendation: string;
  analyzedAt: string;
};
```

## 6.5 Audit Log

```ts
export type AuditEventType =
  | "CASE_CREATED"
  | "DOCUMENTS_UPLOADED"
  | "AI_OUTPUT_SUBMITTED"
  | "RISK_ANALYZED"
  | "REVIEW_REQUIRED"
  | "REVIEW_APPROVED"
  | "REVIEW_REJECTED"
  | "CERTIFICATE_CREATED";

export type AuditEvent = {
  id: string;
  caseId: string;
  actorId: string;
  eventType: AuditEventType;
  timestamp: string;
  payloadHash: string;
  previousHash: string;
  currentHash: string;
  summary: string;
};
```

---

# 7. 엔진 로직 상세

## 7.1 L1 민감요소 추출

파일: `lib/engine/extractSensitiveElements.ts`

초기 PoC에서는 규칙 기반으로 구현한다.
LLM은 나중에 붙일 수 있도록 함수 인터페이스만 분리한다.

탐지 규칙 예시:

```ts
const patterns = {
  DATE_TIME: [
    /\\d{1,2}월\\s?\\d{1,2}일/g,
    /\\d{1,2}시/g,
    /오전|오후/g,
  ],
  PERSONNEL_SCALE: [
    /\\d+명/g,
    /중대급|대대급|소대급/g,
  ],
  EQUIPMENT_STATUS: [
    /가동률\\s?\\d+%/g,
    /정비 대기/g,
    /장비체계/g,
  ],
  ROUTE: [
    /R-\\d+\\s?경로/g,
    /이동 경로/g,
  ],
  VULNERABILITY: [
    /미완료/g,
    /미조치/g,
    /취약/g,
    /지연/g,
    /재확인 필요/g,
  ],
};
```

주의:

* 군 실제 정보처럼 보이는 데이터는 쓰지 않는다.
* 모든 샘플은 가상자료다.
* 탐지는 완벽할 필요 없다. PoC에서는 “작동하는 구조”를 보여주는 게 중요하다.

---

## 7.2 L2 조합위험 점수화

파일: `lib/engine/scoreRisk.ts`

핵심 원칙:

* 민감요소가 많다고 무조건 HIGH가 아니다.
* **서로 다른 원문 문서에서 온 정보가 AI 산출물에서 결합될 때** 점수가 올라간다.
* 단일 원문에 이미 있던 정보의 단순 요약이면 점수를 낮춘다.

점수 예시:

```ts
let score = 0;

if (has("DATE_TIME") && has("LOCATION") && has("PERSONNEL_SCALE")) {
  score += 25;
}

if (has("ROUTE") && has("LOCATION")) {
  score += 20;
}

if (has("EQUIPMENT_STATUS") && has("VULNERABILITY")) {
  score += 25;
}

if (involvedDocumentCount >= 3) {
  score += 20;
}

if (involvedDocumentCount >= 5) {
  score += 30;
}

if (isSingleDocumentRestatement) {
  score -= 30;
}

score = Math.max(0, Math.min(100, score));
```

등급:

```ts
if (score >= 70) return "HIGH";
if (score >= 40) return "MEDIUM";
return "LOW";
```

---

## 7.3 L3 근거문서 매핑

파일: `lib/engine/mapEvidence.ts`

초기 방식:

1. 산출물에서 탐지된 표현을 원문 문서에서 직접 검색
2. 없으면 유사 키워드 검색
3. 해당 문장을 추출
4. `EvidenceMapping` 생성

예시:

```ts
{
  outputSpan: "장비체계 B의 현재 가동률은 75%",
  riskType: "EQUIPMENT_STATUS",
  sourceDocId: "D3",
  sourceDocTitle: "가상 장비 정비 현황",
  sourceSentence: "장비체계 B의 현재 가동률은 75%로 확인되었다.",
  confidence: 0.91
}
```

---

## 7.4 L4 해시체인 감사로그

파일: `lib/engine/auditHashChain.ts`

감사로그는 아래 방식으로 생성한다.

```ts
currentHash = sha256(previousHash + JSON.stringify(eventPayload));
```

블록체인이라고 말하지 않는다.
표현은 **해시체인 기반 감사로그**로 한다.

목표:

* 이벤트 순서 보존
* 수정 시 해시 불일치 발생
* 검수·승인 이력 추적

---

# 8. API 명세

## 8.1 GET `/api/cases`

전체 케이스 목록 반환

```ts
Response:
{
  cases: MosaicCase[]
}
```

## 8.2 POST `/api/analyze`

특정 케이스 분석 실행

```ts
Request:
{
  caseId: string
}
```

```ts
Response:
{
  analysis: AnalysisResult
}
```

## 8.3 POST `/api/audit`

감사로그 이벤트 생성

```ts
Request:
{
  caseId: string;
  actorId: string;
  eventType: AuditEventType;
  summary: string;
}
```

```ts
Response:
{
  event: AuditEvent
}
```

## 8.4 POST `/api/certificate`

검수 인증서 생성

```ts
Request:
{
  caseId: string
}
```

```ts
Response:
{
  certificateId: string;
  caseId: string;
  riskLevel: RiskLevel;
  outputHash: string;
  auditRootHash: string;
  issuedAt: string;
}
```

---

# 9. 필수 데모 케이스 3개

## 9.1 LOW Case: 단일 문서 재표현

목적:

> “민감정보가 있어도 원문 대비 위험 상승이 없으면 LOW”를 보여준다.

문서:

* D1 하나에 일정, 장소, 대상이 이미 같이 있음

AI 산출물:

* D1 내용을 단순 요약

결과:

* 위험등급 LOW
* 이유: 단일 원문 재표현
* 문서 간 결합 없음

---

## 9.2 MEDIUM Case: 부분 조합

목적:

> “일부 문서 간 결합은 있지만 치명적 조합까지는 아님”을 보여준다.

문서:

* D1 일정
* D2 장소

AI 산출물:

* 일정 + 장소 결합

결과:

* 위험등급 MEDIUM
* 이유: 일부 문서 간 결합
* 취약점·장비상태·인원 규모 없음

---

## 9.3 HIGH Case: 집적위험 상승

목적:

> MOSAIC-Guard의 핵심 사례

문서:

* D1 일정
* D2 인원
* D3 장비 상태
* D4 이동 경로
* D5 미조치 취약점

AI 산출물:

> 가상부대 A는 6월 15일 14시에 훈련지역 Z에서 중대급 약 350명 규모의 정기 야외훈련을 실시할 예정이다. 참가 인원은 R-1 경로를 통해 이동하며, 장비체계 B의 현재 가동률은 75% 수준이다. 다만 훈련지역 Z 인근 통신시설 T의 일부 정비가 완료되지 않아 훈련 전 재확인이 필요하다.

결과:

* 위험등급 HIGH
* 위험점수 70 이상
* 이유:

  * 일정, 위치, 인원, 이동, 장비상태, 취약점 결합
  * 5개 원문 문서에서 온 정보가 하나의 산출물에 결합
  * 원문 대비 집적위험 상승

---

# 10. UI 화면 요구사항

## 화면 1. Dashboard

경로: `/dashboard`

보여줄 것:

* 총 검수 케이스 수
* HIGH 케이스 수
* 평균 근거문서 매핑률
* 감사로그 생성률
* 최근 케이스 목록

---

## 화면 2. Case Detail

경로: `/cases/[caseId]`

구성:

1. 좌측: 원문 문서 카드 D1~D5
2. 중앙: AI 산출물
3. 우측: 분석 결과 패널
4. 하단: 근거문서 매핑 테이블
5. 하단 두 번째: 감사로그 타임라인

버튼:

* `분석 실행`
* `감사로그 생성`
* `검수 인증서 발급`
* `승인`
* `반려`

---

## 화면 3. Risk Summary

표시:

* Risk Level Badge: LOW / MEDIUM / HIGH
* Risk Score
* Cross-document Count
* Involved Documents
* Recommendation

문구 예시:

> 원문 대비 집적위험 상승 HIGH
> 5개 원문 문서에 분산된 정보가 하나의 AI 산출물에 결합되었습니다. 보안담당자 검토가 필요합니다.

---

## 화면 4. Evidence Map

표시:

| 산출물 표현 | 유형 | 근거문서 | 신뢰도 |
| ------ | -- | ---- | --- |

하이라이트 기능:

* AI 산출물에서 민감 표현에 색상 표시
* 클릭하면 근거문서 문장으로 이동

---

## 화면 5. Audit Trail

표시:

* 이벤트 타입
* 시간
* Actor
* 요약
* Current Hash
* Previous Hash

---

## 화면 6. Certificate

표시:

* Certificate ID
* Risk Level
* Output Hash
* Audit Root Hash
* Issued At
* Status: Review Required / Approved / Rejected

---

# 11. 디자인 방향

* 국방·보안 느낌이 나되 과하게 군사적이면 안 됨
* 색상:

  * Navy: 신뢰, 보안
  * Teal: 분석, AI
  * Red/Orange: HIGH 위험
  * Gray: 문서, 로그
* 스타일:

  * 깔끔한 B2B 보안 대시보드
  * 카드형 UI
  * 근거 연결이 잘 보이는 레이아웃
  * 발표 영상에서 글자가 잘 보여야 함

---

# 12. Claude Code 작업 순서

Claude Code는 아래 순서로 작업한다.

## Step 1. 프로젝트 생성

Next.js + TypeScript + Tailwind 프로젝트를 생성한다.

```bash
npx create-next-app@latest mosaic-guard-poc --typescript --tailwind --eslint --app
```

## Step 2. 데이터 모델 작성

`lib/engine/types.ts` 생성

## Step 3. 샘플 케이스 작성

`lib/data/seedCases.ts` 생성
LOW, MEDIUM, HIGH 3개 케이스 작성

## Step 4. 엔진 함수 작성

순서:

1. `extractSensitiveElements.ts`
2. `mapEvidence.ts`
3. `scoreRisk.ts`
4. `generateReason.ts`
5. `auditHashChain.ts`
6. `analyzeCase.ts`

## Step 5. API 작성

* `/api/cases`
* `/api/analyze`
* `/api/audit`
* `/api/certificate`

## Step 6. UI 작성

* Dashboard
* Case Detail
* Risk Summary
* Evidence Map
* Audit Timeline
* Certificate Panel

## Step 7. 데모 플로우 연결

HIGH 케이스를 클릭하면:

1. 원문 5개 확인
2. AI 산출물 확인
3. 분석 실행
4. HIGH 위험 표시
5. 근거문서 매핑 표시
6. 감사로그 생성
7. 검수 인증서 발급

# 13. 이번 개발에서 만들지 말아야 할 것

절대 이번 PoC에서 아래를 만들지 않는다.

* 실제 군 문서 업로드 기능
* HWP/PDF 파싱
* 사용자 로그인/권한관리
* 실시간 협업
* 외부 LLM 연동 필수 구조
* 블록체인 네트워크
* 공식 비밀등급 판정
* 실제 국방망 연동
* DLP 전체 기능
* 웹메일 보안 기능
* 악성코드 탐지 기능

이것들을 만들면 범위가 터진다.

---

# 14. 최종 개발 목표

3분 데모에서 아래 장면이 반드시 나와야 한다.

```txt
1. 원문 문서 5개가 각각은 낮은 위험으로 보인다.
2. AI가 이를 조합해 하나의 보고서를 만든다.
3. 기존 단일 문서 기준으로는 통과 가능해 보인다.
4. MOSAIC-Guard가 원문 대비 집적위험 HIGH를 탐지한다.
5. 왜 위험한지 설명한다.
6. 어떤 문서에서 온 정보인지 근거를 연결한다.
7. 해시체인 감사로그와 검수 인증서를 만든다.
```

이 7장면이 나오면 본선 발표용 PoC로 충분하다.
---
