import {
  distributeRuns,
  expandCapacities,
  mergeRuns,
  naturalRuns,
  type Run,
} from './cascade-merge-sort';
import type { SortStep } from './sort-step';

export const cascadeExample = [64, 25, 12, 34, 90, 56, 48, 9];
export const tapeNames = ['A', 'B', 'C', 'D'] as const;

// Executable steps are shared by the trace and all three code listings.
export const cascadeStepCode = {
  start: 'function cascadeMergeSort(valores: number[]) {',
  findRuns: '  const tramos = detectarTramos(valores);',
  countRuns: '  const totalTramos = tramos.length;',
  initializeCapacity: '  let capacidades = [1, 0, 0];',
  countCapacity:
    '  let capacidad = capacidades.reduce((suma, n) => suma + n, 0);',
  checkCapacity: '  while (capacidad < totalTramos) {',
  expandCapacity: '    capacidades = ampliarCapacidades(capacidades);',
  updateCapacity:
    '    capacidad = capacidades.reduce((suma, n) => suma + n, 0);',
  endCapacity: '  }',
  distribute:
    '  let [primera, segunda, tercera] = repartirTramos(tramos, capacidades);',
  initializeOutput: '  let cuarta: number[][] = [];',
  initializePass: '  let pasada = 0;',
  checkPass: '  while (segunda.length > 0) {',
  nextPass: '    pasada++;',
  countGroups: '    const grupos = tercera.length;',
  checkThree: '    for (let grupo = 0; grupo < grupos; grupo++) {',
  mergeThree:
    '      cuarta.push(mezclar([primera.shift()!, segunda.shift()!, tercera.shift()!]));',
  endThree: '    }',
  checkTwo: '    while (segunda.length > 0) {',
  mergeTwo:
    '      tercera.push(mezclar([primera.shift()!, segunda.shift()!]));',
  endTwo: '    }',
  checkCopy: '    while (primera.length > 0) {',
  copy: '      segunda.push(primera.shift()!);',
  endCopy: '    }',
  rotate:
    '    [primera, segunda, tercera, cuarta] = [cuarta, tercera, segunda, primera];',
  endPass: '  }',
  finish: '  return primera[0];',
  closeFunction: '}',
} as const;

type Line = keyof typeof cascadeStepCode;
type Frame = Pick<SortStep, 'title' | 'description' | 'marks'> & { line: Line };
type CascadeVariables = {
  totalTramos?: number;
  capacidad?: number;
  pasada?: number;
  grupos?: number;
  grupo?: number;
};
type Transfer = { inputs: readonly number[]; output: number };
export type CascadeStep = SortStep &
  Frame & {
    variables: CascadeVariables;
    runs?: readonly Run[];
    tapes?: readonly (readonly Run[])[];
    order: readonly number[];
    transfer?: Transfer;
  };

