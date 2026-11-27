import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Braces,
  Check,
  Keyboard,
  Lightbulb,
  type LucideIcon,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ArrayPlot } from '@/components/array-plot';
import { SimulatorCodePanel } from '@/components/simulator-code-panel';
import { EditArrayDialog, GuideDialog } from '@/components/simulator-dialogs';
import { SiteHeader } from '@/components/site-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Kbd } from '@/components/ui/kbd';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Toggle } from '@/components/ui/toggle';
import type { CodeExamples } from '@/lib/sort-listings';
import { playSortSound } from '@/lib/sort-sound';
import type { SortStep } from '@/lib/sort-step';

export type SimulatorConfig<Step extends SortStep> = {
  title: string;
  description: string;
  icon: LucideIcon;
  category: string;
  code: CodeExamples;
  variables: readonly { name: string; description: string }[];
  example: number[];
  range: { min: number; max: number };
  randomMin: number;
  trace: (input: readonly number[]) => {
    steps: readonly Step[];
    passes: readonly number[];
  };
  passLabel: string;
  passVariable: string;
  formatPass?: (pass: number) => string;
  details?: (step: Step) => ReactNode;
  guide: { explanation: string; instructions: ReactNode };
  attribution?: string;
};

const startPlayer: {
  index: number;
  playing: boolean;
  previousIndex: number | null;
} = { index: 0, playing: false, previousIndex: null };

