import { ChevronRight } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';

function tokenize(code: Readonly<Record<string, string>>) {
  return Object.entries(code).map(([line, source], index) => ({
    line,
    number: index + 1,
    wrapIndent: source.length - source.trimStart().length + 2,
    tokens: (source.trimStart().startsWith('//')
      ? [source]
      : source.split(/([\p{L}_][\p{L}\p{N}_]*|\d+)/gu)
    )
      .filter(Boolean)
      .map((text, position) => ({
        text,
        position,
        color: text.trimStart().startsWith('//')
          ? 'comment'
          : /^(function|let|const|for|of|while|return|if|continue|import|public|private|class|static|new|FUNCIÓN|MIENTRAS|HACER|PARA|DESDE|HASTA|Y|FIN|DEVOLVER|CADA|EN|MOD|AÑADIR|AL|DE|MULTIPLICANDO|POR|MOVER)$/.test(
                text,
              )
            ? 'keyword'
            : /^(number|Math|Array|int|long|Arrays|ArrayList|List|Integer|IntStream|Collectors|Deque|ArrayDeque|Collections)$/.test(
                  text,
                )
              ? 'type'
              : /^(shellSort|radixSort|cascadeMergeSort|floor|max|from|entries|push|stream|orElse|range|mapToObj|collect|toList|size|get|add|detectarTramos|ampliarCapacidades|repartirTramos|mezclar|reverse|TRUNCAR|LONGITUD|MÁXIMO|SUMA|DETECTAR_TRAMOS|AMPLIAR_CAPACIDADES|REPARTIR_TRAMOS|MEZCLAR)$/.test(
                    text,
                  )
                ? 'function'
                : /^\d+$/.test(text)
                  ? 'number'
                  : undefined,
      })),
  }));
}

export function CodeListing({
  activeLine,
  code,
  title,
  language,
}: {
  activeLine: string;
  code: Readonly<Record<string, string>>;
  title: string;
  language: string;
}) {
  const executableCode = useMemo(() => tokenize(code), [code]);
  const listing = useRef<HTMLOListElement>(null);
  const currentLine = useRef<HTMLLIElement>(null);

  useLayoutEffect(() => {
    const container = listing.current;
    const line = currentLine.current;
    if (!container || !line || code[activeLine] === undefined) return;

    const bounds = container.getBoundingClientRect();
    const row = line.getBoundingClientRect();
    if (row.top < bounds.top) container.scrollTop -= bounds.top - row.top;
    if (row.bottom > bounds.bottom)
      container.scrollTop += row.bottom - bounds.bottom;
  }, [activeLine, code]);

  return (
    <ol
      ref={listing}
      className="code-listing"
      aria-label={`Código de ${title} en ${language}`}
    >
      {executableCode.map(({ line, number, wrapIndent, tokens }) => (
        <li
          key={line}
          className={cn(
            'code-line',
            line === activeLine && 'code-line--active',
          )}
          aria-current={line === activeLine ? 'step' : undefined}
          ref={line === activeLine ? currentLine : undefined}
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
