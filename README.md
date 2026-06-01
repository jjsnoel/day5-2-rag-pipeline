# day5-2-rag-pipeline

바이브코딩 입문자를 위한 **RAG(Retrieval-Augmented Generation) 파이프라인 시각화** 웹 애플리케이션입니다.

REF 폴더의 샘플 문서를 선택하면 **문서 수집 → 청킹 → 임베딩 → 벡터DB 저장 → 검색 → GPT 답변 생성** 6단계가 순서대로 실행되며, 각 단계의 입력·출력과 단계 간 연결 관계를 화면에서 확인할 수 있습니다.

| 항목 | 내용 |
|------|------|
| **저장소명** | `day5-2-rag-pipeline` |
| **실행 모드** | 시뮬레이션 (OpenAI API 키 불필요) |
| **로컬 URL** | http://localhost:5174 |
| **배포** | Vercel 정적 SPA |

---

## 1. 프로젝트 개요

### 1.1 목적

- RAG 파이프라인의 **핵심 흐름을 시각적으로 이해**할 수 있도록 설계
- 각 단계에서 **무엇이 입력되고, 무엇이 출력되는지** 명시적으로 표시
- REF 폴더의 **실제 PDF 문서**를 샘플로 선택해 체험

### 1.2 대상 사용자

- 바이브코딩·AI 입문자
- RAG 개념을 코드 없이 먼저 훑어보고 싶은 학습자

### 1.3 시뮬레이션 범위

| 기능 | 실제 동작 | 시뮬레이션 방식 |
|------|-----------|----------------|
| PDF 텍스트 추출 | 빌드 시 1회 실행 | `pdf-parse` + 전처리 스크립트 |
| 청킹 | 실제 분할 | 500자 / 50자 overlap |
| 임베딩 | pseudo-vector | 텍스트 해시 기반 256차원 벡터 |
| 벡터DB | 클라이언트 메모리 | JSON 로드 후 테이블 시각화 |
| 검색 | cosine similarity | 클라이언트 top-3 검색 |
| GPT 답변 | 미리 작성 Q&A + 템플릿 | 타이핑 애니메이션 |

---

## 2. 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | React 19 |
| 빌드 | Vite 6 |
| 언어 | TypeScript 5.8 |
| 스타일 | Tailwind CSS 3 |
| PDF 처리 | pdf-parse (빌드 전처리) |
| 배포 | Vercel (GitHub 연동) |

---

## 3. 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────┐
│                    React SPA (Browser)                   │
│  DocumentSelector → PipelineFlow → StepDetailPanel       │
│                              ↕                           │
│                    QueryInput → useRagPipeline           │
└──────────────────────────┬──────────────────────────────┘
                           │ fetch
                           ▼
