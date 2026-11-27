import {
  ChartNoAxesColumnIncreasing,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import {
  maximumValue,
  type ReplayResults,
  sortingAlgorithms,
} from '@/lib/sort-benchmark';

const playbackSteps = 96;
const intervalMs = 8_000 / playbackSteps;
const scaleLabel = maximumValue.toLocaleString('es-CO');

function SamplePlot({ values, color }: { values: Uint32Array; color: string }) {
  return (
    <div className="relative h-36 overflow-hidden rounded-lg border bg-background sm:h-44">
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col justify-evenly px-2"
      >
        <span className="border-t border-border/50" />
        <span className="border-t border-border/50" />
        <span className="border-t border-border/50" />
      </div>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${values.length} 100`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        fill={color}
      >
        {Array.from(values, (value, index) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: Each rectangle represents a fixed sampled position.
            key={index}
            x={index + 0.09}
            y={0}
            width={0.82}
            height={100}
            className="[transform-box:fill-box] origin-bottom motion-safe:transition-transform motion-safe:duration-100"
            style={{ transform: `scaleY(${value / maximumValue})` }}
          />
        ))}
      </svg>
    </div>
  );
}

export function BenchmarkReplay({
  initial,
  results,
  ready,
}: {
  initial: Uint32Array;
  results: ReplayResults;
  ready: boolean;
}) {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(ready);
  const finished = position === playbackSteps;
  const advancing = playing && !finished;
  const progress = Math.round((position / playbackSteps) * 100);

  useEffect(() => {
    if (!advancing) return;

    const timer = window.setInterval(() => {
      setPosition((current) => Math.min(current + 1, playbackSteps));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [advancing]);

  function togglePlayback() {
    if (finished) setPosition(0);
    setPlaying(finished || !playing);
  }

  return (
    <section
      className="mt-4 grid gap-3"
      aria-labelledby="benchmark-replay-title"
    >
      <Card className="sticky top-2 z-10 gap-3 p-4 shadow-none sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="heading-label">
            <span className="panel-icon violet-icon">
              <ChartNoAxesColumnIncreasing size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="benchmark-replay-title" className="benchmark-heading">
                Así se ordena la lista
              </h2>
              <p>
                {initial.length} posiciones repartidas por todo el array ·
                Escala compartida: 0–{scaleLabel}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={!ready}
            onClick={togglePlayback}
          >
            {advancing ? <Pause /> : finished ? <RotateCcw /> : <Play />}
            {advancing
              ? 'Pausar'
              : finished
                ? 'Repetir animación'
                : 'Reproducir'}
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <Slider
            className="h-6"
            disabled={!ready}
            max={playbackSteps}
            value={[position]}
            onValueChange={([next]) => {
              setPlaying(false);
              setPosition(next);
            }}
            aria-label="Posición de la reproducción"
            aria-valuetext={`${progress} % de la reproducción`}
          />
          <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground">
            {progress} %
          </span>
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        {sortingAlgorithms.map(({ id, name, method, color }) => {
          const result = results[id];
          const frames = ready ? result : undefined;
          const frame =
            frames?.[
              Math.floor((position / playbackSteps) * (frames.length - 1))
            ];
          return (
            <Card key={id} className="min-w-0 gap-3 p-4 shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="benchmark-heading">{name}</h3>
                {result && <Badge>Verificado</Badge>}
              </div>
              <p className="-mt-2 text-xs text-muted-foreground">{method}</p>
              <figure aria-label={`Muestra del ordenamiento de ${name}`}>
                <SamplePlot values={frame?.values ?? initial} color={color} />
                <figcaption className="mt-2 min-h-10 text-xs leading-relaxed text-muted-foreground">
                  {frame?.label ?? 'Lista inicial'}
                </figcaption>
              </figure>
            </Card>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Los tres gráficos reproducen estados reales a un ritmo visual común. En
        Radix Sort, los huecos son posiciones de salida aún sin escribir para el
        byte actual. La duración de la animación no es el tiempo de
        ordenamiento.
      </p>
    </section>
  );
}
