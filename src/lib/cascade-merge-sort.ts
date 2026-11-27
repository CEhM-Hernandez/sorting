type Run = readonly number[];

function naturalRuns(values: readonly number[]): Run[] {
  const runs: Run[] = [];
  let start = 0;

  for (let index = 1; index < values.length; index++) {
    if (values[index - 1] > values[index]) {
      runs.push(values.slice(start, index));
      start = index;
    }
  }

  runs.push(values.slice(start));
  return runs;
}

function mergeRuns(group: readonly Run[]): Run {
  const runs = group.filter((run) => run.length > 0);
  if (runs.length < 2) return runs[0] ?? [];

  const positions = runs.map(() => 0);
  const length = runs.reduce((total, run) => total + run.length, 0);
  const merged = new Array<number>(length);

  for (let index = 0; index < length; index++) {
    let nextRun = -1;
    let smallest = Infinity;

    for (let run = 0; run < runs.length; run++) {
      const head = runs[run][positions[run]];
      if (
        positions[run] < runs[run].length &&
        (nextRun === -1 || head < smallest)
      ) {
        nextRun = run;
        smallest = head;
      }
    }

    merged[index] = smallest;
    positions[nextRun]++;
  }

  return merged;
}

export function cascadeMergeSort(
  values: readonly number[],
  onCheckpoint?: (tapes: readonly (readonly Run[])[], pass: number) => void,
): Run {
  if (values.length < 2) return values;

  const runs = naturalRuns(values);
  if (runs.length === 1) return values;

  // Work backward from a single run to find the initial capacities of
  // three input tapes; the fourth (the first output tape) starts empty.
  let capacities = [1, 0, 0];
  while (capacities[0] + capacities[1] + capacities[2] < runs.length) {
    const [first, second, third] = capacities;
    capacities = [first + second + third, first + second, first];
  }

  let offset = 0;
  const emptyRun: Run = [];
  let tapes = capacities.map((capacity) =>
    Array.from({ length: capacity }, () => runs[offset++] ?? emptyRun),
  );

  let pass = 0;
  while (tapes[1].length > 0) {
    const [first, second, third] = tapes;
    const threeWay = third.map((run, index) =>
      mergeRuns([first[index], second[index], run]),
    );
    const twoWay = second
      .slice(third.length)
      .map((run, index) => mergeRuns([first[third.length + index], run]));

    // Copy the remaining runs and reverse the tape roles for the next pass.
    tapes = [threeWay, twoWay, first.slice(second.length)];
    onCheckpoint?.(tapes, ++pass);
  }

  return tapes[0][0];
}
