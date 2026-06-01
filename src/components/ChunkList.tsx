import type { Chunk } from '../types/rag';
import { CHUNK_OVERLAP, CHUNK_SIZE } from '../types/rag';

interface ChunkListProps {
  chunks: Chunk[];
  highlightIds?: string[];
}

export function ChunkList({ chunks, highlightIds = [] }: ChunkListProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
        설정: chunk size {CHUNK_SIZE}자, overlap {CHUNK_OVERLAP}자 → 총{' '}
        <strong>{chunks.length}</strong>개 chunk
      </div>

      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {chunks.slice(0, 12).map((chunk) => {
          const highlighted = highlightIds.includes(chunk.id);
          return (
            <div
              key={chunk.id}
              className={`rounded-lg border p-3 text-sm ${
                highlighted
                  ? 'border-indigo-300 bg-indigo-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-indigo-700">
                  {chunk.id}
                </span>
                <span className="text-xs text-slate-500">{chunk.text.length}자</span>
              </div>
              <p className="line-clamp-3 text-slate-700">{chunk.text}</p>
            </div>
          );
        })}
        {chunks.length > 12 && (
          <p className="text-center text-xs text-slate-500">
            ... 외 {chunks.length - 12}개 chunk
          </p>
        )}
      </div>
    </div>
  );
}
