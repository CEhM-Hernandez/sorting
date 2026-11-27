import type {
  TimingMessage,
  TimingRequest,
  TimingRun,
} from './benchmark-timing';

export function runSortTiming(
  request: TimingRequest,
  signal: AbortSignal,
  callbacks: {
    onProgress: (completed: number, repetitions: number) => void;
    onComplete: (run: TimingRun) => void;
    onError: (message: string) => void;
  },
) {
  if (signal.aborted) return;

  let worker: Worker | undefined;
  let stopped = false;

  function stop() {
    stopped = true;
    window.clearTimeout(timeout);
    signal.removeEventListener('abort', stop);
    worker?.terminate();
  }

  function fail(message: string) {
    if (stopped) return;
    stop();
    callbacks.onError(message);
  }

  const timeout = window.setTimeout(
    () =>
      fail(
        'La medición superó el tiempo de espera. Puedes volver a intentarlo.',
      ),
    120_000,
  );
  signal.addEventListener('abort', stop, { once: true });

  try {
    worker = new Worker(new URL('./sort-timing.worker.ts', import.meta.url), {
      type: 'module',
      name: 'sort-timing',
    });
    worker.onerror = () =>
      fail('No se pudo completar la medición en este navegador.');
    worker.onmessageerror = () =>
      fail('No se pudo leer el resultado de la medición.');
    worker.onmessage = ({ data }: MessageEvent<TimingMessage>) => {
      if (stopped) return;

      if (data.type === 'progress') {
        callbacks.onProgress(data.completed, data.repetitions);
      } else if (data.type === 'error') {
        fail(data.message);
      } else {
        stop();
        callbacks.onComplete(data.run);
      }
    };
    worker.postMessage(request);
  } catch {
    fail('No se pudo iniciar la medición en este navegador.');
  }
}
