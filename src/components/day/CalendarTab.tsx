import { useEffect, useRef, useState } from 'react';
import { audio } from '../../engine/audioEngine';
import {
  createCalendarQuestion, monthGrid, MONTHS, SEASON_EMOJI, seasonOf, WEEKDAYS, weekdayIndex,
} from '../../engine/calendar';
import { useNow } from '../../hooks/useNow';
import { TikaSays } from '../GuidePanel';
import type { DayProps } from './MyDay';

export const CalendarTab = (props: DayProps) => {
  const today = useNow(30_000);
  const day = weekdayIndex(today);
  const season = seasonOf(today);
  return (
    <div className="calendar">
      <section aria-label="Danes">
        <p className="calendar-today">
          <strong>{WEEKDAYS[day]}</strong>
          <span>{today.getDate()}. {MONTHS[today.getMonth()]} {today.getFullYear()}</span>
          <span>{SEASON_EMOJI[season]} {season}</span>
        </p>
        <table className="month">
          <thead>
            <tr>{WEEKDAYS.map(name => <th key={name} scope="col"><abbr title={name}>{name.slice(0, 3)}</abbr></th>)}</tr>
          </thead>
          <tbody>
            {weeks(monthGrid(today.getFullYear(), today.getMonth())).map((week, i) => (
              <tr key={i}>
                {week.map((date, j) => (
                  <td key={j} className={date === today.getDate() ? 'today' : date !== null && date < today.getDate() ? 'past' : ''} aria-current={date === today.getDate() ? 'date' : undefined}>
                    {date}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Quiz {...props} />
    </div>
  );
};

const weeks = <T,>(days: T[]): T[][] =>
  Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));

const Quiz = ({ profile, onSay, onEarn }: DayProps) => {
  const [question, setQuestion] = useState(() => createCalendarQuestion(new Date()));
  const [wrong, setWrong] = useState<string[]>([]);
  const [isRight, setIsRight] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const answer = (option: string) => {
    if (isRight) return;
    if (option !== question.answer) {
      audio.playFail();
      setWrong([...wrong, option]);
      onSay(question.hint);
      return;
    }
    setIsRight(true);
    audio.playSuccess();
    if (wrong.length === 0) onEarn(p => ({ ...p, calendarWins: p.calendarWins + 1 }));
    timer.current = setTimeout(() => {
      const next = createCalendarQuestion(new Date(), question.text);
      setQuestion(next);
      setWrong([]);
      setIsRight(false);
      onSay(next.text);
    }, 1500);
  };

  return (
    <section className="calendar-quiz" aria-label="Vprašanje o koledarju">
      <h2>{question.text}</h2>
      <div className="guide-options">
        {question.options.map(option => (
          <button
            type="button"
            key={option}
            className={`option-btn ${isRight && option === question.answer ? 'right' : wrong.includes(option) ? 'wrong' : ''}`}
            disabled={wrong.includes(option)}
            onClick={() => answer(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <TikaSays
        outfit={profile.outfit}
        happy={isRight}
        text={isRight ? 'Tako je!' : wrong.length > 0 ? question.hint : `V prvem poskusu pravilnih: ${profile.progress.calendarWins}. Odgovarjaj in odkleni nova oblačila!`}
      />
    </section>
  );
};
