import {
  type AlgorithmId,
  seededRandom,
  sortingAlgorithms,
} from './sort-benchmark';

export const blockCount = 18;
export const minimumSeeds = 5;
export const minimumAdvantage = 0.03;

export type TimingBlock = Record<AlgorithmId, number>;
export type TimingRun = {
  blocks: TimingBlock[];
  repetitions: number;
  resolutionLimited: boolean;
};

export type TimingRequest = { input: number[]; seed: number };
export type TimingMessage =
  | { type: 'progress'; completed: number; repetitions: number }
  | { type: 'complete'; run: TimingRun }
  | { type: 'error'; message: string };

export type TimingSummary = {
  mean: TimingBlock;
  median: TimingBlock;
  winner: {
    id: AlgorithmId;
    comparedTo: AlgorithmId;
    advantage: number;
  } | null;
};

const orders = [
  ['shell', 'radix', 'cascade'],
  ['shell', 'cascade', 'radix'],
  ['radix', 'shell', 'cascade'],
  ['radix', 'cascade', 'shell'],
  ['cascade', 'shell', 'radix'],
  ['cascade', 'radix', 'shell'],
] as const;

export function benchmarkOrders(seed: number) {
  const random = seededRandom(seed ^ 0x38b72d9c);
  const schedule: (readonly AlgorithmId[])[] = [];

  for (let block = 0; block < blockCount; block += orders.length) {
    const cycle = [...orders];
    for (let index = cycle.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [cycle[index], cycle[swap]] = [cycle[swap], cycle[index]];
    }
    schedule.push(...cycle);
  }
  return schedule;
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function summarizeTiming(
  blocks: readonly TimingBlock[],
  reliable = true,
): TimingSummary | null {
  if (blocks.length === 0) return null;

  const mean: TimingBlock = { shell: 0, radix: 0, cascade: 0 };
  const median: TimingBlock = { shell: 0, radix: 0, cascade: 0 };
  const count = blocks.length;

  for (const { id } of sortingAlgorithms) {
    const values = blocks
      .map((block) => block[id])
      .sort((left, right) => left - right);
    mean[id] = average(values);
    median[id] =
      (values[Math.floor((count - 1) / 2)] + values[Math.floor(count / 2)]) / 2;
  }

  const [fastest, second, third] = sortingAlgorithms
    .map(({ id }) => id)
    .sort((left, right) => mean[left] - mean[right]);

  // Conservative one-sided t cutoffs for simultaneous paired comparisons:
  // three pairs, both directions, with at least 5 or 18 paired observations.
  const critical = count >= blockCount ? 3 : 4.5;
  const wins =
    reliable &&
    count >= minimumSeeds &&
    [second, third].every((rival) => {
      const differences = blocks.map(
        (block) => (1 - minimumAdvantage) * block[rival] - block[fastest],
      );
      const center = average(differences);
      const sumSquares = differences.reduce(
        (sum, value) => sum + (value - center) ** 2,
        0,
      );
      const standardError = Math.sqrt(sumSquares / (count * (count - 1)));
      return center > critical * standardError;
    });

  return {
    mean,
    median,
    winner: wins
      ? {
          id: fastest,
          comparedTo: second,
          advantage: 1 - mean[fastest] / mean[second],
        }
      : null,
  };
}
