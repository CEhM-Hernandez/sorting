import { cascadeStepCode } from './cascade-merge-trace';
import type { CodeExamples } from './sort-listings';

function extraLines(source: string) {
  return Object.fromEntries(
    source.split('\n').map((line, index) => [`helper-${index}`, line]),
  );
}

export const cascadeMergeExamples = {
  typescript: {
    filename: 'cascade-merge-sort.ts',
    lines: {
      ...cascadeStepCode,
      ...extraLines(`
function detectarTramos(valores: number[]) {
  const tramos: number[][] = [];
  let inicio = 0;
  for (let i = 1; i < valores.length; i++) {
    if (valores[i] < valores[i - 1]) {
      tramos.push(valores.slice(inicio, i));
      inicio = i;
    }
  }
  tramos.push(valores.slice(inicio));
  return tramos;
}

function ampliarCapacidades([a, b, c]: number[]) {
  return [a + b + c, a + b, a];
}

function repartirTramos(tramos: number[][], capacidades: number[]) {
  let indice = 0;
  return capacidades.map(cantidad =>
    Array.from({ length: cantidad }, () => tramos[indice++] ?? []));
}

function mezclar(grupo: number[][]) {
  const tramos = grupo.filter(tramo => tramo.length > 0);
  if (tramos.length < 2) return tramos[0] ?? [];
  const cursores = tramos.map(() => 0);
  const resultado: number[] = [];
  while (true) {
    let elegido = -1;
    for (let i = 0; i < tramos.length; i++) {
      if (cursores[i] === tramos[i].length) continue;
      if (elegido < 0 || tramos[i][cursores[i]] < tramos[elegido][cursores[elegido]]) {
        elegido = i;
      }
    }
    if (elegido < 0) return resultado;
    resultado.push(tramos[elegido][cursores[elegido]++]);
  }
}`),
    },
  },
  java: {
    filename: 'CascadeMergeSort.java',
    lines: {
      imports: 'import java.util.*;',
      classOpen: 'public class CascadeMergeSort {',
      start: '  public static int[] cascadeMergeSort(int[] valores) {',
      findRuns: '    List<List<Integer>> tramos = detectarTramos(valores);',
      countRuns: '    int totalTramos = tramos.size();',
      initializeCapacity: '    int[] capacidades = {1, 0, 0};',
      countCapacity: '    int capacidad = Arrays.stream(capacidades).sum();',
      checkCapacity: '    while (capacidad < totalTramos) {',
      expandCapacity: '      capacidades = ampliarCapacidades(capacidades);',
      updateCapacity: '      capacidad = Arrays.stream(capacidades).sum();',
      endCapacity: '    }',
      distribute:
        '    List<Deque<List<Integer>>> cintas = repartirTramos(tramos, capacidades);',
      initializeOutput: '    cintas.add(new ArrayDeque<>());',
      initializePass: '    int pasada = 0;',
      checkPass: '    while (!cintas.get(1).isEmpty()) {',
      nextPass: '      pasada++;',
      first: '      Deque<List<Integer>> primera = cintas.get(0);',
      second: '      Deque<List<Integer>> segunda = cintas.get(1);',
      third: '      Deque<List<Integer>> tercera = cintas.get(2);',
      fourth: '      Deque<List<Integer>> cuarta = cintas.get(3);',
      countGroups: '      int grupos = tercera.size();',
      checkThree: '      for (int grupo = 0; grupo < grupos; grupo++) {',
      mergeThree:
        '        cuarta.add(mezclar(Arrays.asList(primera.remove(), segunda.remove(), tercera.remove())));',
      endThree: '      }',
      checkTwo: '      while (!segunda.isEmpty()) {',
      mergeTwo:
        '        tercera.add(mezclar(Arrays.asList(primera.remove(), segunda.remove())));',
      endTwo: '      }',
      checkCopy: '      while (!primera.isEmpty()) {',
      copy: '        segunda.add(primera.remove());',
      endCopy: '      }',
      rotate: '      Collections.reverse(cintas);',
      endPass: '    }',
      finish:
        '    return cintas.get(0).getFirst().stream().mapToInt(Integer::intValue).toArray();',
      closeFunction: '  }',
      ...extraLines(`
  private static List<List<Integer>> detectarTramos(int[] valores) {
    List<List<Integer>> tramos = new ArrayList<>();
    List<Integer> actual = new ArrayList<>();
    for (int i = 0; i < valores.length; i++) {
      if (i > 0 && valores[i] < valores[i - 1]) {
        tramos.add(actual);
        actual = new ArrayList<>();
      }
      actual.add(valores[i]);
    }
    tramos.add(actual);
    return tramos;
  }

  private static int[] ampliarCapacidades(int[] capacidad) {
    int a = capacidad[0], b = capacidad[1], c = capacidad[2];
    return new int[] {a + b + c, a + b, a};
  }

  private static List<Deque<List<Integer>>> repartirTramos(
      List<List<Integer>> tramos, int[] capacidades) {
    List<Deque<List<Integer>>> cintas = new ArrayList<>();
    int indice = 0;
    for (int cantidad : capacidades) {
      Deque<List<Integer>> cinta = new ArrayDeque<>();
      for (int i = 0; i < cantidad; i++) {
        cinta.add(indice < tramos.size() ? tramos.get(indice++) : Collections.emptyList());
      }
      cintas.add(cinta);
    }
    return cintas;
  }

  private static List<Integer> mezclar(List<List<Integer>> tramos) {
    int[] cursores = new int[tramos.size()];
    List<Integer> resultado = new ArrayList<>();
    while (true) {
      int elegido = -1;
      for (int i = 0; i < tramos.size(); i++) {
        if (cursores[i] == tramos.get(i).size()) continue;
        if (elegido < 0 || tramos.get(i).get(cursores[i]) < tramos.get(elegido).get(cursores[elegido])) {
          elegido = i;
        }
      }
      if (elegido < 0) return resultado;
      resultado.add(tramos.get(elegido).get(cursores[elegido]++));
    }
  }
}`),
    },
  },
  pseudocode: {
    filename: 'cascade-merge-sort.txt',
    lines: {
      start: 'FUNCIÓN cascadeMergeSort(valores)',
      findRuns: '  tramos ← DETECTAR_TRAMOS(valores)',
      countRuns: '  totalTramos ← LONGITUD(tramos)',
      initializeCapacity: '  capacidades ← [1, 0, 0]',
      countCapacity: '  capacidad ← SUMA(capacidades)',
      checkCapacity: '  MIENTRAS capacidad < totalTramos HACER',
      expandCapacity: '    capacidades ← AMPLIAR_CAPACIDADES(capacidades)',
      updateCapacity: '    capacidad ← SUMA(capacidades)',
      endCapacity: '  FIN MIENTRAS',
      distribute:
        '  primera, segunda, tercera ← REPARTIR_TRAMOS(tramos, capacidades)',
      initializeOutput: '  cuarta ← cinta vacía',
      initializePass: '  pasada ← 0',
      checkPass: '  MIENTRAS segunda tenga tramos HACER',
      nextPass: '    pasada ← pasada + 1',
      countGroups: '    grupos ← LONGITUD(tercera)',
      checkThree: '    PARA grupo DESDE 0 HASTA grupos − 1 HACER',
      mergeThree:
        '      MEZCLAR los primeros tramos de primera, segunda y tercera EN cuarta',
      endThree: '    FIN PARA',
      checkTwo: '    MIENTRAS segunda tenga tramos HACER',
      mergeTwo:
        '      MEZCLAR los primeros tramos de primera y segunda EN tercera',
      endTwo: '    FIN MIENTRAS',
      checkCopy: '    MIENTRAS primera tenga tramos HACER',
      copy: '      MOVER el primer tramo de primera al final de segunda',
      endCopy: '    FIN MIENTRAS',
      rotate:
        '    primera, segunda, tercera, cuarta ← cuarta, tercera, segunda, primera',
      endPass: '  FIN MIENTRAS',
      finish: '  DEVOLVER el primer tramo de primera',
      closeFunction: 'FIN FUNCIÓN',
      ...extraLines(`
DETECTAR_TRAMOS: corta el array cada vez que un valor
  es menor que el anterior. Conserva el orden de los tramos.

AMPLIAR_CAPACIDADES([a, b, c]): devuelve [a + b + c, a + b, a].

REPARTIR_TRAMOS: llena las cintas en orden hasta su capacidad.
  Cuando no queden tramos, usa tramos vacíos como relleno.

MEZCLAR: retira el primer tramo de cada cinta indicada.
  Elige siempre el menor de los primeros valores restantes.
  Añádelo al resultado y avanza en su tramo.
  Al terminar, añade el tramo resultante al final de la cinta destino.`),
    },
  },
} satisfies CodeExamples<keyof typeof cascadeStepCode>;
