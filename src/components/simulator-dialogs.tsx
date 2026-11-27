import { BookOpen, CircleAlert, Pencil } from 'lucide-react';
import { type FormEvent, useState } from 'react';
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
import { exampleArray } from '@/lib/shell-sort';

export function GuideDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
          <DialogTitle>¿Cómo funciona Shell Sort?</DialogTitle>
          <DialogDescription>
            Shell Sort ordena por inserción, primero a distancia y al final
            entre vecinos.
          </DialogDescription>
        </DialogHeader>
        <ol className="guide-list">
          <li>
            <strong>Elige un salto.</strong> <code>salto</code> empieza en la
            mitad del tamaño del array. Los índices separados por ese salto
            forman un grupo.
          </li>
          <li>
            <strong>Ordena cada grupo.</strong> Guarda el valor actual en{' '}
            <code>valorActual</code> y desplaza los valores mayores para abrirle
            espacio. Por eso puedes ver un valor repetido durante un
            desplazamiento.
          </li>
          <li>
            <strong>Reduce el salto.</strong> Repite con saltos cada vez más
            pequeños. Cuando
            <code> salto = 1</code>, la última pasada ordena el array completo.
          </li>
        </ol>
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
}: {
  open: boolean;
  array: readonly number[];
  onOpenChange: (open: boolean) => void;
  onApply: (array: number[]) => void;
}) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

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
      values.some((value) => value < -99 || value > 99)
    ) {
      setError('Introduce entre 2 y 12 números enteros del −99 al 99.');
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
            Escribe entre 2 y 12 números enteros del −99 al 99, separados por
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
                setDraft(exampleArray.join(', '));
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
