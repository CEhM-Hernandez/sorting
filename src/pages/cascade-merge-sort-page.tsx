import { GitMerge } from 'lucide-react';
import {
  type SimulatorConfig,
  SortSimulator,
} from '@/components/sort-simulator';
import { Badge } from '@/components/ui/badge';
import { cascadeMergeExamples } from '@/lib/cascade-merge-listings';
import {
  type CascadeStep,
  cascadeExample,
  tapeNames,
  traceCascadeMergeSort,
} from '@/lib/cascade-merge-trace';
import { cn } from '@/lib/utils';

function CascadeTapes({ step }: { step: CascadeStep }) {
  return (
    <section className="mb-3 grid gap-2" aria-labelledby="cascade-tapes-title">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h3 id="cascade-tapes-title" className="text-sm font-semibold">
          Cintas y tramos
        </h3>
        <p className="text-xs text-muted-foreground">
          El gráfico lee los tramos en el orden A → D
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        {tapeNames.map((name, index) => {
          const content = step.tapes?.[index];
          const output = step.transfer?.output === index;
          const input = step.transfer?.inputs.includes(index);
          const position = step.order.indexOf(index);
          const role = output
            ? 'Recibe'
            : input
              ? 'Entrega'
              : position === 3
                ? 'Salida inicial'
                : `Entrada ${position + 1}`;
          const paddingRuns =
            content?.filter((run) => run.length === 0).length ?? 0;

          return (
            <div
              key={name}
              data-tape={name}
              data-role={role}
              className={cn(
                'min-w-0 rounded-md border bg-background p-2',
                output && 'border-primary/55',
                input && 'border-(--amber)/60',
              )}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                <span className="font-mono text-xs font-semibold">
                  Cinta {name}
                </span>
                <Badge
                  variant={output ? 'default' : 'outline'}
                  className="px-1.5 text-[10px]"
                >
                  {role}
                </Badge>
              </div>
              <ul className="flex min-h-5 flex-wrap items-start gap-1">
                {content?.map(
                  (run, index) =>
                    run.length > 0 && (
                      // biome-ignore lint/suspicious/noArrayIndexKey: The order and even identical repeated runs matter on a tape.
                      <li key={index} className="min-w-0">
                        <Badge
                          variant="secondary"
                          className="max-w-full px-1.5 font-mono text-[10px] whitespace-normal wrap-break-word"
                        >
                          [{run.join(', ')}]
                        </Badge>
                      </li>
                    ),
                )}
                {paddingRuns > 0 && (
                  <li>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      <span aria-hidden="true">∅ × {paddingRuns}</span>
                      <span className="sr-only">
                        {paddingRuns} tramos de relleno
                      </span>
                    </Badge>
                  </li>
                )}
                {!content?.length && (
                  <li className="text-xs text-muted-foreground">Sin tramos</li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
      {step.runs && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Tramos detectados:{' '}
          <code className="text-foreground">
            {step.runs.map((run) => `[${run.join(', ')}]`).join(' · ')}
          </code>
        </p>
      )}
    </section>
  );
}

const config = {
  title: 'Cascade Merge Sort',
  description:
    'Sigue los tramos ordenados mientras pasan por cuatro cintas y se mezclan hasta formar una sola lista.',
  icon: GitMerge,
  category: 'Ordenamiento por mezcla',
  code: cascadeMergeExamples,
  variables: [
    {
      name: 'totalTramos',
      description: 'Cantidad de tramos naturales al inicio',
    },
    { name: 'capacidad', description: 'Espacios calculados para las cintas' },
    { name: 'pasada', description: 'Pasada actual de la cascada' },
    {
      name: 'grupos',
      description: 'Cantidad de mezclas de tres vías en esta pasada',
    },
    { name: 'grupo', description: 'Índice de la mezcla de tres vías' },
  ],
  example: cascadeExample,
  range: { min: -99, max: 99 },
  randomMin: 10,
  trace: traceCascadeMergeSort,
  passLabel: 'Pasadas',
  passVariable: 'pasada',
  details: (step) => <CascadeTapes step={step} />,
  guide: {
    explanation:
      'Cascade Merge Sort es un método de ordenamiento externo. Aquí las cuatro cintas se simulan en memoria para ver cómo se mueven los tramos.',
    instructions: (
      <>
        <li>
          <strong>Detecta y reparte.</strong> Cada descenso del array inicia un
          tramo nuevo. Repartimos esos tramos entre tres cintas. Usamos tramos
          de relleno (∅) para ocupar los espacios sobrantes.
        </li>
        <li>
          <strong>Mezcla en cascada.</strong> Empieza con una mezcla de tres
          vías: combina el primer tramo de cada cinta tomando siempre el menor
          valor disponible. Al vaciarse una cinta, mezcla por dos vías; al
          final, copia los tramos que sobran. Cada paso de mezcla muestra el
          tramo completo que se escribió. El contador incluye los valores
          escritos en las cintas, también al copiar.
        </li>
        <li>
          <strong>Rota las cintas.</strong> La que quedó vacía se convierte en
          la primera salida de la siguiente pasada. Cuando quede un único tramo,
          el array está ordenado.
        </li>
      </>
    ),
  },
} satisfies SimulatorConfig<CascadeStep>;

export function CascadeMergeSortPage() {
  return <SortSimulator config={config} />;
}
