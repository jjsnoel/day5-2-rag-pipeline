import { EMBEDDING_DIM } from '../types/rag';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pseudoEmbed(text: string, dim = EMBEDDING_DIM): number[] {
  const rng = mulberry32(hashString(text));
  const vector = Array.from({ length: dim }, () => rng() * 2 - 1);
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

export function formatVectorPreview(vector: number[], count = 5): string {
  return vector
    .slice(0, count)
    .map((value) => value.toFixed(3))
    .join(', ');
}
