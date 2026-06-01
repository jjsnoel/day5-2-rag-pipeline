import type { Chunk } from '../types/rag';
import { formatVectorPreview } from '../lib/pseudoEmbed';

interface VectorDbTableProps {
  chunks: Chunk[];
}

export function VectorDbTable({ chunks }: VectorDbTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <th className="px-3 py-2">Chunk ID</th>
            <th className="px-3 py-2">벡터 미리보기</th>
            <th className="px-3 py-2">글자 수</th>
            <th className="px-3 py-2">메타데이터</th>
          </tr>
        </thead>
        <tbody>
          {chunks.slice(0, 10).map((chunk) => (
            <tr key={chunk.id} className="border-b border-slate-100">
              <td className="px-3 py-2 font-mono text-indigo-700">{chunk.id}</td>
              <td className="px-3 py-2 font-mono text-xs text-slate-600">
                [{formatVectorPreview(chunk.embedding)} ...]
              </td>
              <td className="px-3 py-2 text-slate-600">{chunk.text.length}</td>
              <td className="px-3 py-2 text-xs text-slate-500">
                dim={chunk.embedding.length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {chunks.length > 10 && (
        <p className="mt-2 text-center text-xs text-slate-500">
          ... 외 {chunks.length - 10}개 레코드 저장됨
        </p>
      )}
    </div>
  );
}
