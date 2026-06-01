import { DocumentSelector } from './components/DocumentSelector';
import { PipelineFlow } from './components/PipelineFlow';
import { QueryInput } from './components/QueryInput';
import { StepDetailPanel } from './components/StepDetailPanel';
import { sampleDocuments } from './data/sampleDocuments';
import { useRagPipeline } from './hooks/useRagPipeline';

function App() {
  const {
    phase,
    selectedDoc,
    document,
    isLoadingDoc,
    loadError,
    activeStep,
    completedSteps,
    query,
    retrievalResults,
    generatedAnswer,
    isTypingAnswer,
    selectDocument,
    submitQuery,
    onTypingComplete,
  } = useRagPipeline();

  const queryDisabled = phase !== 'ready' && phase !== 'complete';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50 to-violet-50">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 text-center">
          <div className="mb-3 flex items-center justify-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
              시뮬레이션 모드
            </span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            RAG 파이프라인 시각화
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            문서 수집 → 청킹 → 임베딩 → 벡터DB → 검색 → GPT 답변 생성까지, RAG의 핵심
            흐름을 단계별로 확인해 보세요.
          </p>
        </header>

        <div className="space-y-6">
          <DocumentSelector
            documents={sampleDocuments}
            selectedId={selectedDoc?.id ?? null}
            isLoading={isLoadingDoc}
            onSelect={selectDocument}
          />

          {loadError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {loadError}
              <p className="mt-1 text-xs">
                `npm run preprocess`를 실행해 JSON 데이터를 생성했는지 확인하세요.
              </p>
            </div>
          )}

          {document && (
            <>
              <PipelineFlow activeStep={activeStep} completedSteps={completedSteps} />

              <div className="grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3">
                  <StepDetailPanel
                    phase={phase}
                    document={document}
                    query={query}
                    retrievalResults={retrievalResults}
                    generatedAnswer={generatedAnswer}
                    isTypingAnswer={isTypingAnswer}
                    onTypingComplete={onTypingComplete}
                  />
                </div>
                <div className="lg:col-span-2">
                  <QueryInput
                    disabled={queryDisabled}
                    sampleQueries={document.sampleQueries}
                    onSubmit={submitQuery}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
