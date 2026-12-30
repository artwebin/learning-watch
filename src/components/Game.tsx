import { useCallback, useEffect, useRef, useState } from 'react';
import { daysCounted, PHASE_NAMES, PHASE_THEMES, PHASE_TITLES, PLACES, taskQuestion } from '../content';
import { audio } from '../engine/audioEngine';
import { faceTime, minutesMoved, type Time } from '../engine/clockMath';
import { diagnose, helpGuide, lessonGuide } from '../engine/coach';
import {
  createTask, DURATION_PHASE, EXACT_PHASE, formatTime, isCorrect, isInWords, isMix, isUnlocked, MIRROR_PHASE, MIXED_PHASE, PHASES,
  ROMAN_PHASE, SPEEDRUN_PHASE, spokenAnswer, stageNumber, type Phase,
} from '../engine/gameEngine';
import { advanceMission, missionOn } from '../engine/mission';
import { nextGear, ownedGear, type Outfit } from '../engine/outfit';
import {
  applyWin, clearMistake, countCorrect, currentStreak, DAILY_GOAL, dayKey, finishSpeedrun, markLesson, needsLesson,
  recordFirstAnswer, recordMistake, type Progress,
} from '../engine/progress';
import { newReward, type Reward } from '../engine/rewards';
import { countdownText } from '../engine/today';
import { useCountdown } from '../hooks/useCountdown';
import { useGuide } from '../hooks/useGuide';
import { useNow } from '../hooks/useNow';
import { useSpeedrun } from '../hooks/useSpeedrun';
import type { Profile } from '../lib/profiles';
import { speak, stopSpeaking, useCanSpeak } from '../lib/speech';
import { Icon } from './art/icons';
import { IslandArt } from './art/IslandArt';
import { Scenery } from './art/Scenery';
import { Clock } from './Clock';
import { MyDay, type DayTab } from './day/MyDay';
import { LegendPanel, RewardModal, Rewards, SpeedrunEndModal, SpeedrunStartModal, VoiceHelpPanel } from './GameModals';
import { GuidePanel, TikaSays } from './GuidePanel';
import { Home } from './Home';
import { Hub, type HubTab } from './Hub';
import { Playground } from './play/Playground';
import { StageProgress } from './StageProgress';
import { Tika } from './Tika';
import { BigButton, Modal } from './ui';
import { Wardrobe } from './Wardrobe';
import { WorldMap } from './WorldMap';

type OpenPanel = 'legend' | 'voiceHelp' | null;

/** Phases where counting minutes is the point, so the ring starts switched on. */
const RING_PHASES: readonly Phase[] = [3, 4, EXACT_PHASE];

/** The same for the ring with hours 13-24. */
const HOUR_RING_PHASES: readonly Phase[] = [5];

/** After this long without a move, Tika asks whether the child is stuck. */
const IDLE_MS = 30_000;

/** Tika's words beside the task. */
interface Tip {
  text: string;
  /** Adds a button that starts the help. */
  offer?: boolean;
  /** Read the task aloud after it. */
  withTask?: boolean;
}

interface Props {
  profile: Profile;
  /** The other children on this device. */
  rivals: Profile[];
  updateProgress: (update: (progress: Progress) => Progress) => void;
  onReadAloudChange: (readAloud: boolean) => void;
  onOutfitChange: (outfit: Outfit) => void;
  onWardrobeSeen: () => void;
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
  onSwitchPlayer: () => void;
}

