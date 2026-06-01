export function cosineSimilarity(a: number[], b: number[]): number {
  const length = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < length; i += 1) {
    dot += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (!denominator) return 0;
  return dot / denominator;
}

export function findTopMatches<T extends { embedding: number[] }>(
  queryVector: number[],
  items: T[],
  topK = 3,
): Array<{ item: T; score: number }> {
  return items
    .map((item) => ({
      item,
      score: cosineSimilarity(queryVector, item.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
