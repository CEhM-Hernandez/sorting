import { cascadeMergeSort } from './cascade-merge-sort';
import { radixSort } from './radix-sort';
import { shellSort } from './shell-sort';
import {
  type AlgorithmId,
  type ReplayMessage,
  type ReplayRequest,
  type SortFrame,
  sameSortedResult,
  sampleValues,
} from './sort-benchmark';

const scope = self as unknown as Pick<Worker, 'onmessage' | 'postMessage'>;
const integer = new Intl.NumberFormat('es-CO');
let prepared:
  | { algorithm: AlgorithmId; input: number[]; expected: number[] }
  | undefined;

function send(message: ReplayMessage) {
  scope.postMessage(message);
}

scope.onmessage = ({ data }: MessageEvent<ReplayRequest>) => {
  if (data.type === 'prepare') {
    const { input, algorithm } = data;
    const expected = input.slice().sort((left, right) => left - right);
    prepared = { algorithm, input, expected };
    send({ type: 'ready' });
    return;
  }

  if (prepared) {
    const work = prepared;
    prepared = undefined;
    const wait = data.startAt - (performance.timeOrigin + performance.now());
    setTimeout(() => recordReplay(work), Math.max(0, wait));
  }
};

function recordReplay({
  algorithm,
  input,
  expected,
}: NonNullable<typeof prepared>) {
  const frames: SortFrame[] = [
    {
      values: sampleValues(input.length, (index) => input[index]),
      label: 'Lista inicial',
    },
  ];
  let output: readonly number[];
  switch (algorithm) {
    case 'shell':
      output = shellSort(input, (gap, position) =>
        frames.push({
          values: sampleValues(input.length, (index) => input[index]),
          label: `Salto ${integer.format(gap)} · Avance hasta la posición ${integer.format(position)}`,
        }),
      );
      break;
    case 'radix':
      output = radixSort(input, (read, byte, placed) =>
        frames.push({
          values: sampleValues(input.length, read),
          label: `Byte ${byte} · ${integer.format(placed)} valores escritos`,
        }),
      );
      break;
    case 'cascade':
      output = cascadeMergeSort(input, (tapes, pass) => {
        // Display the nonempty runs in the current tape order.
        const runs = tapes.flat().filter((run) => run.length > 0);
        const values = runs.flat();
        frames.push({
          values: sampleValues(input.length, (index) => values[index]),
          label: `Pasada ${pass} · ${integer.format(runs.length)} ${runs.length === 1 ? 'tramo ordenado' : 'tramos ordenados'}`,
        });
      });
      break;
  }
  if (!sameSortedResult(output, expected)) {
    send({ type: 'invalid-output' });
    return;
  }

  frames.push({
    values: sampleValues(output.length, (index) => output[index]),
    label: 'Lista ordenada y verificada',
  });
  send({ type: 'done', frames });
}
