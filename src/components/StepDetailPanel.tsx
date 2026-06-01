import { PIPELINE_STEPS, type PipelinePhase, type ProcessedDocument, type RetrievalResult } from '../types/rag';
import { ChunkList } from './ChunkList';
import { EmbeddingScatter } from './EmbeddingScatter';
import { GptAnswer } from './GptAnswer';
import { RetrievalResults } from './RetrievalResults';
import { VectorDbTable } from './VectorDbTable';

interface StepDetailPanelProps {
  phase: PipelinePhase;
  document: ProcessedDocument | null;
  query: string;
  retrievalResults: RetrievalResult[];
  generatedAnswer: string;
  isTypingAnswer: boolean;
  onTypingComplete: () => void;
}

function getActiveMeta(phase: PipelinePhase) {
  if (phase === 'idle' || phase === 'ready' || phase === 'complete') {
    return null;
  }
  return PIPELINE_STEPS.find((step) => step.id === phase) ?? null;
}

export function StepDetailPanel({
  phase,
  document,
  query,
  retrievalResults,
  generatedAnswer,
  isTypingAnswer,
  onTypingComplete,
}: StepDetailPanelProps) {
  const meta = getActiveMeta(phase);

  if (!document) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <p className="text-center text-slate-500">
          샘플 문서를 선택하면 각 단계의 결과가 여기에 표시됩니다.
        </p>
      </section>
    );
  }

  if (phase === 'idle') {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <p className="text-center text-slate-500">문서를 불러오는 중...</p>
      </section>
    );
  }

  if (phase === 'ready') {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="font-semibold text-emerald-800">파이프라인 준비 완료</p>
          <p className="mt-1 text-sm text-emerald-700">
            {document.stats.chunkCount}개 chunk가 벡터 DB에 저장되었습니다. 아래에서 질문을
            입력해 검색·답변 단계를 확인하세요.
          </p>
        </div>
        <div className="mt-4">
          <VectorDbTable chunks={document.chunks} />
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      {meta && (
        <div className="mb-4 border-b border-slate-100 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            Step {PIPELINE_STEPS.findIndex((s) => s.id === meta.id) + 1}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-slate-800">{meta.label}</h2>
          <p className="mt-1 text-sm text-slate-600">{meta.description}</p>
          <p className="mt-2 text-sm text-indigo-600">→ {meta.nextHint}</p>
        </div>
      )}

      {phase === 'collecting' && (
        <div className="space-y-4">
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">파일</dt>
              <dd className="mt-1 text-sm font-medium">{document.sourceFile}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">추출 문자 수</dt>
              <dd className="mt-1 text-sm font-medium">
                {document.stats.charCount.toLocaleString()}자
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">페이지 수</dt>
              <dd className="mt-1 text-sm font-medium">
                {document.stats.pageCount ?? '-'}페이지
              </dd>
            </div>
          </dl>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 text-xs font-semibold text-slate-500">본문 미리보기</p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {document.rawTextPreview}...
            </p>
          </div>
        </div>
      )}

      {phase === 'chunking' && <ChunkList chunks={document.chunks} />}

      {phase === 'embedding' && (
        <EmbeddingScatter chunks={document.chunks.slice(0, 20)} />
      )}

      {phase === 'storing' && <VectorDbTable chunks={document.chunks} />}

      {phase === 'retrieving' && query && (
        retrievalResults.length > 0 ? (
          <RetrievalResults query={query} results={retrievalResults} />
        ) : (
          <div className="flex items-center gap-3 rounded-lg bg-violet-50 px-4 py-6 text-sm text-violet-700">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-300 border-t-violet-600" />
            질문 벡터와 chunk 간 유사도를 계산하는 중...
          </div>
        )
      )}

      {(phase === 'generating' || phase === 'complete') && query && (
        generatedAnswer ? (
          <GptAnswer
            answer={generatedAnswer}
            results={retrievalResults}
            isTyping={isTypingAnswer}
            onTypingComplete={onTypingComplete}
          />
        ) : (
          <div className="flex items-center gap-3 rounded-lg bg-amber-50 px-4 py-6 text-sm text-amber-700">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-amber-300 border-t-amber-600" />
            검색된 컨텍스트를 바탕으로 답변을 생성하는 중...
          </div>
        )
      )}

      {phase === 'complete' && !query && (
        <p className="text-sm text-slate-500">질문을 입력하면 검색 결과가 표시됩니다.</p>
      )}
    </section>
  );
}
