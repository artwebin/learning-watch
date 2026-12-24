import { useEffect, useState } from 'react';
import { audio } from '../engine/audioEngine';
import type { Countdown } from '../engine/today';

/** Kept for this tab only, so that a reload doesn't lose a running countdown. */
const KEY = 'watchCountdown';

const load = (): Countdown | null => {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Countdown | null;
    return raw && raw.total > 0 && Number.isFinite(raw.endsAt) ? raw : null;
  } catch {
    return null;
  }
};

const save = (countdown: Countdown | null) => {
  try {
    if (countdown) sessionStorage.setItem(KEY, JSON.stringify(countdown));
    else sessionStorage.removeItem(KEY);
  } catch {
    // It still runs, it just won't survive a reload.
  }
};

/** One countdown for the whole app; it keeps running while the child does something else. */
export function useCountdown() {
  const [running, setRunning] = useState<Countdown | null>(load);
  const [finished, setFinished] = useState<Countdown | null>(null);

  useEffect(() => save(running), [running]);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setRunning(null);
      setFinished(running);
    }, Math.max(0, running.endsAt - Date.now()));
    return () => clearTimeout(timer);
  }, [running]);

  useEffect(() => {
    if (!finished) return;
    audio.playLevelUp();
    const timers = [1500, 3000].map(ms => setTimeout(() => audio.playLevelUp(), ms));
    return () => timers.forEach(clearTimeout);
  }, [finished]);

  return {
    running,
    finished,
    start: (emoji: string, label: string, minutes: number) => {
      const total = minutes * 60_000;
      setRunning({ emoji, label, total, endsAt: Date.now() + total });
    },
    stop: () => setRunning(null),
    dismiss: () => setFinished(null),
  };
}

export type CountdownControl = ReturnType<typeof useCountdown>;
