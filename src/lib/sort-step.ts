export type SortStep = {
  line: string;
  title: string;
  description: string;
  marks?: { indices: readonly number[]; kind: 'compare' | 'write' };
  array: readonly number[];
  variables: Partial<Record<string, number>>;
  comparisons?: number;
  reads?: number;
  writes: number;
};
