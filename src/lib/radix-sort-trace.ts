import type { SortStep } from './sort-step';

export const radixExample = [170, 45, 75, 90, 802, 24, 2, 66];

export const radixSortCode = {
  start: 'function radixSort(valores: number[]) {',
  findMaximum: '  const maximo = Math.max(0, ...valores);',
  pass: '  for (let posicion = 1; posicion <= maximo; posicion *= 10) {',
  createBuckets:
    '    const cubetas: number[][] = Array.from({ length: 10 }, () => []);',
  visit: '    for (const valor of valores) {',
  readDigit: '      const digito = Math.floor(valor / posicion) % 10;',
  bucketPush: '      cubetas[digito].push(valor);',
  closeDistribution: '    }',
  initializeDestination: '    let destino = 0;',
  visitBucket: '    for (const [digito, cubeta] of cubetas.entries()) {',
  readBucketValue: '      for (const valor of cubeta) {',
  write: '        valores[destino] = valor;',
  advance: '        destino++;',
  closeBucketLoop: '      }',
  closeCollection: '    }',
  closePass: '  }',
  finish: '  return valores;',
  closeFunction: '}',
} as const;

const placeNames: Record<number, string> = {
  1: 'Unidades',
  10: 'Decenas',
  100: 'Centenas',
};

export function radixPlaceName(position: number) {
  return placeNames[position] ?? String(position);
}

type Frame = Pick<SortStep, 'title' | 'description' | 'marks'> & {
  line: keyof typeof radixSortCode;
};
type RadixVariables = {
  maximo?: number;
  posicion?: number;
  valor?: number;
  digito?: number;
  destino?: number;
};
export type RadixStep = SortStep &
  Frame & {
    variables: RadixVariables;
    buckets?: readonly (readonly number[])[];
    reads: number;
  };

export function traceRadixSort(input: readonly number[]) {
  let valores = [...input];
  let buckets: readonly (readonly number[])[] | undefined;
  let reads = 0;
  let writes = 0;
  const steps: RadixStep[] = [];
  const passes: number[] = [];

  function record(frame: Frame, variables: RadixVariables = {}) {
    steps.push({ ...frame, array: valores, buckets, variables, reads, writes });
  }

  record({
    line: 'start',
    title: 'Empezamos por el dígito de la derecha',
    description:
      'Pulsa Siguiente para repartir números en cubetas y recogerlos en orden.',
  });

  const maximo = Math.max(0, ...valores);
  record(
    {
      line: 'findMaximum',
      title: `El valor máximo es ${maximo}`,
      description:
        maximo === 0
          ? 'Todos los valores son 0. No hace falta hacer ninguna pasada.'
          : 'El máximo indica hasta qué posición decimal debemos recorrer.',
    },
    { maximo },
  );

  let posicion = 1;
  for (; posicion <= maximo; posicion *= 10) {
    passes.push(posicion);
    record(
      {
        line: 'pass',
        title: `Pasada de ${radixPlaceName(posicion).toLowerCase()}`,
        description: `Dividimos por ${posicion} para llevar el dígito de esta pasada a la última posición.`,
      },
      { maximo, posicion },
    );

    buckets = Array.from({ length: 10 }, () => []);
    record(
      {
        line: 'createBuckets',
        title: 'Preparamos diez cubetas',
        description:
          'Cada cubeta recibe los valores cuyo dígito coincide con su número, del 0 al 9.',
      },
      { maximo, posicion },
    );

    for (const [index, valor] of valores.entries()) {
      const marks = { indices: [index], kind: 'compare' } as const;
      record(
        {
          line: 'visit',
          title: `Leemos el valor ${valor}`,
          description: `Tomamos el elemento del índice ${index}.`,
          marks,
        },
        { maximo, posicion, valor },
      );

      const digito = Math.floor(valor / posicion) % 10;
      reads++;
      record(
        {
          line: 'readDigit',
          title: `El dígito de ${valor} es ${digito}`,
          description: `⌊${valor} / ${posicion}⌋ % 10 = ${digito}.`,
          marks,
        },
        { maximo, posicion, valor, digito },
      );

      buckets = buckets.map((bucket, index) =>
        index === digito ? [...bucket, valor] : bucket,
      );
      record(
        {
          line: 'bucketPush',
          title: `Añadimos ${valor} a la cubeta ${digito}`,
          description:
            'Se añade al final. Los valores con el mismo dígito conservan su orden de llegada.',
          marks,
        },
        { maximo, posicion, valor, digito },
      );
    }

    let destino = 0;
    record(
      {
        line: 'initializeDestination',
        title: 'Volvemos a escribir desde el índice 0',
        description:
          'Los valores ya están guardados en las cubetas. Ahora las recogemos de menor a mayor.',
      },
      { maximo, posicion, destino },
    );

    for (const [digito, bucket] of buckets.entries()) {
      record(
        {
          line: 'visitBucket',
          title: `Visitamos la cubeta ${digito}`,
          description:
            bucket.length === 0
              ? 'Está vacía, así que pasamos a la siguiente cubeta.'
              : 'Leemos sus valores en el mismo orden en que llegaron.',
        },
        { maximo, posicion, digito, destino },
      );

      for (const valor of bucket) {
        record(
          {
            line: 'readBucketValue',
            title: `Recogemos ${valor} de la cubeta ${digito}`,
            description: `El siguiente lugar libre del array es el índice ${destino}.`,
          },
          { maximo, posicion, digito, destino, valor },
        );

        if (valores[destino] !== valor) {
          const updated = [...valores];
          updated[destino] = valor;
          valores = updated;
        }
        writes++;
        record(
          {
            line: 'write',
            title: `Escribimos ${valor} en el índice ${destino}`,
            description:
              'Durante la escritura un valor puede verse repetido. Las cubetas aún guardan todos los valores de la pasada.',
            marks: { indices: [destino], kind: 'write' },
          },
          { maximo, posicion, digito, destino, valor },
        );

        destino++;
        record(
          {
            line: 'advance',
            title: 'Avanzamos al siguiente índice',
            description: `El próximo valor se escribiría en la posición ${destino}.`,
          },
          { maximo, posicion, digito, destino, valor },
        );
      }
    }

    buckets = undefined;
  }

  record(
    {
      line: 'pass',
      title: 'Ya no quedan dígitos por ordenar',
      description: `La posición ${posicion} supera el máximo (${maximo}), así que el bucle termina.`,
    },
    { maximo, posicion },
  );
  record(
    {
      line: 'finish',
      title: '¡Array ordenado!',
      description: `Radix Sort leyó ${reads} dígitos y escribió ${writes} valores en el array.`,
    },
    { maximo },
  );

  return { steps, passes };
}
