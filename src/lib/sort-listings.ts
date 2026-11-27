import { radixSortCode } from './radix-sort-trace';
import { shellSortCode } from './shell-sort';

export const codeLanguages = [
  { id: 'java', label: 'Java' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'pseudocode', label: 'Pseudocódigo' },
] as const;

export type CodeLanguage = (typeof codeLanguages)[number]['id'];

export type CodeExamples<Line extends string = string> = Record<
  CodeLanguage,
  {
    filename: string;
    lines: Readonly<Record<Line, string> & Record<string, string>>;
  }
>;

export const shellSortExamples = {
  java: {
    filename: 'ShellSort.java',
    lines: {
      classOpen: 'public class ShellSort {',
      start: '  public static int[] shellSort(int[] valores) {',
      initializeGap: '    int salto = valores.length / 2;',
      checkGap: '    while (salto > 0) {',
      visit:
        '      for (int origen = salto; origen < valores.length; origen++) {',
      save: '        int valorActual = valores[origen];',
      initializeDestination: '        int destino = origen;',
      compare:
        '        while (destino >= salto && valores[destino - salto] > valorActual) {',
      shift: '          valores[destino] = valores[destino - salto];',
      moveLeft: '          destino -= salto;',
      closeWhile: '        }',
      insert: '        valores[destino] = valorActual;',
      closeFor: '      }',
      reduce: '      salto /= 2;',
      closeGap: '    }',
      finish: '    return valores;',
      closeFunction: '  }',
      classClose: '}',
    },
  },
  typescript: { filename: 'shell-sort.ts', lines: shellSortCode },
  pseudocode: {
    filename: 'shell-sort.txt',
    lines: {
      start: 'FUNCIÓN shellSort(valores)',
      initializeGap: '  salto ← TRUNCAR(LONGITUD(valores) / 2)',
      checkGap: '  MIENTRAS salto > 0 HACER',
      visit: '    PARA origen DESDE salto HASTA LONGITUD(valores) − 1 HACER',
      save: '      valorActual ← valores[origen]',
      initializeDestination: '      destino ← origen',
      compare:
        '      MIENTRAS destino ≥ salto Y valores[destino − salto] > valorActual HACER',
      shift: '        valores[destino] ← valores[destino − salto]',
      moveLeft: '        destino ← destino − salto',
      closeWhile: '      FIN MIENTRAS',
      insert: '      valores[destino] ← valorActual',
      closeFor: '    FIN PARA',
      reduce: '    salto ← TRUNCAR(salto / 2)',
      closeGap: '  FIN MIENTRAS',
      finish: '  DEVOLVER valores',
      closeFunction: 'FIN FUNCIÓN',
    },
  },
} satisfies CodeExamples<keyof typeof shellSortCode>;

export const radixSortExamples = {
  java: {
    filename: 'RadixSort.java',
    lines: {
      importArrayList: 'import java.util.ArrayList;',
      importArrays: 'import java.util.Arrays;',
      importList: 'import java.util.List;',
      importCollectors: 'import java.util.stream.Collectors;',
      importStream: 'import java.util.stream.IntStream;',
      blank: '',
      classOpen: 'public class RadixSort {',
      inputDomain: '  // Ordena enteros no negativos.',
      start: '  public static int[] radixSort(int[] valores) {',
      findMaximum: '    int maximo = Arrays.stream(valores).max().orElse(0);',
      pass: '    for (long posicion = 1; posicion <= maximo; posicion *= 10) {',
      createBuckets:
        '      List<ArrayList<Integer>> cubetas = IntStream.range(0, 10).mapToObj(i -> new ArrayList<Integer>()).collect(Collectors.toList());',
      visit: '      for (int valor : valores) {',
      readDigit: '        int digito = (int) (valor / posicion % 10);',
      bucketPush: '        cubetas.get(digito).add(valor);',
      closeDistribution: '      }',
      initializeDestination: '      int destino = 0;',
      visitBucket:
        '      for (int digito = 0; digito < cubetas.size(); digito++) {',
      readBucketValue: '        for (int valor : cubetas.get(digito)) {',
      write: '          valores[destino] = valor;',
      advance: '          destino++;',
      closeBucketLoop: '        }',
      closeCollection: '      }',
      closePass: '    }',
      finish: '    return valores;',
      closeFunction: '  }',
      classClose: '}',
    },
  },
  typescript: { filename: 'radix-sort.ts', lines: radixSortCode },
  pseudocode: {
    filename: 'radix-sort.txt',
    lines: {
      inputDomain: '// Ordena enteros no negativos.',
      start: 'FUNCIÓN radixSort(valores)',
      findMaximum: '  maximo ← MÁXIMO(0, valores)',
      pass: '  PARA posicion = 1 MIENTRAS posicion ≤ maximo, MULTIPLICANDO POR 10 HACER',
      createBuckets: '    cubetas ← 10 listas vacías, numeradas del 0 al 9',
      visit: '    PARA CADA valor EN valores HACER',
      readDigit: '      digito ← TRUNCAR(valor / posicion) MOD 10',
      bucketPush: '      AÑADIR valor AL FINAL DE cubetas[digito]',
      closeDistribution: '    FIN PARA',
      initializeDestination: '    destino ← 0',
      visitBucket: '    PARA digito DESDE 0 HASTA 9 HACER',
      readBucketValue: '      PARA CADA valor EN cubetas[digito] HACER',
      write: '        valores[destino] ← valor',
      advance: '        destino ← destino + 1',
      closeBucketLoop: '      FIN PARA',
      closeCollection: '    FIN PARA',
      closePass: '  FIN PARA',
      finish: '  DEVOLVER valores',
      closeFunction: 'FIN FUNCIÓN',
    },
  },
} satisfies CodeExamples<keyof typeof radixSortCode>;
