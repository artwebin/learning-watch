import { useEffect, useRef, useState } from 'react';
import { daysCounted, PHASE_HINTS, PHASE_TITLES, taskQuestion } from '../content';
import { audio } from '../engine/audioEngine';
import type { Time } from '../engine/clockMath';
import {
  createTask, EXACT_PHASE, formatTime, isCorrect, isUnlocked, MIXED_PHASE, PHASES, SPEEDRUN_PHASE, SPOKEN_PHASE,
  stageNumber, WINS_TO_UNLOCK, type Phase,
} from '../engine/gameEngine';
import {
  applyWin, clearMistake, countCorrect, currentStreak, DAILY_GOAL, dayKey, recordFirstAnswer, recordMistake,
  type Progress,
} from '../engine/progress';
import { newReward, type Reward } from '../engine/rewards';
import { spokenTime } from '../engine/slovenianTime';
import { useSpeedrun } from '../hooks/useSpeedrun';
import type { Profile } from '../lib/profiles';
import { speak, stopSpeaking, useCanSpeak } from '../lib/speech';
import { Clock } from './Clock';
import {
  HintModal, LegendPanel, PhaseIntroModal, RewardModal, RewardsPanel, SpeedrunEndModal, SpeedrunStartModal,
  VoiceHelpPanel,
} from './GameModals';
import { BigButton, SwitchPlayerIcon } from './ui';

type OpenModal = 'reward' | 'intro' | 'hint' | 'solution' | 'badges' | 'legend' | 'voiceHelp' | null;

/** Phases where counting minutes is the point, so the ring starts switched on. */
const RING_PHASES: readonly Phase[] = [3, 4, EXACT_PHASE];

interface Props {
  profile: Profile;
  updateProgress: (update: (progress: Progress) => Progress) => void;
  onReadAloudChange: (readAloud: boolean) => void;
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
  onSwitchPlayer: () => void;
}