export const Game = ({
  profile, rivals, updateProgress, onReadAloudChange, onOutfitChange, onWardrobeSeen, muted, onMutedChange, onSwitchPlayer,
}: Props) => {
  const { progress } = profile;
  const { currentPhase: phase, maxUnlockedPhase } = progress;
  const isSpeedrun = phase === SPEEDRUN_PHASE;

  const [task, setTask] = useState(() => createTask(phase, { review: progress.review, routine: profile.routine }));
  const [handTime, setHandTime] = useState<Time>(task.start);
  const [choice, setChoice] = useState<Time | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'success' | 'fail'>('idle');
  const [fails, setFails] = useState(0);
  /** Place in the main menu; null while the child solves tasks. */
  const [tab, setTab] = useState<HubTab | null>('map');
  /** Window with instructions, over anything else. */
  const [panel, setPanel] = useState<OpenPanel>(null);
  const inTask = tab === null && panel === null;
  const [reward, setReward] = useState<Reward | null>(null);
  /** The place Tika walks from on the map after a new one has opened. */
  const [arrivingFrom, setArrivingFrom] = useState<Phase | null>(null);
  const [dayTab, setDayTab] = useState<DayTab>('now');
  const countdown = useCountdown();
  /** This task was solved together with Tika, so it doesn't count as known. */
  const [helped, setHelped] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const [isRecord, setIsRecord] = useState(false);
  const [ringChoice, setRingChoice] = useState<Partial<Record<Phase, boolean>>>({});
  const [hourRingChoice, setHourRingChoice] = useState<Partial<Record<Phase, boolean>>>({});
  const showRing = ringChoice[phase] ?? RING_PHASES.includes(phase);
  const showHourRing = hourRingChoice[phase] ?? HOUR_RING_PHASES.includes(phase);

  const isDuration = task.kind === DURATION_PHASE;
  /** For a duration the child turns the clock only to count; the answer is still one of the options. */
  const canTurn = task.mode === 'set' || isDuration;

  const guide = useGuide((kind, time, message) => {
    if (kind === 'lesson') updateProgress(p => markLesson(p, phase));
    else if (canTurn) setHandTime(time);
    setTip({ text: message, offer: kind === 'lesson', withTask: kind === 'lesson' });
  });
  const { run, step } = guide;

  /** For everything outside the tasks: changes the progress and shows at once what was won. */
  const earn = (update: (progress: Progress) => Progress) => {
    updateProgress(update);
    const won = newReward(progress, update(progress), profile.id, dayKey(new Date()));
    if (!won) return;
    audio.playLevelUp();
    setReward(won);
  };

  /** In a round of a game the stars are saved right away, but one celebration at the end is enough. */
  const latest = useRef(progress);
  useEffect(() => { latest.current = progress; });
  const beforeRound = useRef<Progress | null>(null);
  const playRound = (update: (progress: Progress) => Progress) => {
    beforeRound.current ??= latest.current;
    updateProgress(update);
  };
  const endRound = () => {
    const won = beforeRound.current && newReward(beforeRound.current, latest.current, profile.id, dayKey(new Date()));
    beforeRound.current = null;
    if (won) setReward(won);
  };

  const speedrun = useSpeedrun(finalScore => {
    audio.playLevelUp();
    setIsRecord(finalScore > progress.speedrunHighscore);
    earn(p => finishSpeedrun(p, finalScore));
  });

  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const canSpeak = useCanSpeak();
  const readAloud = profile.readAloud && canSpeak && !muted;
  const answerText = spokenAnswer(task);

  const textToRead = (): string => {
    if (reward) {
      return [
        'Čestitke!',
        reward.phase && `Odklenjena je stopnja ${stageNumber(reward.phase)}.`,
        ...reward.stickers.map(s => `Nova sličica: ${s.name}.`),
        ...reward.gear.map(g => `Novo za Tiko: ${g.name}.`),
        reward.home && 'Odprta je Tikina hišica!',
        reward.mission && 'Tikina naloga dneva je opravljena!',
        reward.streak && 'Današnji cilj je dosežen!',
      ].filter(Boolean).join(' ');
    }
    if (!inTask) return '';
    if (isSpeedrun && speedrun.status !== 'playing') return '';
    if (run) return guide.text;
    if (feedback === 'fail') return '';
    if (feedback === 'success') return isSpeedrun ? '' : answerText;
    if (tip) return tip.withTask ? `${tip.text} ${taskQuestion(task)}` : tip.text;
    return taskQuestion(task);
  };
  const say = useCallback((text: string) => { if (readAloud) speak(text); }, [readAloud]);
  const speech = readAloud ? textToRead() : '';

  // `task` is listed because two tasks in a row can ask the same question.
  useEffect(() => {
    if (!speech) return;
    speak(speech);
    return stopSpeaking;
  }, [speech, task, run?.misses]);

  const canOfferHelp = inTask && !reward && !run && !tip && feedback === 'idle' && !isSpeedrun;
  useEffect(() => {
    if (!canOfferHelp) return;
    const timer = setTimeout(
      () => setTip({ text: 'Se je kaj zataknilo? Z veseljem ti pomagam!', offer: true }), IDLE_MS,
    );
    return () => clearTimeout(timer);
  }, [canOfferHelp, task, handTime, choice]);

  const nextTask = (forPhase: Phase, review = progress.review) => {
    const next = createTask(forPhase, { review, routine: profile.routine, previous: task });
    setTask(next);
    setHandTime(next.start);
    setChoice(null);
    setFails(0);
    setHelped(false);
    setTip(null);
  };

  const startLesson = (forPhase: Phase) => {
    const lesson = lessonGuide(forPhase);
    if (lesson) guide.start('lesson', lesson, task.start);
  };

  /** Goes to a place on the map; the first time with a lesson. */
  const enter = (next: Phase, withLesson = needsLesson(progress, next)) => {
    if (!isUnlocked(next, maxUnlockedPhase)) return;
    setTab(null);
    setArrivingFrom(null);
    if (next !== phase) {
      updateProgress(p => ({ ...p, currentPhase: next }));
      speedrun.reset();
      guide.stop();
      nextTask(next);
    }
    if (withLesson) startLesson(next);
  };

  const goTo = (next: HubTab) => {
    if (isSpeedrun) speedrun.reset();
    if (tab === 'wardrobe' && next !== tab) onWardrobeSeen();
    setArrivingFrom(null);
    setDayTab('now');
    setTab(next);
  };

  const openCountdown = () => {
    goTo('day');
    setDayTab('countdown');
  };

  const closeReward = () => {
    const opened = reward?.phase;
    setReward(null);
    if (!opened) return;
    setArrivingFrom(PHASES[PHASES.indexOf(opened) - 1]);
    // After a speedrun the child first sees the result
    if (!isSpeedrun) setTab('map');
  };

  const leaveSpeedrun = () => {
    if (!arrivingFrom) return enter(MIXED_PHASE);
    speedrun.reset();
    setTab('map');
  };

  const startHelp = () => {
    if (fails === 0 && !helped) {
      updateProgress(p => recordFirstAnswer(recordMistake(p, task), task.kind, false));
    }
    setHelped(true);
    setTip(null);
    setChoice(null);
    guide.start('help', helpGuide(task, handTime), canTurn ? handTime : task.target);
  };

  const exitGuide = () => {
    if (run?.kind === 'lesson') updateProgress(p => markLesson(p, phase));
    else if (run && canTurn) setHandTime(run.time);
    guide.stop();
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
      setPanel('voiceHelp');
      return;
    }
    onReadAloudChange(!readAloud);
    if (!readAloud) onMutedChange(false);
  };

  const answer = task.mode === 'choose' ? choice : handTime;

  const handleSubmit = () => {
    if (!answer) return;
    const today = dayKey(new Date());
    setTip(null);

    if (isCorrect(task, answer)) {
      setFeedback('success');
      if (isDuration) setHandTime(faceTime(task.target)); // paints the time that has passed
      audio.playSuccess();

      if (isSpeedrun) {
        speedrun.addPoint();
        updateProgress(p => countCorrect(p, today));
        afterFeedback(400, () => nextTask(phase));
        return;
      }

      const solvedAtOnce = fails === 0 && !helped;
      const award = (p: Progress) => {
        const won = countCorrect(applyWin(p), today);
        return solvedAtOnce ? advanceMission(recordFirstAnswer(clearMistake(won, task), task.kind, true), 'tasks', today) : won;
      };
      const next = award(progress);
      afterFeedback(readAloud ? 2200 : 1500, () => {
        updateProgress(award);
        nextTask(next.currentPhase, next.review);
        const won = newReward(progress, next, profile.id, today);
        if (won) {
          audio.playLevelUp();
          setReward(won);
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

    const isFirstAnswer = fails === 0 && !helped;
    updateProgress(p => {
      const missed = recordMistake(p, task);
      return isFirstAnswer ? recordFirstAnswer(missed, task.kind, false) : missed;
    });
    setFails(fails + 1);
    afterFeedback(1200, () => {
      if (fails === 0) setTip({ text: diagnose(task, answer), offer: true });
      else startHelp();
    });
  };

  const startSpeedrun = () => {
    clearTimeout(feedbackTimer.current);
    setFeedback('idle');
    nextTask(SPEEDRUN_PHASE);
    speedrun.start();
  };

  const isBusy = feedback !== 'idle';
  const action = step?.action;
  const movesHand = action?.type === 'minute' || action?.type === 'hour' || action?.type === 'advance';
  const moved = run && action?.type === 'advance' ? minutesMoved(action.start, run.time) : 0;
  const guideClock = run && step && action && {
    time: run.time,
    onChange: movesHand ? guide.moveHands : undefined,
    onRelease: guide.releaseHand,
    movable: action.type === 'hour' ? 'hour' as const : 'minute' as const,
    onPick: action.type === 'pick' ? guide.answer : undefined,
    snapMinutes: action.type === 'minute' ? action.snap ?? 5 : 5,
    minuteRing: step.minuteRing || showRing,
    hourRing: step.hourRing || showHourRing,
    mirrored: step.mirrored,
    focus: step.focus,
    arc: !step.arc ? undefined
      : action.type !== 'advance' ? { from: 0, minutes: run.time.minute }
      : action.minutes < 0 ? { from: run.time.minute, minutes: -moved }
      : { from: action.start.minute, minutes: moved },
    glow: guide.revealed && action.type === 'pick' ? action.number : undefined,
    ghost: !guide.revealed ? undefined
      : action.type === 'hour' ? { hand: 'hour' as const, time: action.time }
      : action.type === 'minute' ? { hand: 'minute' as const, time: { hour: 12, minute: action.minute } }
      : action.type === 'advance' ? { hand: 'minute' as const, time: { hour: 12, minute: (action.start.minute + action.minutes + 60) % 60 } }
      : undefined,
  };
  const counter = action?.type === 'minute' ? `${run?.time.minute} min`
    : action?.type === 'advance' ? `${moved > 0 ? '+' : ''}${moved} min`.replace('-', '−') : null;
  const today = dayKey(new Date());
  const doneToday = progress.days[today] ?? 0;
  const streak = currentStreak(progress.days, today);
  const gearGoal = nextGear(progress);

  /** The same in the tasks and in the main menu. */
  const tools = (
    <>
      {countdown.running && <CountdownChip endsAt={countdown.running.endsAt} onClick={openCountdown} />}
      <button type="button" className="tool tool-help" onClick={() => setPanel('legend')} title="Pomoč in navodila" aria-label="Pomoč in navodila"><Icon name="help" /></button>
      <button
        type="button"
        className={`tool ${readAloud ? 'on' : ''}`}
        onClick={toggleReadAloud}
        aria-pressed={readAloud}
        title={readAloud ? 'Izklopi glasno branje' : 'Vklopi glasno branje'}
        aria-label="Glasno branje"
      >
        <Icon name="read" />
      </button>
      <button
        type="button"
        className="tool"
        onClick={() => onMutedChange(!muted)}
        aria-pressed={!muted}
        title={muted ? 'Vklopi zvok' : 'Izklopi zvok'}
        aria-label="Zvok"
      >
        <Icon name={muted ? 'muted' : 'sound'} />
      </button>
    </>
  );

  const hub = tab && (
    <Hub
      profile={profile}
      tab={tab}
      newGear={ownedGear(progress).filter(g => !profile.seenGear.includes(g.id)).length}
      hasMission={!missionOn(progress, today).done}
      onGo={goTo}
      onSwitchPlayer={() => {
        if (tab === 'wardrobe') onWardrobeSeen();
        onSwitchPlayer();
      }}
      tools={tools}
    >
      {tab === 'map' && (
        <WorldMap
          profile={profile}
          arrivingFrom={arrivingFrom}
          onPlay={next => enter(next)}
          onLesson={next => enter(next, true)}
          onSay={say}
        />
      )}
      {tab === 'playground' && (
        <Playground
          profile={profile}
          rivals={rivals}
          onSay={say}
          onEarn={earn}
          onPlay={playRound}
          onRoundEnd={endRound}
          onMap={() => goTo('map')}
        />
      )}
      {tab === 'home' && (
        <Home profile={profile} onSay={say} onChange={updateProgress} onEarn={earn} onPlay={playRound} onRoundEnd={endRound} onMap={() => goTo('map')} />
      )}
      {tab === 'day' && <MyDay key={dayTab} profile={profile} countdown={countdown} firstTab={dayTab} onSay={say} onEarn={earn} />}
      {tab === 'wardrobe' && <Wardrobe profile={profile} onChange={onOutfitChange} />}
      {tab === 'rewards' && <Rewards profile={profile} />}
    </Hub>
  );

  const tasks = !tab && (
    <div className="game-screen">
      <Scenery theme={PHASE_THEMES[phase]} />
      <header className="game-bar">
        <button type="button" className="to-map" onClick={() => goTo('map')} disabled={isBusy} aria-label="Zemljevid">
          <Icon name="map" /><span>Zemljevid</span>
        </button>
        <div className="game-place">
          <IslandArt phase={phase} />
          <div>
            <strong><span className="stage-number">{stageNumber(phase)}</span><span className="game-place-name">{PLACES[phase].name}</span></strong>
            <StageProgress progress={progress} phase={phase} />
          </div>
        </div>
        <span className="stat" title="Zvezdice"><Icon name="star" />{progress.score}</span>
        <div className="tools">{tools}</div>
      </header>

      <div className="app-container">
      <div className="clock-column">
        <div className={`clock-wrapper ${feedback === 'success' ? 'animate-pop' : feedback === 'fail' ? 'animate-shake' : ''}`}>
          {guideClock ? <Clock {...guideClock} roman={task.kind === ROMAN_PHASE} /> : (
            <Clock
              time={canTurn ? handTime : task.target}
              onChange={canTurn && !isBusy ? setHandTime : undefined}
              movable={isDuration ? 'minute' : undefined}
              arc={isDuration ? { from: task.start.minute, minutes: minutesMoved(task.start, handTime) } : undefined}
              snapMinutes={task.kind === EXACT_PHASE ? 1 : 5}
              minuteRing={showRing}
              hourRing={showHourRing}
              roman={task.kind === ROMAN_PHASE}
              mirrored={task.kind === MIRROR_PHASE && feedback !== 'success'}
            />
          )}
          {counter && <span className="feedback-words minute-count">{counter}</span>}
          {feedback === 'success' && !isSpeedrun ? (
            // The clock stays visible, so the child connects the words with the hands
            <span className="feedback-words">✅ {answerText}</span>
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
        <button
          type="button"
          className={`ring-btn ring-btn-hours ${showHourRing ? 'on' : ''}`}
          onClick={() => setHourRingChoice({ ...hourRingChoice, [phase]: !showHourRing })}
          aria-pressed={showHourRing}
          title={showHourRing ? 'Skrij popoldanske ure' : 'Pokaži popoldanske ure'}
          aria-label="Popoldanske ure okoli ure"
        >
          24h
        </button>
      </div>

      <div className="info-column game-info">
        <main className={`instruction-card ${run || tip ? 'guided' : ''}`}>
          {run?.kind !== 'lesson' && (
            <>
              <div className={`phase-badge ${task.isReview || task.scene ? 'review' : ''}`}>
                {task.isReview ? '🔁 Ponovimo to nalogo!' : task.scene ? `${task.scene.emoji} ${task.scene.text}` : isMix(phase) && !isSpeedrun ? `Mešano: ${PHASE_TITLES[task.kind]}` : PHASE_TITLES[phase]}
              </div>

              <h1 className={`task-title ${task.story ? 'task-story' : ''}`}>
                {task.story || task.mode === 'choose' ? taskQuestion(task) : (
                  <>
                    Nastavi uro na:
                    <span className={task.scene?.part ? 'with-part' : ''}>
                      {isInWords(task.kind)
                        ? <span className="task-time task-words">{answerText}</span>
                        : <span className="task-time">{formatTime(task.target)}</span>}
                      {task.scene?.part && <span className="task-part"> {task.scene.part}</span>}
                    </span>
                  </>
                )}
              </h1>
            </>
          )}

          {run && step && (
            <>
              {run.kind === 'lesson' && <div className="phase-badge review lesson-badge">🎓 Lekcija: {PHASE_NAMES[phase]}</div>}
              <GuidePanel
                step={step}
                text={guide.text}
                outfit={profile.outfit}
                index={run.index}
                total={run.guide.steps.length}
                misses={run.misses}
                revealed={guide.revealed}
                exitLabel={run.kind === 'lesson' ? 'Preskoči lekcijo' : 'Poskusim brez pomoči'}
                onAnswer={guide.answer}
                onExit={exitGuide}
              />
            </>
          )}

          {!run && task.mode === 'choose' && (
            <div className={`options-grid ${isInWords(task.kind) || isDuration ? 'options-words' : ''}`}>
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

        {!run && (
          <div className="control-panel">
            {tip && (
              <TikaSays text={tip.text} outfit={profile.outfit} happy={!tip.offer || tip.withTask}>
                {tip.offer && <button type="button" className="help-btn" onClick={startHelp}>Pomagaj mi 🤝</button>}
              </TikaSays>
            )}
            <div className="answer-row">
              {!isSpeedrun && !tip && (
                <button type="button" className="tika-btn" onClick={startHelp} disabled={isBusy} title="Pomagaj mi" aria-label="Pomagaj mi">
                  <Tika outfit={profile.outfit} />
                  <span>Pomoč</span>
                </button>
              )}
              <BigButton
                variant={feedback === 'success' ? 'success' : feedback === 'fail' ? 'fail' : 'primary'}
                onClick={handleSubmit}
                disabled={isBusy || !answer || (isSpeedrun && speedrun.status !== 'playing')}
              >
                {feedback === 'idle' ? 'Preveri' : feedback === 'success' ? 'Odlično!' : 'Poskusi znova'}
              </BigButton>
            </div>

            {!isSpeedrun && (
              <p className="unlock-progress">
                <span>
                  <Icon name="flame" /> {doneToday < DAILY_GOAL ? `Danes: ${doneToday} / ${DAILY_GOAL}`
                    : streak > 1 ? `${daysCounted(streak)} zapored` : 'Danes opravljeno!'}
                </span>
                {gearGoal && <span><Icon name="wardrobe" /> Novo oblačilo: še {gearGoal.left} <Icon name="star" /></span>}
              </p>
            )}
            {isSpeedrun && speedrun.status === 'playing' && (
              <div className={`speedrun-status ${speedrun.timeLeft <= 10 ? 'hurry' : ''}`}>
                <span>⏱️ Preostali čas: {speedrun.timeLeft} s</span>
                <span>⭐ {speedrun.score}</span>
              </div>
            )}
          </div>
        )}
      </div>
      </div>

      {isSpeedrun && inTask && speedrun.status === 'idle' && (
        <SpeedrunStartModal
          highscore={progress.speedrunHighscore}
          onStart={startSpeedrun}
          onExit={() => enter(MIXED_PHASE)}
        />
      )}
      {isSpeedrun && speedrun.status === 'ended' && (
        <SpeedrunEndModal
          score={speedrun.score}
          isRecord={isRecord}
          onRepeat={startSpeedrun}
          onExit={leaveSpeedrun}
        />
      )}
    </div>
  );

  return (
    <>
      {hub || tasks}
      {panel === 'legend' && <LegendPanel onClose={() => setPanel(null)} />}
      {panel === 'voiceHelp' && <VoiceHelpPanel onClose={() => setPanel(null)} />}
      {reward && <RewardModal reward={reward} outfit={profile.outfit} onOutfitChange={onOutfitChange} onClose={closeReward} />}
      {countdown.finished && (
        <Modal label="Čas je potekel" onTop>
          <div className="modal-emoji">⏰</div>
          <h1 className="task-title">Čas je potekel!</h1>
          <p>{countdown.finished.emoji} {countdown.finished.label}</p>
          <BigButton variant="success" onClick={countdown.dismiss}>V redu</BigButton>
        </Modal>
      )}
    </>
  );
};

/** Time left, visible while the child plays. */
const CountdownChip = ({ endsAt, onClick }: { endsAt: number; onClick: () => void }) => {
  const now = useNow();
  return (
    <button type="button" className="countdown-chip" onClick={onClick} title="Odštevalnik" aria-label="Odštevalnik">
      ⏳ {countdownText(endsAt - now.getTime())}
    </button>
  );
};
