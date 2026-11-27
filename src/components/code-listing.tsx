import { ChevronRight } from 'lucide-react';
import { type SortStep, shellSortCode } from '@/lib/shell-sort';
import { cn } from '@/lib/utils';

const executableCode = Object.entries(shellSortCode).map(
  ([line, source], index) => ({
    line,
    number: index + 1,
    wrapIndent: source.length - source.trimStart().length + 2,
    tokens: source
      .split(
        /(\b(?:function|let|const|for|while|return|number|Math|floor|shellSort|\d+)\b)/g,
      )
      .filter(Boolean)
      .map((text, position) => ({
        text,
        position,
        color: /^(function|let|const|for|while|return)$/.test(text)
          ? 'keyword'
          : /^(number|Math)$/.test(text)
            ? 'type'
            : /^(shellSort|floor)$/.test(text)
              ? 'function'
              : /^\d+$/.test(text)
                ? 'number'
                : undefined,
      })),
  }),
);

export function CodeListing({ activeLine }: { activeLine: SortStep['line'] }) {
  return (
    <ol className="code-listing" aria-label="Código TypeScript de Shell Sort">
      {executableCode.map(({ line, number, wrapIndent, tokens }) => (
        <li
          key={line}
          className={cn(
            'code-line',
            line === activeLine && 'code-line--active',
          )}
          aria-current={line === activeLine ? 'step' : undefined}
          id={`code-${line}`}
        >
          <span className="code-line-number" aria-hidden="true">
            {line === activeLine && <ChevronRight size={12} />}
            {number}
          </span>
          <code
            style={{
              paddingInlineStart: `${wrapIndent}ch`,
              textIndent: `${-wrapIndent}ch`,
            }}
          >
            {tokens.map(({ text, position, color }) => (
              <span
                className={color ? `code-${color}` : undefined}
                key={position}
              >
                {text}
              </span>
            ))}
          </code>
        </li>
      ))}
    </ol>
  );
}