export function traceCascadeMergeSort(input: readonly number[]) {
  const steps: CascadeStep[] = [];
  const passes: number[] = [];
  let array = [...input];
  let order = [0, 1, 2, 3];
  let tapes: (readonly Run[])[] | undefined;
  let runs: Run[] | undefined;
  let comparisons = 0;
  let writes = 0;
  let variables: CascadeVariables = {};

  function record(frame: Frame, transfer?: Transfer) {
    steps.push({
      ...frame,
      array,
      variables,
      comparisons,
      writes,
      runs,
      tapes,
      order,
      transfer,
    });
  }

  function setVariables(updated: CascadeVariables) {
    variables = { ...variables, ...updated };
  }

  record({
    line: 'start',
    title: 'Ordenaremos por tramos',
    description:
      'Pulsa Siguiente para detectar tramos que ya están ordenados y combinarlos entre cuatro cintas.',
  });

  const initialRuns = naturalRuns(input);
  runs = initialRuns;
  comparisons += Math.max(input.length - 1, 0);
  record({
    line: 'findRuns',
    title: 'Detectamos los tramos naturales',
    description:
      'Leemos de izquierda a derecha. Si un valor es menor que el anterior, comienza un tramo nuevo.',
  });

  const totalTramos = initialRuns.length;
  setVariables({ totalTramos });
  record({
    line: 'countRuns',
    title: `${totalTramos} ${totalTramos === 1 ? 'tramo detectado' : 'tramos detectados'}`,
    description: 'Cada tramo ya está ordenado. Falta combinarlos en uno solo.',
  });

  let capacities = [1, 0, 0];
  record({
    line: 'initializeCapacity',
    title: 'Calculamos la capacidad desde el final',
    description: 'Partimos del objetivo: un solo tramo ordenado en una cinta.',
  });

  let capacity = 1;
  setVariables({ capacidad: capacity });
  record({
    line: 'countCapacity',
    title: 'Sumamos los espacios de las tres cintas',
    description: `La distribución ${capacities.join(' / ')} admite ${capacity} tramo.`,
  });

  while (true) {
    const needsMore = capacity < totalTramos;
    record({
      line: 'checkCapacity',
      title: needsMore
        ? 'Aún no caben todos los tramos'
        : 'Ya tenemos una distribución válida',
      description: `${capacity} espacios para ${totalTramos} tramos. ${needsMore ? 'Calculamos el nivel anterior de la cascada.' : 'Los espacios sobrantes se rellenan con tramos vacíos.'}`,
    });
    if (!needsMore) break;

    capacities = expandCapacities(capacities);
    record({
      line: 'expandCapacity',
      title: `Nueva distribución: ${capacities.join(' / ')}`,
      description:
        'Asignamos a las cintas las sumas necesarias para preparar las mezclas de tres y dos vías.',
    });
    capacity = capacities.reduce((sum, value) => sum + value, 0);
    setVariables({ capacidad: capacity });
    record({
      line: 'updateCapacity',
      title: `Hay ${capacity} espacios`,
      description: 'Comprobamos de nuevo si ya caben todos los tramos.',
    });
  }

  const distributed = distributeRuns(initialRuns, capacities);
  let currentTapes: (readonly Run[])[] = [...distributed, []];
  tapes = currentTapes;
  runs = undefined;
  record({
    line: 'distribute',
    title: 'Repartimos los tramos entre A, B y C',
    description: `La capacidad por cinta es ${capacities.join(' / ')}. Los tramos de relleno no contienen valores.`,
  });
  record({
    line: 'initializeOutput',
    title: 'La cuarta cinta arranca vacía',
    description: 'La cinta D recibirá los primeros tramos mezclados.',
  });

  let pass = 0;
  setVariables({ pasada: pass });
  record({
    line: 'initializePass',
    title: 'La cascada está lista',
    description:
      'En cada pasada mezclaremos primero por tres vías, luego por dos y finalmente copiaremos lo que sobra.',
  });

  function transfer(inputs: readonly number[], output: number, frame: Frame) {
    const group = inputs.map((tape) => currentTapes[tape][0]);
    const result = mergeRuns(group, () => comparisons++);
    currentTapes = currentTapes.map((content, tape) => {
      if (tape === output) return [...content, result];
      return inputs.includes(tape) ? content.slice(1) : content;
    });
    tapes = currentTapes;

    if (result.length > 0) {
      array = currentTapes.flat(2);
      writes += result.length;
      const end = currentTapes.slice(0, output + 1).flat(2).length;
      frame.marks = {
        indices: result.map((_, index) => end - result.length + index),
        kind: 'write',
      };
    }
    record(
      {
        ...frame,
        description:
          result.length > 0
            ? `${frame.description} ${group.map((run) => (run.length ? `[${run.join(', ')}]` : '∅')).join(' + ')} → [${result.join(', ')}].`
            : 'Los tramos de entrada son de relleno. Se transfiere un tramo vacío y el array no cambia.',
      },
      { inputs, output },
    );
  }

  while (true) {
    const [first, second, third, fourth] = order;
    const hasMore = currentTapes[second].length > 0;
    record({
      line: 'checkPass',
      title: hasMore ? 'Quedan tramos por mezclar' : 'Terminamos las mezclas',
      description: hasMore
        ? `La segunda cinta de esta pasada (${tapeNames[second]}) todavía tiene tramos.`
        : `La cinta ${tapeNames[first]} contiene el único tramo final.`,
    });
    if (!hasMore) break;

    pass++;
    passes.push(pass);
    setVariables({ pasada: pass });
    record({
      line: 'nextPass',
      title: `Pasada ${pass}`,
      description: `Las cintas ${tapeNames[first]}, ${tapeNames[second]} y ${tapeNames[third]} aportan tramos; ${tapeNames[fourth]} recibe la primera mezcla.`,
    });

    const groups = currentTapes[third].length;
    setVariables({ grupos: groups });
    record({
      line: 'countGroups',
      title: `La mezcla de tres vías tiene ${groups} ${groups === 1 ? 'grupo' : 'grupos'}`,
      description: `La cinta ${tapeNames[third]} limita cuántos grupos de tres tramos se pueden formar.`,
    });

    for (let group = 0; group <= groups; group++) {
      setVariables({ grupo: group });
      record({
        line: 'checkThree',
        title:
          group < groups
            ? `Grupo ${group + 1} de ${groups}`
            : 'Terminó la fase de tres vías',
        description:
          group < groups
            ? 'Tomaremos el primer tramo de cada cinta de entrada.'
            : `La cinta ${tapeNames[third]} quedó libre para recibir la mezcla de dos vías.`,
      });
      if (group === groups) break;

      transfer([first, second, third], fourth, {
        line: 'mergeThree',
        title: `Mezcla de tres vías → cinta ${tapeNames[fourth]}`,
        description:
          'Mezclamos los primeros tres tramos, tomando siempre el menor valor disponible.',
      });
    }

    setVariables({ grupo: undefined });
    while (true) {
      const remaining = currentTapes[second].length > 0;
      record({
        line: 'checkTwo',
        title: remaining
          ? 'Todavía podemos mezclar por dos vías'
          : 'Terminó la fase de dos vías',
        description: remaining
          ? `Quedan tramos en ${tapeNames[first]} y ${tapeNames[second]}.`
          : `La cinta ${tapeNames[second]} quedó libre para recibir los tramos sobrantes.`,
      });
      if (!remaining) break;

      transfer([first, second], third, {
        line: 'mergeTwo',
        title: `Mezcla de dos vías → cinta ${tapeNames[third]}`,
        description:
          'Combinamos dos tramos ya ordenados, tomando siempre el menor valor disponible.',
      });
    }

    while (true) {
      const remaining = currentTapes[first].length > 0;
      record({
        line: 'checkCopy',
        title: remaining
          ? 'Quedan tramos para copiar'
          : 'Terminó la fase de copia',
        description: remaining
          ? `Solo quedan tramos de entrada en ${tapeNames[first]}. Podemos copiarlos sin compararlos.`
          : `La cinta ${tapeNames[first]} queda vacía y será la próxima salida.`,
      });
      if (!remaining) break;

      transfer([first], second, {
        line: 'copy',
        title: `Copiamos un tramo → cinta ${tapeNames[second]}`,
        description:
          'El tramo ya está ordenado, así que pasa completo a la cinta de destino.',
      });
    }

    order = [fourth, third, second, first];
    record({
      line: 'rotate',
      title: 'Rotamos los papeles de las cintas',
      description: `Nuevo orden: ${order.map((tape) => tapeNames[tape]).join(' → ')}. La última cinta queda como salida inicial de la próxima pasada.`,
    });
    setVariables({ grupos: undefined });
  }

  record({
    line: 'finish',
    title: '¡Array ordenado!',
    description: `Todos los valores están en el tramo final de la cinta ${tapeNames[order[0]]}.`,
  });
  return { steps, passes };
}
