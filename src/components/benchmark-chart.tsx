import { ChartNoAxesColumnIncreasing, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  blockCount,
  minimumSeeds,
  summarizeTiming,
  type TimingRun,
} from '@/lib/benchmark-timing';
import { sortingAlgorithms } from '@/lib/sort-benchmark';

const chartConfig = Object.fromEntries(
  sortingAlgorithms.map(({ id, color }) => [id, { color }]),
) satisfies ChartConfig;

const time = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 3 });
const percent = new Intl.NumberFormat('es-CO', {
  style: 'percent',
  maximumFractionDigits: 1,
});
const axisTick = { fill: 'var(--muted-foreground)', fontSize: 11 };

function formatTime(value: unknown) {
  return typeof value === 'number' ? `${time.format(value)}\u00a0ms` : '';
}

export function BenchmarkChart({
  timing,
  history,
  measuring,
  completed,
  repetitions,
}: {
  timing: TimingRun | null;
  history: ReadonlyMap<number, TimingRun>;
  measuring: boolean;
  completed: number;
  repetitions: number;
}) {
  const [scope, setScope] = useState('list');
  const seedMeans = useMemo(() => {
    return [...history.values()].flatMap((run) => {
      if (run.resolutionLimited) return [];
      const summary = summarizeTiming(run.blocks, false);
      return summary ? [summary.mean] : [];
    });
  }, [history]);
  const grouped = scope === 'all' && seedMeans.length > 1;
  const summary = grouped
    ? summarizeTiming(seedMeans)
    : timing && summarizeTiming(timing.blocks, !timing.resolutionLimited);
  const winner = summary?.winner;
  const winnerName = sortingAlgorithms.find(
    ({ id }) => id === winner?.id,
  )?.name;
  const rivalName = sortingAlgorithms.find(
    ({ id }) => id === winner?.comparedTo,
  )?.name;

  const data = sortingAlgorithms.map(({ id, name }) => {
    return {
      id,
      name,
      label: id === 'cascade' ? 'Cascade' : name,
      sortMs: summary?.mean[id] ?? null,
      medianMs: summary?.median[id] ?? null,
      fill: `var(--color-${id})`,
    };
  });

  return (
    <Card
      role="region"
      aria-labelledby="benchmark-chart-title"
      className="mt-3 min-w-0 gap-4 p-4 shadow-none sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="heading-label">
          <span className="panel-icon violet-icon">
            <ChartNoAxesColumnIncreasing size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 id="benchmark-chart-title" className="benchmark-heading">
              Rendimiento por algoritmo
            </h2>
            <p>
              Tiempo medio por ordenamiento completo (ms). Una barra más baja
              indica menos tiempo.
            </p>
          </div>
        </div>
        {seedMeans.length > 1 && (
          <Select value={scope} onValueChange={setScope} disabled={measuring}>
            <SelectTrigger aria-label="Ámbito de medición">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="list">Esta lista</SelectItem>
              <SelectItem value="all">
                {seedMeans.length} semillas válidas
              </SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {measuring && (
        <div className="grid gap-2">
          <Progress
            aria-label="Bloques medidos"
            value={(completed / blockCount) * 100}
          />
          <p className="text-xs text-muted-foreground">
            {repetitions
              ? `${completed} de ${blockCount} bloques · ${repetitions} ordenamientos por algoritmo y bloque`
              : 'Calentando el motor y calibrando la duración de los lotes…'}
          </p>
        </div>
      )}

      <div className="relative min-w-0 overflow-clip rounded-lg border bg-background">
        {summary && !measuring ? (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-56 w-full min-w-0 sm:h-64"
          >
            <BarChart
              accessibilityLayer
              data={data}
              margin={{ top: 26, right: 10, bottom: 4, left: 0 }}
            >
              <CartesianGrid vertical={false} />
              <YAxis
                domain={[0, 'auto']}
                tickCount={5}
                width={55}
                tick={axisTick}
                tickFormatter={formatTime}
                tickLine={false}
                axisLine={false}
              />
              <XAxis
                dataKey="label"
                interval={0}
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, _name, item) => (
                      <div className="grid gap-1">
                        <span className="font-medium">{item.payload.name}</span>
                        <span className="font-mono tabular-nums">
                          Media: {formatTime(value)} · Mediana:{' '}
                          {formatTime(item.payload.medianMs)}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="sortMs"
                name="Tiempo medio"
                radius={[5, 5, 0, 0]}
                maxBarSize={82}
                animationDuration={160}
                animationEasing="ease-out"
              >
                <LabelList
                  dataKey="sortMs"
                  position="top"
                  offset={8}
                  formatter={formatTime}
                  className="fill-foreground font-mono text-[11px]"
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="grid h-56 place-content-center gap-2 px-4 text-center text-sm text-muted-foreground sm:h-64">
            <ChartNoAxesColumnIncreasing
              className="mx-auto size-7 text-muted-foreground"
              aria-hidden="true"
            />
            <p>
              {measuring
                ? 'Los resultados aparecen al completar todos los bloques.'
                : 'Inicia la prueba para comparar los tiempos.'}
            </p>
          </div>
        )}
      </div>
      {summary && !measuring && (
        <>
          <div className="grid gap-2 sm:grid-cols-3">
            {data.map(({ id, name, sortMs, medianMs }) => (
              <div
                key={id}
                className="rounded-lg border bg-background px-3 py-2"
              >
                <p className="flex items-center gap-2 text-sm font-medium">
                  {name}
                  {winner?.id === id && (
                    <Trophy
                      size={14}
                      className="text-primary"
                      aria-hidden="true"
                    />
                  )}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  Media: {formatTime(sortMs)} · Mediana: {formatTime(medianMs)}
                </p>
              </div>
            ))}
          </div>
          <div className="grid gap-2 rounded-lg border bg-background px-3 py-3">
            <Badge variant={winner ? 'default' : 'secondary'}>
              {winner ? `Ganador: ${winnerName}` : 'Sin diferencia concluyente'}
            </Badge>
            {winner && (
              <p className="text-sm">
                {winnerName} tardó {percent.format(winner.advantage)} menos que{' '}
                {rivalName} en promedio.
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground">
              {grouped
                ? `Cada una de las ${seedMeans.length} semillas válidas pesa lo mismo. La mediana se calcula sobre las medias por semilla.`
                : `${blockCount} bloques · ${timing?.repetitions} ordenamientos por algoritmo y bloque.`}
              {grouped && seedMeans.length < minimumSeeds
                ? ` Se necesitan al menos ${minimumSeeds} semillas válidas para declarar un ganador global.`
                : !grouped && timing?.resolutionLimited
                  ? ' Al menos un lote fue demasiado breve para una comparación concluyente.'
                  : ' Solo se marca un ganador si la ventaja supera el 3 % frente a ambos rivales al considerar la variación de las mediciones.'}
            </p>
          </div>
        </>
      )}
    </Card>
  );
}
