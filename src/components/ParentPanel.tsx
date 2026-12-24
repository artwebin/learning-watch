import { useState } from 'react';
import { PHASE_NAMES } from '../content';
import { formatTime, isUnlocked, MIXED_PHASE, PHASES, SPEEDRUN_PHASE, stageNumber, STORY_PHASES, WINS_TO_UNLOCK } from '../engine/gameEngine';
import { isPhaseFinished } from '../engine/progress';
import { lastWeek, skillReport, weakSkills, type Rating } from '../engine/report';
import { spokenTime } from '../engine/slovenianTime';
import type { Routine } from '../engine/routine';
import type { Profile } from '../lib/profiles';
import type { Chore } from '../engine/chores';
import { ChoreEditor } from './ChoreEditor';
import { RoutineEditor } from './RoutineEditor';
import { Panel } from './ui';

const RATINGS: Record<Rating, string> = {
  good: '✅ Gre dobro',
  practice: '🟡 Še vadi',
  help: '🟠 Potrebuje pomoč',
};

const WeekChart = ({ profile }: { profile: Profile }) => {
  const week = lastWeek(profile.progress, new Date());
  const max = Math.max(1, ...week.map(d => d.correct));
  return (
    <ol className="week-chart">
      {week.map(({ date, correct }, i) => (
        <li key={date.getTime()} title={`${date.toLocaleDateString('sl')}: ${correct}`}>
          <span className="week-value">{correct}</span>
          <span className="week-track" aria-hidden="true">
            <span className="week-bar" style={{ height: `${(correct / max) * 100}%` }} />
          </span>
          <span className="week-day">{i === 6 ? 'danes' : date.toLocaleDateString('sl', { weekday: 'short' })}</span>
        </li>
      ))}
    </ol>
  );
};

const Report = ({ profile }: { profile: Profile }) => {
  const { progress } = profile;
  const week = lastWeek(progress, new Date());
  const weak = weakSkills(progress);

  return (
    <>
      <dl className="stat-row">
        <div><dt>Pravilni v 7 dneh</dt><dd>{week.reduce((sum, d) => sum + d.correct, 0)}</dd></div>
        <div><dt>Dnevi z vajo</dt><dd>{week.filter(d => d.correct > 0).length} / 7</dd></div>
        <div><dt>Vse zvezdice</dt><dd>{progress.score}</dd></div>
      </dl>

      <h3>Pravilni odgovori po dnevih</h3>
      <WeekChart profile={profile} />

      <h3>Kaj vaditi</h3>
      {weak.length > 0 && <p>Največ težav: <strong>{weak.slice(0, 3).map(p => PHASE_NAMES[p]).join(', ')}</strong>.</p>}
      {progress.review.length > 0 && (
        <>
          <p className="list-lead">Te naloge še niso uspele v prvem poskusu in se bodo v igri ponovile:</p>
          <ul className="review-list">
            {[...progress.review].reverse().slice(0, 8).map(item => (
              <li key={`${item.kind}-${item.hour}-${item.minute}`}>
                {STORY_PHASES.includes(item.kind)
                  ? PHASE_NAMES[item.kind]
                  : <><strong>{formatTime(item)}</strong> {spokenTime(item)}</>}
              </li>
            ))}
          </ul>
        </>
      )}
      {weak.length === 0 && progress.review.length === 0 && <p>Trenutno ni nič posebnega.</p>}

      <h3>Stopnje</h3>
      <p className="list-lead">Ocena upošteva zadnjih 10 nalog vsake vrste in prikaže, koliko jih je uspelo v prvem poskusu.</p>
      <div className="table-scroll">
        <table className="stage-table">
          <thead>
            <tr><th scope="col">Stopnja</th><th scope="col">Opravljeno</th><th scope="col">V prvem poskusu</th></tr>
          </thead>
          <tbody>
            {PHASES.map(phase => {
              const { answers, firstTry, rating } = skillReport(progress, phase);
              const wins = progress.phaseWins[phase] ?? 0;
              return (
                <tr key={phase}>
                  <th scope="row">{stageNumber(phase)}. {PHASE_NAMES[phase]}</th>
                  <td>
                    {phase === SPEEDRUN_PHASE && progress.speedrunHighscore > 0 ? `⚡ rekord ${progress.speedrunHighscore}`
                      : isPhaseFinished(progress, phase) ? '🏅 Da'
                      : !isUnlocked(phase, progress.maxUnlockedPhase) ? '🔒 Zaklenjeno'
                      : phase === SPEEDRUN_PHASE ? 'Še ne'
                      : `${wins} / ${WINS_TO_UNLOCK[phase]}`}
                  </td>
                  <td>
                    {phase === MIXED_PHASE || phase === SPEEDRUN_PHASE ? 'šteje pri vrsti naloge'
                      : answers === 0 ? '–'
                      : <>{firstTry} / {answers} {rating && <span className="rating">{RATINGS[rating]}</span>}</>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export const ParentPanel = ({ profiles, onRoutineChange, onChoresChange, onClose }: {
  profiles: Profile[];
  onRoutineChange: (id: string, routine: Routine) => void;
  onChoresChange: (id: string, chores: Chore[] | null) => void;
  onClose: () => void;
}) => {
  const [shownId, setShownId] = useState(profiles[0].id);
  const [section, setSection] = useState<'progress' | 'day' | 'chores'>('progress');
  const shown = profiles.find(p => p.id === shownId) ?? profiles[0];

  return (
    <Panel wide title="📊 Za starše" onClose={onClose}>
      {profiles.length > 1 && (
        <div className="child-tabs" role="group" aria-label="Otrok">
          {profiles.map(p => (
            <button type="button" key={p.id} className={p === shown ? 'selected' : ''} aria-pressed={p === shown} onClick={() => setShownId(p.id)}>
              {p.avatar} {p.name}
            </button>
          ))}
        </div>
      )}
      {profiles.length === 1 && <p className="only-child">{shown.avatar} {shown.name}</p>}
      <div className="child-tabs" role="group" aria-label="Prikaz">
        <button type="button" className={section === 'progress' ? 'selected' : ''} aria-pressed={section === 'progress'} onClick={() => setSection('progress')}>Napredek</button>
        <button type="button" className={section === 'day' ? 'selected' : ''} aria-pressed={section === 'day'} onClick={() => setSection('day')}>Otrokov dan</button>
        <button type="button" className={section === 'chores' ? 'selected' : ''} aria-pressed={section === 'chores'} onClick={() => setSection('chores')}>Opravila</button>
      </div>
      {section === 'progress'
        ? <Report profile={shown} />
        : section === 'chores' ? <ChoreEditor key={shown.id} chores={shown.chores} onChange={chores => onChoresChange(shown.id, chores)} />
        : <RoutineEditor key={shown.id} routine={shown.routine} onChange={routine => onRoutineChange(shown.id, routine)} />}
    </Panel>
  );
};
