import {
  benchmarkOrders,
  type TimingBlock,
  type TimingMessage,
  type TimingRequest,
} from './benchmark-timing';
import { cascadeMergeSort } from './cascade-merge-sort';
import { radixSort } from './radix-sort';
import { shellSort } from './shell-sort';
import { type AlgorithmId, sameSortedResult } from './sort-benchmark';

const scope = self as unknown as Pick<Worker, 'onmessage' | 'postMessage'>;
const algorithms = {
  shell: shellSort,
  radix: radixSort,
  cascade: cascadeMergeSort,
};
const minimumBatchMs = 12;
const targetBatchMs = 35;
const maximumRepetitions = 128;

function send(message: TimingMessage) {
  scope.postMessage(message);
}

function measure({ input, seed }: TimingRequest) {
  const expected = input.slice().sort((left, right) => left - right);
  const schedule = benchmarkOrders(seed);

  function verify(result: readonly number[], id: AlgorithmId) {
    if (!sameSortedResult(result, expected)) {
      throw new Error(
        `El resultado de ${id} no coincide con la lista ordenada.`,
      );
    }
  }

  function timeBatch(id: AlgorithmId, repetitions: number) {
    const sort = algorithms[id];
    const copies = Array.from({ length: repetitions }, () => input.slice());
    const outputs = new Array<readonly number[]>(repetitions);

    const start = performance.now();
    for (let index = 0; index < repetitions; index++) {
      outputs[index] = sort(copies[index]);
    }
    const elapsed = performance.now() - start;

    for (const output of outputs) verify(output, id);
    return elapsed;
  }

  for (const order of schedule.slice(0, 6)) {
    for (const id of order) verify(algorithms[id](input.slice()), id);
  }

  let repetitions = 4;
  while (repetitions < maximumRepetitions) {
    const shortest = Math.min(
      ...schedule[0].map((id) => timeBatch(id, repetitions)),
    );
    if (shortest >= targetBatchMs) break;

    repetitions = Math.min(
      maximumRepetitions,
      repetitions * 4,
      Math.ceil((repetitions * targetBatchMs) / Math.max(shortest, 1)),
    );
  }

  const blocks: TimingBlock[] = [];
  let resolutionLimited = false;
  send({ type: 'progress', completed: 0, repetitions });

  for (const order of schedule) {
    const block: TimingBlock = { shell: 0, radix: 0, cascade: 0 };
    for (const id of order) {
      const elapsed = timeBatch(id, repetitions);
      resolutionLimited ||= elapsed < minimumBatchMs;
      block[id] = elapsed / repetitions;
    }
    blocks.push(block);
    send({ type: 'progress', completed: blocks.length, repetitions });
  }

  send({ type: 'complete', run: { blocks, repetitions, resolutionLimited } });
}

scope.onmessage = ({ data }: MessageEvent<TimingRequest>) => {
  try {
    measure(data);
  } catch (error) {
    send({
      type: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'No se pudo medir el ordenamiento.',
    });
  }
};
