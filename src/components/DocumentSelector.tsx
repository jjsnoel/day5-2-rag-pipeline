import type { SampleDocumentManifest } from '../types/rag';

interface DocumentSelectorProps {
  documents: SampleDocumentManifest[];
  selectedId: string | null;
  isLoading: boolean;
  onSelect: (doc: SampleDocumentManifest) => void;
}

export function DocumentSelector({
  documents,
  selectedId,
  isLoading,
  onSelect,
}: DocumentSelectorProps) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-800">샘플 문서 선택</h2>
        <p className="mt-1 text-sm text-slate-500">
          REF 폴더의 예시 문서를 선택하면 RAG 파이프라인이 순서대로 실행됩니다.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {documents.map((doc) => {
          const isSelected = selectedId === doc.id;
          return (
            <button
              key={doc.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelect(doc)}
              className={`rounded-xl border p-4 text-left transition ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                  : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white'
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-800">{doc.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{doc.sourceFile}</p>
                </div>
                {isSelected && (
                  <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                    선택됨
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-600">{doc.description}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
