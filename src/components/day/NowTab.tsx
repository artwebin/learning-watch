import { useEffect, useRef } from 'react';
import { audio } from '../../engine/audioEngine';
import { formatTime } from '../../engine/gameEngine';
import { dayPart } from '../../engine/routine';
import { durationText, spokenTime } from '../../engine/slovenianTime';
import { currentEvent, eventsToday, nextEvent } from '../../engine/today';
import { useNow } from '../../hooks/useNow';
import { Clock } from '../Clock';
import { TikaScene } from '../Tika';
import type { DayProps } from './MyDay';

/** A real clock that also tells what comes next in the child's day. */
export const NowTab = ({ profile, onSay }: DayProps) => {
  const now = useNow();
  const time = { hour: now.getHours(), minute: now.getMinutes() };
  const { routine } = profile;
  const current = currentEvent(routine, now);
  const next = nextEvent(routine, now);

  // A chime only when something begins while the child is looking, not on every visit
  const lastEvent = useRef(current?.id);
  const begins = current?.id;
  const text = current?.text;
  useEffect(() => {
    if (begins === lastEvent.current) return;
    lastEvent.current = begins;
    if (!begins || !text) return;
    audio.playLevelUp();
    onSay(text);
  }, [begins, text, onSay]);

  return (
    <div className="now">
      <div className="now-clock">
        <Clock
          time={time}
          hourRing={time.hour >= 13}
          arc={next && next.minutes <= 60 ? { from: time.minute, minutes: next.minutes } : undefined}
        />
      </div>
      <div className="now-info">
        <p className="now-time">{formatTime(time)}</p>
        <p className="now-words">{spokenTime(time)} {dayPart(time.hour)}</p>
        {current && <p className="now-event">{current.emoji} {current.text}</p>}
        {next && (
          <p className="now-next">
            <span aria-hidden="true">{next.emoji}</span>
            <span>Do {next.until} manjka še <strong>{durationText(next.minutes)}</strong>.</span>
          </p>
        )}
        {next && next.minutes <= 60 && <p className="now-note">Pobarvani del ure kaže, koliko časa je še do takrat.</p>}
        <TikaScene outfit={profile.outfit} />
      </div>
      <ol className="now-day" aria-label="Današnji dan">
        {eventsToday(routine, now).map(event => (
          <li key={event.id} className={event === current || event.id === current?.id ? 'current' : event.minutes <= 0 ? 'past' : ''}>
            <span className="day-emoji" aria-hidden="true">{event.emoji}</span>
            <span>{event.label}</span>
            <strong>{formatTime(event.time)}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
};
