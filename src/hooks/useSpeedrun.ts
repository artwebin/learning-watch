import { useEffect, useRef, useState } from 'react';

const DURATION_SECONDS = 60;

type Status = 'idle' | 'playing' | 'ended';

/** 60-second challenge. `onEnd` receives the final score once, when the time runs out. */
export function useSpeedrun(onEnd: (score: number) => void) {
  const [status, setStatus] = useState<Status>('idle');
  const [timeLeft, setTimeLeft] = useState(DURATION_SECONDS);
  const [score, setScore] = useState(0);
  const latest = useRef({ score, onEnd });

  useEffect(() => {
    latest.current = { score, onEnd };
  });

  useEffect(() => {
    if (status !== 'playing') return;
    const endsAt = Date.now() + DURATION_SECONDS * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) {
        clearInterval(timer);
        setStatus('ended');
        latest.current.onEnd(latest.current.score);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [status]);

  return {
    status,
    timeLeft,
    score,
    start: () => {
      setTimeLeft(DURATION_SECONDS);
      setScore(0);
      setStatus('playing');
    },
    addPoint: () => setScore(s => s + 1),
    reset: () => setStatus('idle'),
  };
}
