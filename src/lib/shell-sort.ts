export const exampleArray = [64, 34, 25, 72, 12, 48, 90, 56];

function halveGap(gap: number) {
  return Math.floor(gap / 2);
}

export function shellSort(
  values: number[],
  onCheckpoint?: (gap: number, position: number) => void,
) {
  for (let gap = halveGap(values.length); gap > 0; gap = halveGap(gap)) {
    const stride = Math.ceil((values.length - gap) / 6);
    let checkpoint = gap + stride - 1;
    for (let origin = gap; origin < values.length; origin++) {
      const current = values[origin];
      let destination = origin;
      while (destination >= gap && values[destination - gap] > current) {
        values[destination] = values[destination - gap];
        destination -= gap;
      }
      values[destination] = current;
      if (
        onCheckpoint &&
        (origin === checkpoint || origin === values.length - 1)
      ) {
        onCheckpoint(gap, origin + 1);
        checkpoint += stride;
      }
    }
  }
  return values;
}

export const shellSortCode = {
  start: 'function shellSort(valores: number[]) {',
  initializeGap: '  let salto = Math.floor(valores.length / 2);',
  checkGap: '  while (salto > 0) {',
  visit: '    for (let origen = salto; origen < valores.length; origen++) {',
  save: '      const valorActual = valores[origen];',
  initializeDestination: '      let destino = origen;',
  compare:
    '      while (destino >= salto && valores[destino - salto] > valorActual) {',
  shift: '        valores[destino] = valores[destino - salto];',
  moveLeft: '        destino -= salto;',
  closeWhile: '      }',
  insert: '      valores[destino] = valorActual;',
  closeFor: '    }',
  reduce: '    salto = Math.floor(salto / 2);',
  closeGap: '  }',
  finish: '  return valores;',
  closeFunction: '}',
} as const;

type Line = keyof typeof shellSortCode;
type Variables = {
  salto?: number;
  origen?: number;
  destino?: number;
  valorActual?: number;
};
type Frame = {
  line: Line;
  title: string;
  description: string;
  marks?: { indices: number[]; kind: 'compare' | 'write' };
};

type ShellStep = SortStep &
  Frame & {
    variables: Variables;
    comparisons: number;
    writes: number;
  };

