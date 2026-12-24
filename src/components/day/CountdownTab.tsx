import { useEffect, useState } from 'react';
import { formatTime } from '../../engine/gameEngine';
import { durationText } from '../../engine/slovenianTime';
import { countdownText, MAX_COUNTDOWN, type Countdown } from '../../engine/today';
import type { CountdownControl } from '../../hooks/useCountdown';
import { useNow } from '../../hooks/useNow';
import { BigButton } from '../ui';

const PRESETS = [
  { emoji: '🪥', label: 'Umivanje zob', minutes: 2 },
  { emoji: '🧹', label: 'Pospravljanje', minutes: 10 },
  { emoji: '📖', label: 'Branje', minutes: 15 },
  { emoji: '✏️', label: 'Domača naloga', minutes: 20 },
  { emoji: '🎮', label: 'Igra', minutes: 30 },
];

export const CountdownTab = ({ countdown }: { countdown: CountdownControl }) => {
  const [minutes, setMinutes] = useState(5);
  if (countdown.running) return <RunningCountdown countdown={countdown.running} onStop={countdown.stop} />;

  const change = (by: number) => setMinutes(m => Math.min(MAX_COUNTDOWN, Math.max(1, m + by)));
  return (
    <>
      <div className="countdown-presets">
        {PRESETS.map(({ emoji, label, minutes }) => (
          <button type="button" key={label} className="play-card" onClick={() => countdown.start(emoji, label, minutes)}>
            <span className="play-card-emoji" aria-hidden="true">{emoji}</span>
            <strong>{label}</strong>
            <span>{durationText(minutes)}</span>
          </button>
        ))}
      </div>
      <section className="countdown-own" aria-label="Svoj čas">
        <div className="countdown-minutes">
          <button type="button" onClick={() => change(-5)} aria-label="5 minut manj">−5</button>
          <button type="button" onClick={() => change(-1)} aria-label="1 minuto manj">−1</button>
          <strong aria-live="polite">{durationText(minutes)}</strong>
          <button type="button" onClick={() => change(1)} aria-label="1 minuto več">+1</button>
          <button type="button" onClick={() => change(5)} aria-label="5 minut več">+5</button>
        </div>
        <BigButton variant="success" onClick={() => countdown.start('⏳', 'Odštevanje', minutes)}>Začni</BigButton>
      </section>
    </>
  );
};

/** Keeps the screen on, because a sleeping device can't ring. */
const useWakeLock = () => {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let isGone = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock?.request('screen');
        if (isGone) void lock?.release();
      } catch {
        // Not allowed, for example with an almost empty battery.
      }
    };
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      isGone = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, []);
};

const RunningCountdown = ({ countdown: { emoji, label, total, endsAt }, onStop }: { countdown: Countdown; onStop: () => void }) => {
  const now = useNow(250);
  useWakeLock();
  const left = Math.max(0, endsAt - now.getTime());
  const end = new Date(endsAt);
  return (
    <div className="countdown-running">
      <h2>{emoji} {label}</h2>
      <Pie share={Math.min(1, left / total)} />
      <p className="now-time" role="timer">{countdownText(left)}</p>
      <p className="now-note">Konec ob {formatTime({ hour: end.getHours(), minute: end.getMinutes() })}. Medtem se lahko tudi igraš, čas teče naprej.</p>
      <button type="button" className="play-back" onClick={onStop}>Ustavi</button>
    </div>
  );
};

/** A coloured circle that gets smaller until nothing is left. */
const Pie = ({ share }: { share: number }) => {
  const angle = share * 2 * Math.PI;
  const x = 100 - 90 * Math.sin(angle);
  const y = 100 - 90 * Math.cos(angle);
  return (
    <svg className={`countdown-pie ${share < 0.1 ? 'ending' : ''}`} viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="95" fill="#FFF" stroke="#E2E8F0" strokeWidth="6" />
      {share >= 0.9999 ? <circle className="pie-left" cx="100" cy="100" r="90" /> : share > 0 && (
        <path className="pie-left" d={`M100 100 L100 10 A90 90 0 ${share > 0.5 ? 1 : 0} 0 ${x} ${y} Z`} />
      )}
      <circle cx="100" cy="100" r="7" fill="#1E1B4B" />
    </svg>
  );
};
