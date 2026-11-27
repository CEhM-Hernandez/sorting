import {
  CircleAlert,
  Database,
  Play,
  Shuffle,
  Square,
  Timer,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { BenchmarkChart } from '@/components/benchmark-chart';
import { BenchmarkReplay } from '@/components/benchmark-replay';
import { SiteHeader } from '@/components/site-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TimingRun } from '@/lib/benchmark-timing';
import { runSortReplay } from '@/lib/run-sort-replay';
import { runSortTiming } from '@/lib/run-sort-timing';
import {
  createBenchmarkInput,
  inputSize,
  maximumSeed,
  newBenchmarkSeed,
  type ReplayResults,
  sampleValues,
} from '@/lib/sort-benchmark';

const integer = new Intl.NumberFormat('es-CO');
const sizeLabel = integer.format(inputSize);

const statusLabels = {
  idle: 'Lista preparada',
  preparing: 'Preparando la medición de rendimiento…',
  measuring: 'Midiendo un algoritmo a la vez…',
  visualizing: 'Medición terminada. Capturando la animación en paralelo…',
  complete: 'Los tres ordenamientos se verificaron',
  cancelled: 'Prueba cancelada',
  error: 'Prueba interrumpida',
};

export default function ComparatorPage() {
  const [seed, setSeed] = useState(newBenchmarkSeed);
  const [seedDraft, setSeedDraft] = useState(() => String(seed));
  const [seedError, setSeedError] = useState(false);
  const input = useMemo(() => createBenchmarkInput(seed), [seed]);
  const [status, setStatus] = useState<keyof typeof statusLabels>('idle');
  const [results, setResults] = useState<ReplayResults>({});
  const [timing, setTiming] = useState<TimingRun | null>(null);
  const [history, setHistory] = useState(() => new Map<number, TimingRun>());
  const [progress, setProgress] = useState({ completed: 0, repetitions: 0 });
  const [error, setError] = useState('');
  const activeRun = useRef<AbortController | null>(null);
  const measuring = status === 'preparing' || status === 'measuring';
  const working = measuring || status === 'visualizing';
  const complete = status === 'complete';
  const initial = useMemo(
    () => sampleValues(input.length, (index) => input[index]),
    [input],
  );

  useEffect(() => () => activeRun.current?.abort(), []);

  function start() {
    if (activeRun.current) return;

    const controller = new AbortController();
    activeRun.current = controller;
    setResults({});
    setTiming(null);
    setProgress({ completed: 0, repetitions: 0 });
    setError('');
    setStatus('preparing');

    function fail(message: string) {
      activeRun.current = null;
      setError(message);
      setStatus('error');
    }

    runSortTiming({ input, seed }, controller.signal, {
      onProgress: (completed, repetitions) => {
        setProgress({ completed, repetitions });
        setStatus('measuring');
      },
      onComplete: (run) => {
        setTiming(run);
        setHistory((previous) => new Map(previous).set(seed, run));
        setStatus('visualizing');

        runSortReplay(input, controller.signal, {
          onResult: (id, frames) =>
            setResults((previous) => ({ ...previous, [id]: frames })),
          onComplete: () => {
            activeRun.current = null;
            setStatus('complete');
          },
          onError: fail,
        });
      },
      onError: fail,
    });
  }

  function cancel() {
    activeRun.current?.abort();
    activeRun.current = null;
    setStatus('cancelled');
  }

  function changeSeed(next: number) {
    setSeedDraft(String(next));
    setSeedError(false);
    if (seed === next) return;

    setSeed(next);
    setResults({});
    setTiming(null);
    setError('');
    setStatus('idle');
  }

  function loadSeed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = seedDraft.trim();
    const next = Number(text);
    if (!/^\d+$/.test(text) || next > maximumSeed) {
      setSeedError(true);
      return;
    }
    changeSeed(next);
  }

  return (
    <>
      <SiteHeader />
      <main className="page-width pb-10">
        <section className="intro" aria-labelledby="comparator-title">
          <div>
            <p className="eyebrow">
              <span /> PRUEBA DE ESTRÉS
            </p>
            <h1 id="comparator-title">
              Comparador<span className="title-accent">.</span>
            </h1>
            <p className="intro-copy">
              Compara Shell Sort, Radix Sort y Cascade Merge Sort sobre la misma
              lista y observa cómo la ordenan.
            </p>
          </div>
          <Badge variant="outline" className="algorithm-tag">
            <Timer size={15} /> Medición por bloques
          </Badge>
        </section>

        <Card className="gap-4 p-4 shadow-none sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="heading-label">
              <span className="panel-icon mint-icon">
                <Database size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="benchmark-heading">Lista compartida</h2>
                <p>{sizeLabel} enteros positivos aleatorios</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => changeSeed(newBenchmarkSeed())}
                disabled={working}
              >
                <Shuffle /> Nueva lista
              </Button>
              {working ? (
                <Button variant="outline" onClick={cancel}>
                  <Square /> Cancelar
                </Button>
              ) : (
                <Button onClick={start}>
                  <Play /> Iniciar prueba
                </Button>
              )}
            </div>
          </div>
          <form className="grid gap-1.5" onSubmit={loadSeed}>
            <div className="flex flex-wrap items-center gap-2">
              <Label htmlFor="benchmark-seed">Semilla</Label>
              <Input
                id="benchmark-seed"
                inputMode="numeric"
                className="h-8 w-36 font-mono"
                value={seedDraft}
                disabled={working}
                aria-invalid={seedError}
                aria-describedby="benchmark-seed-hint"
                onChange={(event) => {
                  setSeedDraft(event.target.value);
                  setSeedError(false);
                }}
              />
              <Button
                variant="outline"
                size="sm"
                type="submit"
                disabled={working || seedDraft === String(seed)}
              >
                Cargar semilla
              </Button>
            </div>
            <p
              id="benchmark-seed-hint"
              className="text-xs text-muted-foreground"
            >
              {seedError
                ? `Introduce un entero de 0 a ${integer.format(maximumSeed)}.`
                : `Semilla activa: ${seed}. Cargar la misma semilla reproduce exactamente la lista.`}
            </p>
          </form>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Primeros 12:</span>
            {input.slice(0, 12).map((value, index) => (
              <Badge
                // biome-ignore lint/suspicious/noArrayIndexKey: Each badge is a fixed preview position.
                key={index}
                variant="secondary"
                className="font-mono tabular-nums"
              >
                {value}
              </Badge>
            ))}
          </div>
        </Card>

        <p className="mt-4 text-sm text-muted-foreground" role="status">
          {statusLabels[status]}
        </p>
        {error && (
          <Alert variant="destructive" className="mt-3">
            <CircleAlert />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <BenchmarkChart
          timing={timing}
          history={history}
          measuring={measuring}
          completed={progress.completed}
          repetitions={progress.repetitions}
        />
        <BenchmarkReplay
          key={complete ? 'verified' : 'initial'}
          initial={initial}
          results={results}
          ready={complete}
        />

        <p className="mt-4 max-w-4xl text-xs leading-relaxed text-muted-foreground">
          El benchmark excluye el calentamiento, la preparación de las copias,
          la verificación y la animación. La comparación entre semillas usa la
          última medición de cada semilla en esta visita. Los resultados
          corresponden a estas listas y a este navegador. Cascade Merge Sort
          simula cuatro cintas en memoria.
        </p>
      </main>
    </>
  );
}
