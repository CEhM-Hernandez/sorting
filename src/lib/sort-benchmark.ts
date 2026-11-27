export const sortingAlgorithms = [
  {
    id: 'shell',
    name: 'Shell Sort',
    method: 'Inserción con saltos',
    color: 'var(--violet)',
  },
  {
    id: 'radix',
    name: 'Radix Sort',
    method: 'Ordenamiento por bytes',
    color: 'var(--primary)',
  },
  {
    id: 'cascade',
    name: 'Cascade Merge Sort',
    method: 'Mezcla de 3 y 2 vías',
    color: 'var(--amber)',
  },
] as const;

export const inputSize = 10_000;
export const maximumValue = 100_000;
export const maximumSeed = 0xffff_ffff;
export const sampleSize = 128;

export type AlgorithmId = (typeof sortingAlgorithms)[number]['id'];
export type ReplayRequest =
  | { type: 'prepare'; algorithm: AlgorithmId; input: number[] }
  | { type: 'start'; startAt: number };

export type SortFrame = {
  values: Uint32Array;
  label: string;
};

export type ReplayResults = Partial<Record<AlgorithmId, SortFrame[]>>;

export type ReplayMessage =
  | { type: 'ready' }
  | { type: 'done'; frames: SortFrame[] }
  | { type: 'invalid-output' };

export function newBenchmarkSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}

export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / (maximumSeed + 1);
  };
}

export function createBenchmarkInput(seed: number) {
  const random = seededRandom(seed);
  return Array.from(
    { length: inputSize },
    () => 1 + Math.floor(random() * maximumValue),
  );
}

export function sameSortedResult(
  result: readonly number[],
  expected: readonly number[],
) {
  return (
    result.length === expected.length &&
    expected.every((value, index) => result[index] === value)
  );
}

export function sampleValues(
  length: number,
  read: (index: number) => number | undefined,
) {
  const count = Math.min(length, sampleSize);
  return Uint32Array.from({ length: count }, (_, column) => {
    const index = Math.floor((column * (length - 1)) / Math.max(1, count - 1));
    return read(index) ?? 0;
  });
}