┌─────────────────────────────────────────────────────────┐
│              public/data/*.json (전처리 데이터)            │
│  chunks + embeddings + sampleQueries                     │
└─────────────────────────────────────────────────────────┘
                           ▲
                           │ npm run preprocess
┌─────────────────────────────────────────────────────────┐
│              REF/*.pdf → scripts/preprocess-samples.mjs  │
└─────────────────────────────────────────────────────────┘
```

- **서버/API 없음** — 정적 SPA만으로 동작
- **상태 관리** — React `useState` + `useRagPipeline` 커스텀 훅
- **데이터** — 빌드 전 REF PDF → JSON 변환 후 `public/data/`에 저장

---

## 4. RAG 파이프라인 상세

### 4.1 단계 흐름

```
문서 수집 → 청킹 → 임베딩 → 벡터DB 저장 → 검색(Retrieval) → GPT 답변 생성
```

### 4.2 단계별 명세

| # | 단계 ID | UI 표시 | 패널 출력 | 다음 단계 힌트 |
|---|---------|---------|-----------|----------------|
| 1 | `collecting` | 문서 수집 | 파일명, 페이지 수, 문자 수, 본문 미리보기 | 텍스트 → 청킹 |
| 2 | `chunking` | 청킹 | chunk 목록 (id, 글자 수, 스니펫), size/overlap | N개 chunk → 임베딩 |
| 3 | `embedding` | 임베딩 | 256차원 벡터, PCA 2D scatter plot | 벡터 → DB 저장 |
| 4 | `storing` | 벡터DB 저장 | id / 벡터 미리보기 / 메타데이터 테이블 | 질문 시 검색 |
| 5 | `retrieving` | 검색 | 질문 벡터, top-3 chunk, 유사도 점수 바 | 컨텍스트 → GPT |
| 6 | `generating` | GPT 답변 | 컨텍스트 블록 + 생성 답변 (타이핑 효과) | 출처 chunk 표시 |

### 4.3 상태 머신 (`useRagPipeline`)

```
idle → collecting → chunking → embedding → storing → ready
ready → retrieving → generating → complete → ready (재질문)
```

- 단계 전환 딜레이: 500~800ms (학습자가 흐름을 인지하도록)
- `ready` / `complete` 상태에서만 질문 입력 활성화

### 4.4 검색·답변 로직

1. **추천 질문** — `sampleQueries` 5개 버튼 제공
2. **자유 입력** — `pseudoEmbed(질문)` → cosine similarity → top-3 chunk
3. **답변 생성**
   - preset 질문과 일치/유사 → 미리 작성된 `answer` 사용
   - 그 외 → top chunk 기반 템플릿 답변

---

## 5. 화면 구성

| 영역 | 컴포넌트 | 설명 |
|------|----------|------|
| 헤더 | `App.tsx` | 제목, 시뮬레이션 배지, RAG 설명 |
| 문서 선택 | `DocumentSelector` | REF 샘플 카드 목록 |
| 파이프라인 | `PipelineFlow` | 6단계 연결 다이어그램 |
| 상세 패널 | `StepDetailPanel` | 단계별 결과 스위치 렌더 |
| 질문 | `QueryInput` | 추천 질문 + 자유 입력 |

### 5.1 단계별 하위 컴포넌트

| 컴포넌트 | 담당 단계 |
|----------|-----------|
| `ChunkList` | 청킹 |
| `EmbeddingScatter` | 임베딩 (PCA 2D) |
| `VectorDbTable` | 벡터DB 저장 |
| `RetrievalResults` | 검색 |
| `GptAnswer` | GPT 답변 |

---

## 6. 디렉터리 구조

```text
day5-2-rag-pipeline/
├── REF/                              # 원본 PDF (샘플 문서)
│   └── 특허법(법률)(제21134호)(20251111).pdf
├── public/
│   ├── data/                         # 전처리 JSON (git 포함)
│   │   └── patent-act.json
│   └── vite.svg
├── scripts/
│   └── preprocess-samples.mjs        # PDF → JSON 빌드 스크립트
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/                   # UI 컴포넌트 (10개)
│   ├── data/sampleDocuments.ts       # REF manifest
│   ├── hooks/useRagPipeline.ts       # 파이프라인 상태 머신
│   ├── lib/                          # chunking, embed, similarity, pca
│   └── types/rag.ts                  # 타입·상수 정의
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── vercel.json
└── README.md
```

---

## 7. 데이터 명세

### 7.1 Manifest (`src/data/sampleDocuments.ts`)

```typescript
{
  id: 'patent-act',
  title: '특허법 (2025.11.11 시행)',
  description: '...',
  sourceFile: 'REF/특허법(법률)(제21134호)(20251111).pdf',
  jsonPath: '/data/patent-act.json',
}
```

### 7.2 ProcessedDocument JSON (`public/data/*.json`)

```json
{
  "id": "patent-act",
  "title": "특허법 (2025.11.11 시행)",
  "sourceFile": "REF/...",
  "stats": { "charCount": 120000, "chunkCount": 288, "pageCount": 68 },
  "rawTextPreview": "...",
  "chunks": [{ "id": "c-001", "text": "...", "embedding": [0.12, ...] }],
  "sampleQueries": [
    { "question": "...", "matchedChunkIds": ["c-003"], "answer": "..." }
  ]
}
```

### 7.3 청킹·임베딩 파라미터

| 상수 | 값 | 설명 |
|------|-----|------|
| `CHUNK_SIZE` | 500 | chunk 최대 글자 수 |
| `CHUNK_OVERLAP` | 50 | chunk 간 겹침 |
| `EMBEDDING_DIM` | 256 | pseudo-embedding 차원 |

---

## 8. 설치 및 실행

### 8.1 사전 요구사항

- Node.js 18+
- npm

### 8.2 로컬 개발

```powershell
git clone https://github.com/jjsnoel/day5-2-rag-pipeline.git
cd day5-2-rag-pipeline
npm install
npm run preprocess   # REF PDF → public/data/*.json
npm run dev
```

→ http://localhost:5174

> `npm run dev`를 실행해야 브라우저 접속이 가능합니다. 터미널을 닫으면 서버도 종료됩니다.

### 8.3 npm scripts

| 명령 | 설명 |
|------|------|
| `npm run dev` | Vite 개발 서버 (port 5174) |
| `npm run preprocess` | REF PDF → JSON 변환 |
| `npm run build` | preprocess + tsc + vite build |
| `npm run preview` | 빌드 결과 미리보기 |

---

## 9. REF 샘플 문서 추가

1. PDF를 `REF/` 폴더에 추가
2. `scripts/preprocess-samples.mjs`의 `DOCUMENTS` 배열에 항목 추가
3. `src/data/sampleDocuments.ts` manifest에 항목 추가
4. `npm run preprocess` 실행

```javascript
// scripts/preprocess-samples.mjs
{
  id: 'my-doc',
  slug: 'my-doc',
  title: '문서 제목',
  description: '설명',
  pdfFile: 'my-document.pdf',
  sampleQueries: [
    {
      question: '질문 예시?',
      keywords: ['키워드1', '키워드2'],
      answer: '미리 작성된 답변...',
    },
  ],
}
```

---

## 10. Vercel 배포

1. GitHub 저장소 연결
2. [Vercel](https://vercel.com) → Import Project
3. 설정:

| 항목 | 값 |
|------|-----|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| 환경 변수 | **불필요** |

`vercel.json`에 SPA rewrite가 포함되어 있어 추가 설정 없이 배포 가능합니다.

---

## 11. 포함 샘플 문서

| ID | 파일 | 설명 |
|----|------|------|
| `patent-act` | `REF/특허법(법률)(제21134호)(20251111).pdf` | 특허법 전문 (법제처, 2025.11.11 시행) |

**추천 질문 예시**
- 특허법에서 발명이란 무엇인가요?
- 특허를 받을 수 없는 발명은 무엇인가요?
- 특허권의 존속기간은 얼마인가요?
- 특허 출원 절차는 어떻게 되나요?
- 특허법의 목적은 무엇인가요?

---

## 12. 향후 확장 (범위 외)

- OpenAI API 실연동 (hybrid 모드)
- 외부 Vector DB (Pinecone, Chroma 등)
- 사용자 PDF 업로드
- Vercel Serverless API 라우트

---

## 13. 라이선스

구름 호남 바이브코딩 교육용 실습 프로젝트
