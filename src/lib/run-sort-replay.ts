import {
  type AlgorithmId,
  type ReplayMessage,
  type ReplayRequest,
  type SortFrame,
  sortingAlgorithms,
} from './sort-benchmark';

export function runSortReplay(
  input: number[],
  signal: AbortSignal,
  callbacks: {
    onResult: (algorithm: AlgorithmId, frames: SortFrame[]) => void;
    onComplete: () => void;
    onError: (message: string) => void;
  },
) {
  if (signal.aborted) return;

  const workers: Worker[] = [];
  let ready = 0;
  let finished = 0;
  let stopped = false;

  function stop() {
    stopped = true;
    window.clearTimeout(timeout);
    signal.removeEventListener('abort', stop);
    for (const worker of workers) worker.terminate();
  }

  function fail(message: string) {
    if (stopped) return;
    stop();
    callbacks.onError(message);
  }

  const timeout = window.setTimeout(
    () =>
      fail('La prueba superó el tiempo de espera. Puedes volver a intentarlo.'),
    120_000,
  );
  signal.addEventListener('abort', stop, { once: true });

  try {
    for (const { id, name } of sortingAlgorithms) {
      const worker = new Worker(
        new URL('./sort-replay.worker.ts', import.meta.url),
        {
          type: 'module',
          name: id,
        },
      );
      workers.push(worker);
      worker.onerror = () => fail(`No se pudo completar la prueba de ${name}.`);
      worker.onmessageerror = () =>
        fail(`No se pudo leer el resultado de ${name}.`);
      worker.onmessage = ({ data }: MessageEvent<ReplayMessage>) => {
        if (stopped) return;

        if (data.type === 'ready') {
          if (++ready === sortingAlgorithms.length) {
            const request: ReplayRequest = {
              type: 'start',
              startAt: performance.timeOrigin + performance.now() + 40,
            };
            for (const preparedWorker of workers)
              preparedWorker.postMessage(request);
          }
          return;
        }

        if (data.type === 'invalid-output') {
          fail(`${name} devolvió un resultado incorrecto.`);
          return;
        }

        callbacks.onResult(id, data.frames);
        if (++finished === sortingAlgorithms.length) {
          stop();
          callbacks.onComplete();
        }
      };
      const request: ReplayRequest = {
        type: 'prepare',
        algorithm: id,
        input,
      };
      worker.postMessage(request);
    }
  } catch {
    fail('No se pudieron iniciar los procesos de la prueba en este navegador.');
  }
}
