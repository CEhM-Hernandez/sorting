import { BookOpen, CircleAlert, Pencil } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { Label } from '@/components/ui/label';

export function GuideDialog({
  open,
  onOpenChange,
  title,
  explanation,
  instructions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  explanation: string;
  instructions: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label="Guía rápida"
          title="Guía rápida"
        >
          <BookOpen /> <span className="guide-label">Guía rápida</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto motion-reduce:animate-none">
        <DialogHeader>
          <DialogTitle>¿Cómo funciona {title}?</DialogTitle>
          <DialogDescription>{explanation}</DialogDescription>
        </DialogHeader>
        <ol className="guide-list">{instructions}</ol>
        <p className="guide-note">
          Cada paso muestra el estado después de ejecutar la línea resaltada.
          Usa <Kbd>←</Kbd> y <Kbd>→</Kbd> para navegar o <Kbd>Espacio</Kbd> para
          reproducir y pausar.
        </p>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Entendido</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function EditArrayDialog({
  open,
  array,
  onOpenChange,
  onApply,
  example,
  range,
}: {
  open: boolean;
  array: readonly number[];
  onOpenChange: (open: boolean) => void;
  onApply: (array: number[]) => void;
  example: readonly number[];
  range: { min: number; max: number };
}) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const rangeLabel = `${String(range.min).replace('-', '−')} al ${range.max}`;

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(array.join(', '));
      setError('');
    }
    onOpenChange(nextOpen);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const entries = draft.trim().split(/[\s,]+/);
    const values = entries.map(Number);

    if (
      entries.length < 2 ||
      entries.length > 12 ||
      entries.some((entry) => !/^-?\d+$/.test(entry)) ||
      values.some((value) => value < range.min || value > range.max)
    ) {
      setError(`Introduce entre 2 y 12 números enteros del ${rangeLabel}.`);
      return;
    }

    onApply(values.map((value) => value || 0));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Pencil /> Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto motion-reduce:animate-none">
        <DialogHeader>
          <DialogTitle>Editar el array</DialogTitle>
          <DialogDescription>
            Escribe entre 2 y 12 números enteros del {rangeLabel}, separados por
            comas o espacios.
          </DialogDescription>
        </DialogHeader>
        <form className="array-form" onSubmit={handleSubmit}>
          <Label htmlFor="array-values">Valores del array</Label>
          <Input
            id="array-values"
            className="font-mono"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'array-error' : undefined}
          />
          {error && (
            <Alert variant="destructive" id="array-error">
              <CircleAlert />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter className="mt-2 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setDraft(example.join(', '));
                setError('');
              }}
            >
              Usar ejemplo
            </Button>
            <Button type="submit">Aplicar array</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
