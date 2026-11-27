import { ChevronRight } from 'lucide-react';
import { type CSSProperties, Fragment, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import type { SortStep } from '@/lib/sort-step';
import { cn } from '@/lib/utils';

function getScale(array: readonly number[]) {
  const min = Math.min(0, ...array);
  const max = Math.max(0, ...array);
  const spread = max - min;
  const interval =
    [2, 5, 10, 25, 50, 100, 250].find((size) => size * 4 >= spread) ?? 250;
  const lower = Math.floor(min / interval) * interval;
  const upper = Math.max(
    lower + interval,
    Math.ceil(max / interval) * interval,
  );
  const ticks = [];

  for (let tick = lower; tick <= upper; tick += interval) {
    ticks.push(tick);
  }

  return {
    ticks,
    position: (value: number) => ((upper - value) / (upper - lower)) * 100,
  };
}

export function ArrayPlot({
  original,
  step,
  passes,
  passLabel,
  currentPass,
  formatPass,
  motionDuration,
}: {
  original: readonly number[];
  step: SortStep;
  passes: readonly number[];
  passLabel: string;
  currentPass: number | undefined;
  formatPass?: (pass: number) => string;
  motionDuration: number;
}) {
  const { ticks, position } = useMemo(() => getScale(original), [original]);
  const sorted = step.line === 'finish';
  const currentPassIndex =
    currentPass === undefined ? -1 : passes.indexOf(currentPass);

  return (
    <>
      <figure
        className="plot"
        data-resize={motionDuration > 0}
        aria-label="Valores del array por índice"
        style={
          {
            '--plot-duration': `${motionDuration}ms`,
            '--plot-zero': `${position(0)}%`,
          } as CSSProperties
        }
      >
        <div className="plot-grid" aria-hidden="true">
          {ticks.map((tick) => (
            <div
              className={cn(
                'plot-gridline',
                tick === 0 && 'plot-gridline--zero',
              )}
              key={tick}
              style={{ top: `${position(tick)}%` }}
            >
              <span>{tick}</span>
            </div>
          ))}
        </div>
        <ol
          className={cn(
            'plot-columns',
            step.array.length > 9 && 'plot-columns--dense',
          )}
          style={{
            gridTemplateColumns: `repeat(${step.array.length}, minmax(0, 1fr))`,
          }}
        >
          {step.array.map((value, index) => {
            const mark = step.marks?.indices.includes(index)
              ? step.marks.kind
              : undefined;
            return (
              <li
                // The bars represent fixed array positions, including when values repeat.
                // biome-ignore lint/suspicious/noArrayIndexKey: The index is the identity of this slot.
                key={index}
                className="plot-column"
                aria-label={`Índice ${index}: ${value}${mark === 'compare' ? ', seleccionado' : ''}${mark === 'write' ? ', recién escrito' : ''}`}
              >
                <div
                  className="plot-column-content"
                  data-mark={sorted ? 'sorted' : mark}
                  style={
                    {
                      '--plot-tip': `${position(value)}%`,
                    } as CSSProperties
                  }
                >
                  <div className="plot-bar" />
                  <span
                    className={cn(
                      'plot-value',
                      value < 0 && 'plot-value--negative',
                    )}
                  >
                    {value}
                  </span>
                </div>
                <span
                  className={cn('plot-index', mark && 'plot-index--active')}
                >
                  {index}
                </span>
              </li>
            );
          })}
        </ol>
      </figure>
      <div className="plot-meta">
        <div className="gap-sequence">
          <span>{passes.length === 0 ? 'Sin pasadas' : passLabel}</span>
          {passes.map((pass, index) => (
            <Fragment key={pass}>
              {index > 0 && <ChevronRight size={12} aria-hidden="true" />}
              <Badge
                variant={currentPass === pass ? 'default' : 'outline'}
                className={cn(
                  'gap-chip',
                  (sorted ||
                    index < currentPassIndex ||
                    (currentPass !== undefined && currentPassIndex === -1)) &&
                    'gap-chip--past',
                )}
                aria-current={currentPass === pass ? 'step' : undefined}
              >
                {formatPass ? formatPass(pass) : pass}
              </Badge>
            </Fragment>
          ))}
        </div>
        <div className="plot-key">
          <span>
            <i className="legend-dot legend-dot--compare" /> Selección
          </span>
          <span>
            <i className="legend-dot legend-dot--write" /> Escritura
          </span>
        </div>
      </div>
    </>
  );
}
