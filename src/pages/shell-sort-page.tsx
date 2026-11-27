import { ArrowDownWideNarrow } from 'lucide-react';
import {
  type SimulatorConfig,
  SortSimulator,
} from '@/components/sort-simulator';
import { exampleArray, traceShellSort } from '@/lib/shell-sort';
import { shellSortExamples } from '@/lib/sort-listings';
import type { SortStep } from '@/lib/sort-step';

const config = {
  title: 'Shell Sort',
  description:
    'Descubre cómo se ordena un array comparando elementos cada vez más cercanos.',
  icon: ArrowDownWideNarrow,
  category: 'Ordenamiento por comparación',
  code: shellSortExamples,
  variables: [
    { name: 'salto', description: 'Distancia entre índices' },
    { name: 'origen', description: 'Índice del valor actual' },
    { name: 'destino', description: 'Índice de inserción' },
    { name: 'valorActual', description: 'Valor guardado' },
  ],
  example: exampleArray,
  range: { min: -99, max: 99 },
  randomMin: 10,
  trace(input) {
    const { steps, gaps } = traceShellSort(input);
    return { steps, passes: gaps };
  },
  passLabel: 'Saltos',
  passVariable: 'salto',
  guide: {
    explanation:
      'Shell Sort ordena por inserción, primero a distancia y al final entre vecinos.',
    instructions: (
      <>
        <li>
          <strong>Elige un salto.</strong> <code>salto</code> empieza en la
          mitad del tamaño del array. Los índices separados por ese salto forman
          un grupo.
        </li>
        <li>
          <strong>Ordena cada grupo.</strong> Guarda el valor actual en{' '}
          <code>valorActual</code> y desplaza los valores mayores para abrirle
          espacio. Por eso puedes ver un valor repetido durante un
          desplazamiento.
        </li>
        <li>
          <strong>Reduce el salto.</strong> Repite con saltos cada vez más
          pequeños. Cuando <code>salto = 1</code>, la última pasada ordena el
          array completo.
        </li>
      </>
    ),
  },
  attribution: 'Donald Shell, 1959',
} satisfies SimulatorConfig<SortStep>;

export function ShellSortPage() {
  return <SortSimulator config={config} />;
}
