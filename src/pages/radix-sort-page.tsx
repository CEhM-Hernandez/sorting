import { Binary } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import {
  type SimulatorConfig,
  SortSimulator,
} from '@/components/sort-simulator';
import { Badge } from '@/components/ui/badge';
import {
  type RadixStep,
  radixExample,
  radixPlaceName,
  traceRadixSort,
} from '@/lib/radix-sort-trace';
import { radixSortExamples } from '@/lib/sort-listings';
import { cn } from '@/lib/utils';

const digits = Array.from({ length: 10 }, (_, digit) => digit);

function RadixBuckets({ step }: { step: RadixStep }) {
  const activeValues = useRef<HTMLDivElement>(null);
  const digit = step.variables.digito;
  const activeBucket = digit === undefined ? undefined : step.buckets?.[digit];

  useLayoutEffect(() => {
    const list = activeValues.current;
    if (list && activeBucket) list.scrollTop = list.scrollHeight;
  }, [activeBucket]);

  return (
    <section className="mb-3 grid gap-2" aria-labelledby="radix-buckets-title">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h3 id="radix-buckets-title" className="text-sm font-semibold">
          Cubetas por dígito
        </h3>
        <p className="text-xs text-muted-foreground">Se recogen del 0 al 9</p>
      </div>
      <ol className="grid grid-cols-5 gap-1.5 min-[1200px]:grid-cols-10">
        {digits.map((number) => {
          const values = step.buckets?.[number];
          const active = number === digit;
          return (
            <li
              key={number}
              className={cn(
                'grid min-w-0 justify-items-center gap-1 rounded-md border bg-background px-0.5 py-1.5',
                active && 'border-primary/55',
              )}
              aria-current={active ? 'step' : undefined}
            >
              <Badge
                variant={active ? 'default' : 'outline'}
                className="font-mono"
              >
                <span className="sr-only">Cubeta </span>
                {number}
              </Badge>
              <div
                ref={active ? activeValues : undefined}
                className="flex h-12 w-full flex-wrap content-start justify-center gap-0.5 overflow-y-auto"
              >
                {values?.length ? (
                  values.map((value, index) => (
                    <Badge
                      // biome-ignore lint/suspicious/noArrayIndexKey: Values, including duplicates, retain their position in the bucket.
                      key={index}
                      variant="secondary"
                      className="px-1 font-mono text-[10px]"
                    >
                      {value}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">
                    <span className="sr-only">Vacía</span>
                    <span aria-hidden="true">—</span>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const config = {
  title: 'Radix Sort',
  description:
    'Ordena por unidades, decenas y centenas. Sigue cada valor mientras entra en su cubeta y vuelve al array.',
  icon: Binary,
  category: 'Ordenamiento por dígitos',
  code: radixSortExamples,
  variables: [
    { name: 'maximo', description: 'Mayor valor del array' },
    { name: 'posicion', description: 'Potencia de 10 de la pasada' },
    { name: 'valor', description: 'Valor actual' },
    { name: 'digito', description: 'Cubeta activa' },
    { name: 'destino', description: 'Índice de escritura' },
  ],
  example: radixExample,
  range: { min: 0, max: 999 },
  randomMin: 1,
  trace: traceRadixSort,
  passLabel: 'Pasadas',
  passVariable: 'posicion',
  formatPass: radixPlaceName,
  details: (step) => <RadixBuckets step={step} />,
  guide: {
    explanation:
      'Radix Sort LSD ordena por dígitos, desde el menos significativo (unidades) hasta el más significativo.',
    instructions: (
      <>
        <li>
          <strong>Lee un dígito.</strong> Por ejemplo, 275 tiene un 5 en las
          unidades, un 7 en las decenas y un 2 en las centenas. Los dígitos que
          faltan se leen como 0.
        </li>
        <li>
          <strong>Reparte y recoge.</strong> Coloca cada valor al final de su
          cubeta. Luego recoge las cubetas del 0 al 9 sin alterar el orden
          dentro de cada una: así se conserva el trabajo de la pasada anterior.
        </li>
        <li>
          <strong>Pasa al siguiente dígito.</strong> Multiplica{' '}
          <code>posicion</code> por 10 y repite mientras no supere{' '}
          <code>maximo</code>. Este simulador usa base 10; el comparador usa la
          variante por bytes (base 256).
        </li>
      </>
    ),
  },
} satisfies SimulatorConfig<RadixStep>;

export function RadixSortPage() {
  return <SortSimulator config={config} />;
}