export function SortSimulator<Step extends SortStep>({
  config,
}: {
  config: SimulatorConfig<Step>;
}) {
  const [array, setArray] = useState(config.example);
  const [player, setPlayer] = useState(startPlayer);
  const [speed, setSpeed] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContext = useRef<AudioContext | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const { steps, passes } = useMemo(() => config.trace(array), [array, config]);
  const { index, playing, previousIndex } = player;
  const lastIndex = steps.length - 1;
  const step = steps[index];
  const previousVariables = steps[index - 1]?.variables;
  const finished = index === lastIndex;
  const forward = previousIndex !== null && previousIndex < index;
  const resize =
    previousIndex !== null && steps[previousIndex].array !== step.array;

  useEffect(() => {
    if (!playing) return;

    const timer = window.setTimeout(() => {
      setPlayer((current) => {
        if (!current.playing || current.index !== index) return current;
        const next = index + 1;
        return { index: next, playing: next < lastIndex, previousIndex: index };
      });
    }, 640 / speed);

    return () => window.clearTimeout(timer);
  }, [playing, index, lastIndex, speed]);

  const playSound = useEffectEvent((currentStep: SortStep) => {
    if (soundEnabled)
      playSortSound(audioContext.current, currentStep, config.range);
  });

  useEffect(() => {
    if (forward) playSound(step);
  }, [step, forward]);

  useEffect(
    () => () => {
      void audioContext.current?.close().catch(() => {});
      audioContext.current = null;
    },
    [],
  );

  function enableAudio() {
    if (!window.AudioContext) return;

    try {
      audioContext.current ??= new AudioContext();
      if (audioContext.current.state === 'suspended') {
        void audioContext.current.resume().catch(() => {});
      }
    } catch {
      // Playback is still usable when the browser has no audio output.
    }
  }

  function changeSound(enabled: boolean) {
    setSoundEnabled(enabled);
    if (enabled) {
      enableAudio();
    } else {
      void audioContext.current?.suspend().catch(() => {});
    }
  }

  function seek(nextIndex: number) {
    setPlayer({ ...startPlayer, index: nextIndex });
  }

  function advance(offset: number) {
    if (offset > 0 && soundEnabled) enableAudio();

    setPlayer((current) => {
      const next = Math.min(lastIndex, Math.max(0, current.index + offset));
      if (next === current.index) return { ...current, playing: false };
      return { index: next, playing: false, previousIndex: current.index };
    });
  }

  function togglePlayback() {
    if (!playing && soundEnabled) enableAudio();

    setPlayer((current) =>
      current.index === lastIndex
        ? { ...startPlayer, playing: true }
        : { ...current, playing: !current.playing },
    );
  }

  function replaceArray(values: number[]) {
    setArray(values);
    seek(0);
  }

  function randomize() {
    replaceArray(
      Array.from(
        { length: array.length },
        () =>
          config.randomMin +
          Math.floor(Math.random() * (config.range.max - config.randomMin + 1)),
      ),
    );
  }

  function changeDialog(open: boolean, setOpen: (open: boolean) => void) {
    if (open) setPlayer((current) => ({ ...current, playing: false }));
    setOpen(open);
  }

  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (
      editOpen ||
      guideOpen ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !(event.target instanceof HTMLElement) ||
      event.target.closest(
        'input, textarea, [role="slider"], [role="combobox"], [role="listbox"], [role="option"], [contenteditable]',
      )
    ) {
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    }

    if (event.code === 'Space' && !event.target.closest('button, a')) {
      event.preventDefault();
      if (!event.repeat) togglePlayback();
    }
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => onShortcut(event);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="site">
      <SiteHeader>
        <Toggle
          variant="outline"
          size="sm"
          className="sound-toggle"
          pressed={soundEnabled}
          onPressedChange={changeSound}
          aria-label="Sonido"
          title={soundEnabled ? 'Silenciar' : 'Activar sonido'}
        >
          {soundEnabled ? <Volume2 /> : <VolumeX />}
          <span className="sound-label">Sonido</span>
        </Toggle>
        <GuideDialog
          open={guideOpen}
          onOpenChange={(open) => changeDialog(open, setGuideOpen)}
          title={config.title}
          {...config.guide}
        />
      </SiteHeader>

      <main className="page-width">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">
              <span /> LABORATORIO DE ALGORITMOS
            </p>
            <h1 id="page-title">
              {config.title}
              <span className="title-accent">.</span>
            </h1>
            <p className="intro-copy">{config.description}</p>
          </div>
          <Badge variant="outline" className="algorithm-tag">
            <config.icon size={15} /> {config.category}
          </Badge>
        </section>

        <div className="workspace">
          <Card
            className="panel visual-panel gap-0 shadow-none"
            role="region"
            aria-labelledby="visual-title"
          >
            <CardHeader className="panel-heading visual-heading px-0">
              <div className="heading-label">
                <span className="panel-icon violet-icon">
                  <BarChart3 size={19} />
                </span>
                <div>
                  <h2 id="visual-title">Visualización del array</h2>
                  <p>
                    {array.length} elementos{' '}
                    <span className="text-divider">·</span> Índices desde 0
                  </p>
                </div>
              </div>
              <div className="panel-actions">
                <EditArrayDialog
                  open={editOpen}
                  array={array}
                  onOpenChange={(open) => changeDialog(open, setEditOpen)}
                  onApply={replaceArray}
                  example={config.example}
                  range={config.range}
                />
                <Button variant="outline" size="sm" onClick={randomize}>
                  <Shuffle /> Aleatorio
                </Button>
              </div>
            </CardHeader>

            <ArrayPlot
              original={array}
              step={step}
              passes={passes}
              passLabel={config.passLabel}
              currentPass={step.variables[config.passVariable]}
              formatPass={config.formatPass}
              motionDuration={
                resize ? Math.min(380, 520 / (playing ? speed : 1)) : 0
              }
            />

            {config.details?.(step)}

            <Alert
              className="step-note"
              data-finished={finished}
              role="status"
              aria-live={playing ? 'off' : 'polite'}
              aria-atomic="true"
            >
              {finished ? <Check /> : <Lightbulb />}
              <AlertTitle className="note-title line-clamp-none">
                {step.title}
              </AlertTitle>
              <AlertDescription className="note-copy">
                {step.description}
              </AlertDescription>
            </Alert>
          </Card>

          <Card
            className="panel player-panel gap-0 shadow-none"
            role="region"
            aria-labelledby="player-title"
          >
            <CardHeader className="player-heading px-0">
              <div className="heading-label">
                <span className="panel-icon small-icon mint-icon">
                  <Activity size={16} />
                </span>
                <h2 id="player-title">Controles de ejecución</h2>
              </div>
              <Badge variant="outline" className="step-count">
                Paso <strong>{index}</strong>
                <span> / {lastIndex}</span>
              </Badge>
            </CardHeader>
            <Slider
              className="h-6"
              min={0}
              max={lastIndex}
              step={1}
              value={[index]}
              onValueChange={([nextIndex]) => seek(nextIndex)}
              aria-label="Paso de la ejecución"
              aria-valuetext={`Paso ${index} de ${lastIndex}`}
            />
            <div className="player-actions">
              <Button
                variant="outline"
                size="icon"
                className="compact-player-action"
                aria-label="Reiniciar"
                title="Reiniciar"
                disabled={index === 0 && !playing}
                onClick={() => seek(0)}
              >
                <RotateCcw />
              </Button>
              <Button
                variant="outline"
                className="compact-player-action"
                aria-label="Anterior"
                onClick={() => advance(-1)}
                disabled={index === 0}
              >
                <ArrowLeft /> <span className="responsive-label">Anterior</span>
              </Button>
              <Button
                className="next-button"
                onClick={() => advance(1)}
                disabled={finished}
              >
                Siguiente <ArrowRight className="next-icon" />
              </Button>
              <Button
                variant="outline"
                className="compact-player-action"
                aria-label={
                  playing
                    ? 'Pausar'
                    : finished
                      ? 'Volver a reproducir'
                      : 'Reproducir'
                }
                onClick={togglePlayback}
              >
                {playing ? <Pause /> : <Play />}
                <span className="responsive-label">
                  {playing ? 'Pausar' : finished ? 'Repetir' : 'Reproducir'}
                </span>
              </Button>
              <div className="player-settings">
                <Separator
                  orientation="vertical"
                  className="player-separator"
                />
                <Select
                  value={String(speed)}
                  onValueChange={(value) => setSpeed(Number(value))}
                >
                  <SelectTrigger
                    className="speed-picker"
                    aria-label="Velocidad de reproducción"
                  >
                    <Timer className="speed-icon size-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    align="end"
                    className="motion-reduce:animate-none"
                  >
                    <SelectGroup>
                      <SelectLabel>Velocidad</SelectLabel>
                      <SelectItem value="0.5">0.5×</SelectItem>
                      <SelectItem value="1">1×</SelectItem>
                      <SelectItem value="2">2×</SelectItem>
                      <SelectItem value="4">4×</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          <SimulatorCodePanel
            activeLine={step.line}
            examples={config.code}
            title={config.title}
          />

          <Card
            className="panel variables-panel gap-0 shadow-none"
            role="region"
            aria-labelledby="variables-title"
          >
            <CardHeader className="variables-heading px-0">
              <div className="heading-label">
                <span className="panel-icon small-icon violet-icon">
                  <Braces size={16} />
                </span>
                <h2 id="variables-title">Variables</h2>
              </div>
              <p
                className="operation-count"
                title={`${step.reads ?? step.comparisons} ${step.reads === undefined ? 'comparaciones de valores' : 'dígitos leídos'} y ${step.writes} escrituras`}
              >
                {step.reads ?? step.comparisons}{' '}
                {step.reads === undefined ? 'comp.' : 'lecturas'} <span>·</span>{' '}
                {step.writes} escrituras
              </p>
            </CardHeader>
            <dl
              className="variable-grid"
              data-expanded={config.variables.length > 4}
            >
              {config.variables.map(({ name, description }) => (
                <div
                  className="variable"
                  key={name}
                  title={description}
                  data-defined={step.variables[name] !== undefined}
                  data-changed={
                    step.variables[name] !== previousVariables?.[name]
                  }
                >
                  <dt>
                    <span className="sr-only">{description}: </span>
                    {name}
                  </dt>
                  <dd>{step.variables[name] ?? '—'}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <footer className="page-footer">
          <div className="shortcuts">
            <Keyboard size={17} aria-hidden="true" />
            <span>
              <Kbd>←</Kbd> <Kbd>→</Kbd> Navegar
            </span>
            <span>
              <Kbd>Espacio</Kbd> Reproducir / pausar
            </span>
          </div>
          <p>
            {config.title}
            {config.attribution && (
              <>
                {' '}
                <span>·</span> {config.attribution}
              </>
            )}
          </p>
        </footer>
      </main>
    </div>
  );
}
