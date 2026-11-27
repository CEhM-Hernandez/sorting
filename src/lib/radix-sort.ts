const radix = 256;

// Stable LSD passes over the four bytes of a signed 32-bit integer.
export function radixSort(
  values: number[],
  onCheckpoint?: (
    read: (index: number) => number | undefined,
    byte: number,
    placed: number,
  ) => void,
) {
  if (values.length < 2) return values;

  let source = values;
  let target = new Array<number>(values.length);
  const offsets = new Uint32Array(radix);

  for (let shift = 0; shift < 32; shift += 8) {
    offsets.fill(0);
    const digit = (value: number) =>
      ((value ^ 0x80000000) >>> shift) & (radix - 1);

    for (const value of source) {
      offsets[digit(value)]++;
    }

    // A stable pass with one occupied bucket preserves the entire array.
    if (offsets.some((count) => count === source.length)) continue;

    let position = 0;
    for (let bucket = 0; bucket < radix; bucket++) {
      const count = offsets[bucket];
      offsets[bucket] = position;
      position += count;
    }

    const starts = onCheckpoint ? offsets.slice() : undefined;
    const stride = Math.ceil(source.length / 12);

    for (let index = 0; index < source.length; index++) {
      const value = source[index];
      target[offsets[digit(value)]++] = value;

      const placed = index + 1;
      if (
        onCheckpoint &&
        starts &&
        (placed % stride === 0 || placed === source.length)
      ) {
        onCheckpoint(
          (position) => {
            // Find the bucket containing this position. Its current offset
            // separates actual writes from positions still empty in this pass.
            let left = 0;
            let right = radix;
            while (left + 1 < right) {
              const middle = (left + right) >>> 1;
              if (starts[middle] <= position) left = middle;
              else right = middle;
            }
            return position < offsets[left] ? target[position] : undefined;
          },
          shift / 8 + 1,
          placed,
        );
      }
    }

    [source, target] = [target, source];
  }

  if (source !== values) {
    for (let index = 0; index < values.length; index++) {
      values[index] = source[index];
    }
  }
  return values;
}