export const Game = ({
  profile, updateProgress, onReadAloudChange, muted, onMutedChange, onSwitchPlayer,
}: Props) => {
  const { progress } = profile;
  const { currentPhase: phase, maxUnlockedPhase } = progress;
  const isSpeedrun = phase === SPEEDRUN_PHASE;

  const [task, setTask] = useState(() => createTask(phase, { review: progress.review, routine: profile.routine }));
  const [handTime, setHandTime] = useState<Time>(task.start);
  const [choice, setChoice] = useState<Time | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'success' | 'fail'>('idle');
  const [fails, setFails] = useState(0);
  const [modal, setModal] = useState<OpenModal>(isSpeedrun ? null : 'intro');
  const [reward, setReward] = useState<Reward | null>(null);
  const [introsSeen, setIntrosSeen] = useState<Phase[]>([phase]);
  const [isRecord, setIsRecord] = useState(false);
  const [ringChoice, setRingChoice] = useState<Partial<Record<Phase, boolean>>>({});
  const showRing = ringChoice[phase] ?? RING_PHASES.includes(phase);

  const speedrun = useSpeedrun(finalScore => {
    audio.playLevelUp();
    setIsRecord(finalScore > progress.speedrunHighscore);
    updateProgress(p => ({ ...p, speedrunHighscore: Math.max(p.speedrunHighscore, finalScore) }));
  });

  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const canSpeak = useCanSpeak();
  const readAloud = profile.readAloud && canSpeak && !muted;
  const spokenAnswer = spokenTime(task.target);

  const textToRead = (): string => {
    switch (modal) {
      case 'reward': return [
        'Čestitke!',
        reward?.phase && `Odklenjena je stopnja ${stageNumber(reward.phase)}.`,
        ...(reward?.stickers ?? []).map(s => `Nova sličica: ${s.name}.`),
        reward?.streak && 'Današnji cilj je dosežen!',
      ].filter(Boolean).join(' ');
      case 'intro': return PHASE_HINTS[phase];
      case 'hint': return PHASE_HINTS[task.kind];
      case 'solution': return `Pravilen odgovor je ${spokenAnswer}. ${PHASE_HINTS[task.kind]}`;
      case null: break;
      default: return '';
    }
    if (isSpeedrun && speedrun.status !== 'playing') return '';
    if (feedback === 'fail') return '';
    if (feedback === 'success') return isSpeedrun ? '' : spokenAnswer;
    return taskQuestion(task);
  };
  const speech = readAloud ? textToRead() : '';

  // `task` is listed because two tasks in a row can ask the same question.
  useEffect(() => {
    if (!speech) return;
    speak(speech);
    return stopSpeaking;
  }, [speech, task]);

  const nextTask = (forPhase: Phase, review = progress.review) => {
    const next = createTask(forPhase, { review, routine: profile.routine, previous: task });
    setTask(next);
    setHandTime(next.start);
    setChoice(null);
  };

  const showIntro = (forPhase: Phase) => {
    const isNew = forPhase !== SPEEDRUN_PHASE && !introsSeen.includes(forPhase);
    if (isNew) setIntrosSeen([...introsSeen, forPhase]);
    setModal(isNew ? 'intro' : null);
  };

  const changePhase = (next: Phase) => {
    if (!isUnlocked(next, maxUnlockedPhase)) return;
    updateProgress(p => ({ ...p, currentPhase: next }));
    speedrun.reset();
    setFails(0);
    nextTask(next);
    showIntro(next);
  };

  const afterFeedback = (delay: number, action?: () => void) => {
    clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => {
      setFeedback('idle');
      action?.();
    }, delay);
  };

  const toggleReadAloud = () => {
    if (!canSpeak) {
      setModal('voiceHelp');
      return;
    }
    onReadAloudChange(!readAloud);
    if (!readAloud) onMutedChange(false);
  };

  const answer = task.mode === 'choose' ? choice : handTime;

  const handleSubmit = () => {
    if (!answer) return;
    const today = dayKey(new Date());

    if (isCorrect(task, answer)) {
      setFeedback('success');
      audio.playSuccess();

      if (isSpeedrun) {
        speedrun.addPoint();
        updateProgress(p => countCorrect(p, today));
        afterFeedback(400, () => nextTask(phase));
        return;
      }

      const solvedAtOnce = fails === 0;
      const award = (p: Progress) => {
        const won = countCorrect(applyWin(p), today);
        return solvedAtOnce ? recordFirstAnswer(clearMistake(won, task), task.kind, true) : won;
      };
      const next = award(progress);
      setFails(0);
      afterFeedback(readAloud ? 2200 : 1500, () => {
        updateProgress(award);
        nextTask(next.currentPhase, next.review);
        const won = newReward(progress, next, profile.id, today);
        if (won) {
          audio.playLevelUp();
          setReward(won);
          setModal('reward');
        }
      });
      return;
    }

    setFeedback('fail');
    audio.playFail();
    if (isSpeedrun) {
      afterFeedback(500);
      return;
    }

    const isFirstAnswer = fails === 0;
    updateProgress(p => {
      const missed = recordMistake(p, task);
      return isFirstAnswer ? recordFirstAnswer(missed, task.kind, false) : missed;
    });
    const newFails = fails + 1;
    setFails(newFails >= 3 ? 0 : newFails);
    afterFeedback(1500, () => {
      if (newFails >= 3) setModal('solution');
      else if (newFails === 2) setModal('hint');
    });
  };

  const startSpeedrun = () => {
    clearTimeout(feedbackTimer.current);
    setFeedback('idle');
    nextTask(SPEEDRUN_PHASE);
    speedrun.start();
  };

  const isBusy = feedback !== 'idle';
  const winsNeeded = WINS_TO_UNLOCK[phase];
  const showUnlockProgress = phase === maxUnlockedPhase;
  const today = dayKey(new Date());
  const doneToday = progress.days[today] ?? 0;
  const streak = currentStreak(progress.days, today);

  return (
    <div className="app-container">
      <nav className="system-menu" aria-label="Meni">
        <button type="button" className="menu-btn menu-help" onClick={() => setModal('legend')} disabled={modal !== null} title="Pomoč in navodila" aria-label="Pomoč in navodila">?</button>
        <button type="button" className="menu-btn menu-badges" onClick={() => setModal('badges')} disabled={modal !== null} title="Moje nagrade" aria-label="Moje nagrade">🏆</button>
        <button
          type="button"
          className={`menu-btn menu-read ${readAloud ? 'on' : ''}`}
          onClick={toggleReadAloud}
          disabled={modal !== null && !canSpeak}
          aria-pressed={readAloud}
          title={readAloud ? 'Izklopi glasno branje' : 'Vklopi glasno branje'}
          aria-label="Glasno branje"
        >
          🗣️
        </button>
        <button
          type="button"
          className="menu-btn menu-sound"
          onClick={() => onMutedChange(!muted)}
          aria-pressed={!muted}
          title={muted ? 'Vklopi zvok' : 'Izklopi zvok'}
          aria-label="Zvok"
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button type="button" className="menu-btn menu-switch" onClick={onSwitchPlayer} title="Zamenjaj igralca" aria-label="Zamenjaj igralca">
          <SwitchPlayerIcon size={22} />
        </button>
      </nav>

      <div className="clock-column">
        <div className={`clock-wrapper ${feedback === 'success' ? 'animate-pop' : feedback === 'fail' ? 'animate-shake' : ''}`}>
          <Clock
            time={task.mode === 'choose' ? task.target : handTime}
            onChange={task.mode === 'set' && !isBusy ? setHandTime : undefined}
            snapMinutes={task.kind === EXACT_PHASE ? 1 : 5}
            minuteRing={showRing}
          />
          {feedback === 'success' && !isSpeedrun ? (
            // The clock stays visible, so the child connects the words with the hands
            <span className="feedback-words">✅ {spokenAnswer}</span>
          ) : isBusy && (
            <div className="feedback-overlay">
              <span className={`feedback-emoji ${feedback === 'success' ? 'bounce' : 'fade-out'}`}>
                {feedback === 'success' ? '✅' : '❌'}
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          className={`ring-btn ${showRing ? 'on' : ''}`}
          onClick={() => setRingChoice({ ...ringChoice, [phase]: !showRing })}
          aria-pressed={showRing}
          title={showRing ? 'Skrij minute' : 'Pokaži minute'}
          aria-label="Minute okoli ure"
        >
          min
        </button>
      </div>

      <div className="info-column game-info">
        <header className="game-header">
          <div className="badge">
            <span className="emoji">{profile.avatar}</span>
            <span className="badge-text">{profile.name}</span>
            <span className="divider" />
            <span className="emoji">⭐</span>
            <span>{progress.score}</span>
          </div>
          <select
            value={phase}
            onChange={e => changePhase(Number(e.target.value) as Phase)}
            disabled={isBusy}
            className="badge phase-dropdown"
            aria-label="Stopnja"
          >
            {PHASES.map(p => (
              <option key={p} value={p} disabled={!isUnlocked(p, maxUnlockedPhase)}>
                Stopnja {stageNumber(p)} {isUnlocked(p, maxUnlockedPhase) ? '' : '🔒'}
              </option>
            ))}
          </select>
        </header>

        <main className="instruction-card">
          <div className={`phase-badge ${task.isReview || task.scene ? 'review' : ''}`}>
            {task.isReview ? '🔁 Ponovimo to nalogo!' : task.scene ? `${task.scene.emoji} ${task.scene.text}` : phase === MIXED_PHASE ? `Mešano: ${PHASE_TITLES[task.kind]}` : PHASE_TITLES[phase]}
          </div>

          <h1 className={`task-title ${task.kind === 7 ? 'task-story' : ''}`}>
            {task.kind === 7 || task.mode === 'choose' ? taskQuestion(task) : (
              <>
                Nastavi uro na:
                <span className={task.scene?.part ? 'with-part' : ''}>
                  {task.kind === SPOKEN_PHASE
                    ? <span className="task-time task-words">{spokenAnswer}</span>
                    : <span className="task-time">{formatTime(task.target)}</span>}
                  {task.scene?.part && <span className="task-part"> {task.scene.part}</span>}
                </span>
              </>
            )}
          </h1>

          {task.mode === 'choose' && (
            <div className={`options-grid ${task.kind === SPOKEN_PHASE ? 'options-words' : ''}`}>
              {task.options.map(({ time, label }) => {
                const isSelected = choice === time;
                return (
                  <button
                    type="button"
                    key={label}
                    className={`option-btn ${isSelected ? 'selected' : ''}`}
                    aria-pressed={isSelected}
                    disabled={isBusy}
                    onClick={() => {
                      setChoice(time);
                      if (readAloud) speak(label);
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </main>

        <div className="control-panel">
          <BigButton
            variant={feedback === 'success' ? 'success' : feedback === 'fail' ? 'fail' : 'primary'}
            onClick={handleSubmit}
            disabled={isBusy || !answer || (isSpeedrun && speedrun.status !== 'playing')}
          >
            {feedback === 'idle' ? 'Preveri' : feedback === 'success' ? 'Odlično!' : 'Poskusi znova'}
          </BigButton>

          {!isSpeedrun && (
            <p className="unlock-progress">
              {showUnlockProgress && (
                <span>Nova stopnja: {Math.min(progress.phaseWins[phase] ?? 0, winsNeeded)} / {winsNeeded}</span>
              )}
              <span>
                🔥 {doneToday < DAILY_GOAL ? `Danes: ${doneToday} / ${DAILY_GOAL}`
                  : streak > 1 ? `${daysCounted(streak)} zapored` : 'Danes opravljeno!'}
              </span>
            </p>
          )}
          {isSpeedrun && speedrun.status === 'playing' && (
            <div className={`speedrun-status ${speedrun.timeLeft <= 10 ? 'hurry' : ''}`}>
              <span>⏱️ Preostali čas: {speedrun.timeLeft} s</span>
              <span>⭐ {speedrun.score}</span>
            </div>
          )}
        </div>
      </div>

      {isSpeedrun && speedrun.status === 'idle' && (
        <SpeedrunStartModal
          highscore={progress.speedrunHighscore}
          onStart={startSpeedrun}
          onExit={() => changePhase(MIXED_PHASE)}
        />
      )}
      {isSpeedrun && speedrun.status === 'ended' && (
        <SpeedrunEndModal
          score={speedrun.score}
          isRecord={isRecord}
          onRepeat={startSpeedrun}
          onExit={() => changePhase(MIXED_PHASE)}
        />
      )}

      {modal === 'reward' && reward && (
        <RewardModal reward={reward} onClose={() => (reward.phase ? showIntro(reward.phase) : setModal(null))} />
      )}
      {modal === 'intro' && <PhaseIntroModal phase={phase} onClose={() => setModal(null)} />}
      {modal === 'hint' && <HintModal task={task} showSolution={false} onClose={() => setModal(null)} />}
      {modal === 'solution' && (
        <HintModal
          task={task}
          showSolution
          onClose={() => {
            setModal(null);
            nextTask(phase);
          }}
        />
      )}
      {modal === 'badges' && <RewardsPanel profile={profile} onClose={() => setModal(null)} />}
      {modal === 'legend' && <LegendPanel onClose={() => setModal(null)} />}
      {modal === 'voiceHelp' && <VoiceHelpPanel onClose={() => setModal(null)} />}
    </div>
  );
};