export function traceShellSort(input: readonly number[]) {
  let valores = [...input];
  const steps: ShellStep[] = [];
  const gaps: number[] = [];
  let comparisons = 0;
  let writes = 0;

  function record(frame: Frame, variables: Variables = {}) {
    steps.push({
      ...frame,
      array: valores,
      variables,
      comparisons,
      writes,
    });
  }

  function writeValue(index: number, value: number) {
    writes++;
    if (valores[index] === value) return;

    // Keep the previous snapshot intact for navigation.
    const updated = [...valores];
    updated[index] = value;
    valores = updated;
  }

  record({
    line: 'start',
    title: '¡Listo para ordenar!',
    description:
      'Pulsa Siguiente para recorrer el algoritmo una línea a la vez.',
  });

  let salto = halveGap(valores.length);
  record(
    {
      line: 'initializeGap',
      title: 'Elegimos el primer salto',
      description: `Dividimos el tamaño del array (${valores.length}) entre 2 y redondeamos hacia abajo.`,
    },
    { salto },
  );

  while (salto > 0) {
    gaps.push(salto);
    record(
      {
        line: 'checkGap',
        title: `Empezamos la pasada con un salto de ${salto}`,
        description:
          salto === 1
            ? 'Ahora comparamos vecinos, igual que en el ordenamiento por inserción.'
            : `En esta pasada ordenamos elementos separados por ${salto} posiciones.`,
      },
      { salto },
    );

    for (let origen = salto; origen < valores.length; origen++) {
      record(
        {
          line: 'visit',
          title: 'Avanzamos al siguiente elemento',
          description: `Vamos a buscar dónde insertar el valor que está en el índice ${origen}.`,
          marks: { indices: [origen], kind: 'compare' },
        },
        { salto, origen },
      );

      const valorActual = valores[origen];
      record(
        {
          line: 'save',
          title: 'Guardamos el valor actual',
          description: `Guardamos ${valorActual} mientras hacemos espacio para insertarlo.`,
          marks: { indices: [origen], kind: 'compare' },
        },
        { salto, origen, valorActual },
      );

      let destino = origen;
      record(
        {
          line: 'initializeDestination',
          title: 'Marcamos la posición de inserción',
          description: `El destino empieza en ${origen} y puede retroceder de ${salto} en ${salto}.`,
          marks: { indices: [destino], kind: 'compare' },
        },
        { salto, origen, destino, valorActual },
      );

      while (true) {
        const previousIndex = destino - salto;
        if (previousIndex < 0) {
          record(
            {
              line: 'compare',
              title: 'Llegamos al inicio del grupo',
              description: `Como el destino (${destino}) es menor que el salto (${salto}), no hay un valor anterior que comparar.`,
              marks: { indices: [destino], kind: 'compare' },
            },
            { salto, origen, destino, valorActual },
          );
          break;
        }

        const previous = valores[previousIndex];
        const shouldShift = previous > valorActual;
        comparisons++;
        record(
          {
            line: 'compare',
            title: `Comparamos ${previous} con ${valorActual}`,
            description: shouldShift
              ? `${previous} es mayor que ${valorActual}, así que lo desplazamos a la derecha.`
              : `${previous} no es mayor que ${valorActual}. Ya encontramos dónde insertarlo.`,
            marks: { indices: [previousIndex, destino], kind: 'compare' },
          },
          { salto, origen, destino, valorActual },
        );
        if (!shouldShift) break;

        writeValue(destino, previous);
        record(
          {
            line: 'shift',
            title: `Desplazamos ${previous} a la derecha`,
            description: `Copiamos valores[${previousIndex}] en valores[${destino}]. El valor ${valorActual} sigue guardado en valorActual.`,
            marks: { indices: [destino], kind: 'write' },
          },
          { salto, origen, destino, valorActual },
        );

        destino -= salto;
        record(
          {
            line: 'moveLeft',
            title: 'Retrocedemos un salto',
            description: `Restamos ${salto} al destino. Seguimos buscando desde el índice ${destino}.`,
            marks: { indices: [destino], kind: 'compare' },
          },
          { salto, origen, destino, valorActual },
        );
      }

      writeValue(destino, valorActual);
      record(
        {
          line: 'insert',
          title: `Insertamos ${valorActual} en el array`,
          description: `Colocamos el valor guardado en el índice ${destino}.`,
          marks: { indices: [destino], kind: 'write' },
        },
        { salto, origen, destino, valorActual },
      );
    }

    record(
      {
        line: 'visit',
        title: 'Terminamos de recorrer el array',
        description: `El índice de origen llegó a ${valores.length}, el tamaño del array. Termina esta pasada.`,
      },
      { salto, origen: valores.length },
    );

    const saltoAnterior = salto;
    salto = halveGap(salto);
    record(
      {
        line: 'reduce',
        title: 'Reducimos el salto a la mitad',
        description: `El salto pasa de ${saltoAnterior} a ${salto} al dividirlo entre 2 y redondear hacia abajo.`,
      },
      { salto },
    );
  }

  record(
    {
      line: 'checkGap',
      title: 'El salto llegó a cero',
      description: 'La condición salto > 0 es falsa. No quedan más pasadas.',
    },
    { salto },
  );
  record(
    {
      line: 'finish',
      title: '¡Array ordenado!',
      description: `Shell Sort terminó con ${comparisons} comparaciones de valores y ${writes} escrituras.`,
    },
    { salto },
  );

  return { steps, gaps };
}

import type { SortStep } from './sort-step';
