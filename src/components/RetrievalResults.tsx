import { formatVectorPreview, pseudoEmbed } from '../lib/pseudoEmbed';
import type { RetrievalResult } from '../types/rag';

interface RetrievalResultsProps {
  query: string;
  results: RetrievalResult[];
}

export function RetrievalResults({ query, results }: RetrievalResultsProps) {
  const queryVector = pseudoEmbed(query);

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-violet-50 px-4 py-3 ring-1 ring-violet-100">
        <p className="text-xs font-semibold uppercase text-violet-600">질문 벡터</p>
        <p className="mt-1 text-sm text-slate-700">"{query}"</p>
        <p className="mt-2 font-mono text-xs text-slate-500">
          [{formatVectorPreview(queryVector)} ...]
        </p>
      </div>

      <div className="space-y-3">
        {results.map((result, index) => (
          <div
            key={result.chunk.id}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                  Top {index + 1}
                </span>
                <span className="font-mono text-xs text-slate-600">{result.chunk.id}</span>
              </div>
              <span className="text-sm font-semibold text-emerald-600">
                {(result.score * 100).toFixed(1)}%
              </span>
            </div>
            <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${Math.max(result.score * 100, 4)}%` }}
              />
            </div>
            <p className="line-clamp-3 text-sm text-slate-700">{result.chunk.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
