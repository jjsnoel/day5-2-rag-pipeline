export interface Point2D {
  x: number;
  y: number;
}

function meanVector(vectors: number[][]): number[] {
  if (vectors.length === 0) return [];
  const dim = vectors[0]!.length;
  const mean = Array(dim).fill(0);

  for (const vector of vectors) {
    for (let i = 0; i < dim; i += 1) {
      mean[i] += vector[i] ?? 0;
    }
  }

  return mean.map((value) => value / vectors.length);
}

function subtract(a: number[], b: number[]): number[] {
  return a.map((value, index) => value - (b[index] ?? 0));
}

function powerIteration(
  matrix: number[][],
  iterations = 40,
): { vector: number[]; value: number } {
  const dim = matrix.length;
  let vector = Array.from({ length: dim }, (_, index) => Math.sin(index + 1));

  for (let iter = 0; iter < iterations; iter += 1) {
    const next = Array(dim).fill(0);
    for (let i = 0; i < dim; i += 1) {
      for (let j = 0; j < dim; j += 1) {
        next[i] += (matrix[i]?.[j] ?? 0) * (vector[j] ?? 0);
      }
    }
    const norm = Math.sqrt(next.reduce((sum, value) => sum + value * value, 0)) || 1;
    vector = next.map((value) => value / norm);
  }

  let value = 0;
  for (let i = 0; i < dim; i += 1) {
    for (let j = 0; j < dim; j += 1) {
      value += (vector[i] ?? 0) * (matrix[i]?.[j] ?? 0) * (vector[j] ?? 0);
    }
  }

  return { vector, value };
}

function deflate(matrix: number[][], eigenvector: number[], eigenvalue: number): number[][] {
  return matrix.map((row, i) =>
    row.map((value, j) => value - eigenvalue * (eigenvector[i] ?? 0) * (eigenvector[j] ?? 0)),
  );
}

export function pca2d(vectors: number[][]): Point2D[] {
  if (vectors.length === 0) return [];
  if (vectors.length === 1) return [{ x: 0, y: 0 }];

  const mean = meanVector(vectors);
  const centered = vectors.map((vector) => subtract(vector, mean));
  const dim = centered[0]!.length;
  const covariance = Array.from({ length: dim }, () => Array(dim).fill(0));

  for (const vector of centered) {
    for (let i = 0; i < dim; i += 1) {
      for (let j = 0; j < dim; j += 1) {
        covariance[i]![j] += (vector[i] ?? 0) * (vector[j] ?? 0);
      }
    }
  }

  const scale = centered.length > 1 ? centered.length - 1 : 1;
  for (let i = 0; i < dim; i += 1) {
    for (let j = 0; j < dim; j += 1) {
      covariance[i]![j] /= scale;
    }
  }

  const first = powerIteration(covariance);
  const deflated = deflate(covariance, first.vector, first.value);
  const second = powerIteration(deflated);

  return centered.map((vector) => ({
    x: vector.reduce((sum, value, index) => sum + value * (first.vector[index] ?? 0), 0),
    y: vector.reduce((sum, value, index) => sum + value * (second.vector[index] ?? 0), 0),
  }));
}

export function normalizePoints(points: Point2D[]): Point2D[] {
  if (points.length === 0) return [];

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  return points.map((point) => ({
    x: (point.x - minX) / rangeX,
    y: (point.y - minY) / rangeY,
  }));
}
