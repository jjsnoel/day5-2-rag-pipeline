export type PipelineStepId =
  | 'collecting'
  | 'chunking'
  | 'embedding'
  | 'storing'
  | 'retrieving'
  | 'generating';

export type PipelinePhase =
  | 'idle'
  | PipelineStepId
  | 'ready'
  | 'complete';

export interface Chunk {
  id: string;
  text: string;
  embedding: number[];
}

export interface SampleQuery {
  question: string;
  matchedChunkIds: string[];
  answer: string;
}

export interface DocumentStats {
  charCount: number;
  chunkCount: number;
  pageCount?: number;
}

export interface ProcessedDocument {
  id: string;
  title: string;
  sourceFile: string;
  description: string;
  stats: DocumentStats;
  rawTextPreview: string;
  chunks: Chunk[];
  sampleQueries: SampleQuery[];
}

export interface SampleDocumentManifest {
  id: string;
  title: string;
  description: string;
  sourceFile: string;
  jsonPath: string;
}

export interface RetrievalResult {
  chunk: Chunk;
  score: number;
}

export interface PipelineStepMeta {
  id: PipelineStepId;
  label: string;
  shortLabel: string;
  description: string;
  nextHint: string;
}

export const PIPELINE_STEPS: PipelineStepMeta[] = [
  {
    id: 'collecting',
    label: '문서 수집',
    shortLabel: '수집',
    description: 'REF 폴더의 PDF에서 텍스트를 추출합니다.',
    nextHint: '이 텍스트가 청킹 단계로 전달됩니다.',
  },
  {
    id: 'chunking',
    label: '청킹',
    shortLabel: '청킹',
    description: '긴 문서를 검색에 적합한 작은 단위로 나눕니다.',
    nextHint: '분할된 chunk들이 임베딩 단계로 전달됩니다.',
  },
  {
    id: 'embedding',
    label: '임베딩',
    shortLabel: '임베딩',
    description: '각 chunk를 고차원 벡터로 변환합니다.',
    nextHint: '생성된 벡터가 벡터 DB에 저장됩니다.',
  },
  {
    id: 'storing',
    label: '벡터DB 저장',
    shortLabel: '벡터DB',
    description: '벡터와 메타데이터를 저장해 빠른 검색을 준비합니다.',
    nextHint: '질문이 들어오면 여기서 유사 chunk를 검색합니다.',
  },
  {
    id: 'retrieving',
    label: '검색 (Retrieval)',
    shortLabel: '검색',
    description: '질문 벡터와 가장 유사한 chunk를 찾습니다.',
    nextHint: '검색된 chunk가 GPT 답변 생성의 컨텍스트가 됩니다.',
  },
  {
    id: 'generating',
    label: 'GPT 답변 생성',
    shortLabel: 'GPT',
    description: '검색된 컨텍스트를 바탕으로 답변을 생성합니다.',
    nextHint: '출처 chunk와 함께 최종 답변이 표시됩니다.',
  },
];

export const CHUNK_SIZE = 500;
export const CHUNK_OVERLAP = 50;
export const EMBEDDING_DIM = 256;
