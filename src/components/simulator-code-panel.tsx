import { Check, CodeXml, Copy } from 'lucide-react';
import { useState } from 'react';
import { CodeListing } from '@/components/code-listing';
import { Button } from '@/components/ui/button';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  type CodeExamples,
  type CodeLanguage,
  codeLanguages,
} from '@/lib/sort-listings';

export function SimulatorCodePanel({
  activeLine,
  examples,
  title,
}: {
  activeLine: string;
  examples: CodeExamples;
  title: string;
}) {
  const [language, setLanguage] = useState<CodeLanguage>('typescript');
  const [copyResult, setCopyResult] = useState<{
    language: CodeLanguage;
    success: boolean;
  } | null>(null);
  const example = examples[language];
  const languageLabel = codeLanguages.find(({ id }) => id === language)?.label;
  const currentResult = copyResult?.language === language ? copyResult : null;

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(
        `${Object.values(example.lines).join('\n')}\n`,
      );
      setCopyResult({ language, success: true });
    } catch {
      setCopyResult({ language, success: false });
    }
  }

  return (
    <Card
      className="panel code-panel gap-0 py-0 shadow-none"
      role="region"
      aria-labelledby="code-title"
    >
      <CardHeader className="panel-heading code-heading flex-wrap">
        <div className="heading-label">
          <span className="panel-icon mint-icon">
            <CodeXml size={19} />
          </span>
          <div>
            <h2 id="code-title">Código en ejecución</h2>
            <p className="filename">{example.filename}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={language}
            onValueChange={(value) => {
              const choice = codeLanguages.find(({ id }) => id === value);
              if (choice) {
                setLanguage(choice.id);
                setCopyResult(null);
              }
            }}
          >
            <SelectTrigger size="sm" aria-label="Lenguaje del código">
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              align="end"
              className="motion-reduce:animate-none"
            >
              {codeLanguages.map(({ id, label }) => (
                <SelectItem key={id} value={id}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={copyCode}
            aria-label="Copiar código"
            title="Copiar código"
          >
            {currentResult?.success ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
            {currentResult?.success ? 'Copiado' : 'Copiar'}
          </Button>
        </div>
      </CardHeader>
      <CodeListing
        activeLine={activeLine}
        code={example.lines}
        title={title}
        language={languageLabel ?? ''}
      />
      <CardFooter className="code-footer flex-wrap">
        <span /> Línea en ejecución
        <p role="status" className="ml-auto">
          {currentResult &&
            (currentResult.success
              ? 'Código copiado.'
              : 'No se pudo copiar. Selecciona el código para copiarlo manualmente.')}
        </p>
      </CardFooter>
    </Card>
  );
}
