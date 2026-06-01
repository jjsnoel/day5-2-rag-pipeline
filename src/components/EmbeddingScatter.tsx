import { useMemo } from 'react';
import type { Chunk } from '../types/rag';
import { normalizePoints, pca2d } from '../lib/pca2d';

interface EmbeddingScatterProps {
  chunks: Chunk[];
}

const COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#ef4444',
  '#84cc16',
];

export function EmbeddingScatter({ chunks }: EmbeddingScatterProps) {
  const points = useMemo(() => {
    const projected = pca2d(chunks.map((chunk) => chunk.embedding));
    return normalizePoints(projected);
  }, [chunks]);

  const width = 480;
  const height = 260;
  const padding = 24;

  return (
    <div>
      <p className="mb-3 text-sm text-slate-600">
        {chunks[0]?.embedding.length ?? 0}차원 벡터를 2D로 축소해 시각화합니다. (PCA)
      </p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full rounded-xl border border-slate-200 bg-slate-50"
        role="img"
        aria-label="임베딩 scatter plot"
      >
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={`h-${ratio}`}
            x1={padding}
            y1={padding + (height - padding * 2) * ratio}
            x2={width - padding}
            y2={padding + (height - padding * 2) * ratio}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}
        {points.map((point, index) => {
          const chunk = chunks[index];
          if (!chunk) return null;
          const cx = padding + point.x * (width - padding * 2);
          const cy = padding + (1 - point.y) * (height - padding * 2);
          const color = COLORS[index % COLORS.length]!;
          return (
            <g key={chunk.id}>
              <circle cx={cx} cy={cy} r="7" fill={color} opacity="0.85" />
              <text
                x={cx + 10}
                y={cy + 4}
                fontSize="10"
                fill="#475569"
                fontFamily="monospace"
              >
                {chunk.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
