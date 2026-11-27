import type { SortStep } from './sort-step';

export function playSortSound(
  context: AudioContext | null,
  step: SortStep,
  { min, max }: { min: number; max: number },
) {
  if (context?.state !== 'running') return;

  const now = context.currentTime;

  const tone = (
    frequency: number,
    volume: number,
    delay = 0,
    duration = 0.1,
  ) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = now + delay;

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  };

  if (step.line === 'finish') {
    tone(523.25, 0.045, 0, 0.18);
    tone(659.25, 0.04, 0.055, 0.18);
    tone(783.99, 0.035, 0.11, 0.24);
  } else if (step.marks?.kind === 'write' && step.marks.indices.length > 0) {
    const value = step.array[step.marks.indices[0]];
    const pitch = 392 * 2 ** ((value - min) / (max - min));
    tone(pitch, 0.045);
  } else if (
    (step.line === 'compare' && step.marks?.indices.length === 2) ||
    step.line === 'initializeGap' ||
    step.line === 'readDigit'
  ) {
    tone(330, 0.026, 0, 0.07);
  }
}
