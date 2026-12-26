import { useEffect, useRef, useState } from 'react';
import { PHASE_NAMES, PLACES } from '../content';
import { isUnlocked, PHASES, SPEEDRUN_PHASE, stageNumber, WINS_TO_UNLOCK, type Phase } from '../engine/gameEngine';
import { mapLayout } from '../engine/mapLayout';
import { isPhaseFinished } from '../engine/progress';
import { useSize } from '../hooks/useSize';
import type { Profile } from '../lib/profiles';
import { Icon } from './art/icons';
import { IslandArt } from './art/IslandArt';
import { SeaThing } from './art/SeaThing';
import { StageProgress } from './StageProgress';
import { Tika } from './Tika';
import { BigButton } from './ui';

type Spot = { x: number; y: number };

/** Sea route through the given places. */
const route = (spots: Spot[]): string =>
  spots.map(({ x, y }, i) => {
    if (i === 0) return `M${x} ${y}`;
    const from = spots[i - 1];
    if (from.x === x) return `Q${x + (i % 4 < 2 ? 1 : -1) * 26} ${(from.y + y) / 2} ${x} ${y}`;
    return `Q${(from.x + x) / 2} ${Math.max(from.y, y) + 34} ${x} ${y}`;
  }).join(' ');

interface Props {
  profile: Profile;
  /** Where Tika comes from when a new place has just opened. */
  arrivingFrom: Phase | null;
  onPlay: (phase: Phase) => void;
  onLesson: (phase: Phase) => void;
  onSay: (text: string) => void;
}

export const WorldMap = ({ profile, arrivingFrom, onPlay, onLesson, onSay }: Props) => {
  const { progress } = profile;
  const [selected, setSelected] = useState<Phase>(arrivingFrom ?? progress.currentPhase);
  const [scroller, box] = useSize<HTMLDivElement>();
  const world = box && mapLayout(PHASES.length, box.width, box.height);
  const place = PLACES[selected];
  const tika = world?.spots[PHASES.indexOf(selected)];

  useEffect(() => {
    if (!arrivingFrom) return;
    const timer = setTimeout(() => setSelected(progress.maxUnlockedPhase), 700);
    return () => clearTimeout(timer);
  }, [arrivingFrom, progress.maxUnlockedPhase]);

  const scrolled = useRef(false);
  const middle = tika && box ? tika.y - box.height / 2 : null;
  useEffect(() => {
    if (middle === null) return;
    scroller.current?.scrollTo({ top: middle, behavior: scrolled.current ? 'smooth' : 'instant' });
    scrolled.current = true;
  }, [middle, scroller]);

  return (
    <section className="map" aria-label="Zemljevid">
      <div className="map-scroll" ref={scroller}>
        {world && tika && (
          <div className="map-world" style={{ height: world.height }}>
            <svg className="map-route" width="100%" height={world.height} aria-hidden="true">
              <path d={route(world.spots)} />
              <path className="map-route-open" d={route(world.spots.slice(0, stageNumber(progress.maxUnlockedPhase)))} />
            </svg>
            {world.empty.map(({ x, y }, i) => (
              <SeaThing key={i} kind={i % 2 === 0 ? 'whale' : 'ship'} style={{ left: x, top: y, width: world.size * 0.62 }} />
            ))}
            {PHASES.map((phase, i) => {
              const open = isUnlocked(phase, progress.maxUnlockedPhase);
              const finished = isPhaseFinished(progress, phase);
              const { x, y } = world.spots[i];
              return (
                <button
                  type="button"
                  key={phase}
                  className={`island ${open ? '' : 'locked'} ${phase === selected ? 'selected' : ''}`}
                  style={{ left: x, top: y - world.size * 0.45, width: world.size, fontSize: Math.min(16, world.size / 12.5) }}
                  disabled={!open}
                  aria-pressed={phase === selected}
                  onClick={() => {
                    setSelected(phase);
                    onSay(PLACES[phase].name);
                  }}
                >
                  <IslandArt phase={phase} />
                  {!open && <Icon name="lock" className="island-lock" />}
                  <span className="island-label">
                    <span className={`stage-number ${finished ? 'finished' : ''}`}>{i + 1}</span>
                    <span className="island-name">
                      <strong>{PLACES[phase].name}</strong>
                      <span>{PHASE_NAMES[phase]}</span>
                    </span>
                    {finished && <Icon name="check" />}
                  </span>
                </button>
              );
            })}
            <div className="map-tika" style={{ left: tika.x - world.size * 0.36, top: tika.y + world.size * 0.27, width: Math.max(48, world.size * 0.27) }}>
              <Tika outfit={profile.outfit} mood={arrivingFrom ? 'happy' : 'idle'} />
            </div>
          </div>
        )}
      </div>

      <footer className="map-dock">
        <div className="dock-place">
          <strong>{place.name}</strong>
          <span>{PHASE_NAMES[selected]}{selected !== SPEEDRUN_PHASE && ` · ${Math.min(progress.phaseWins[selected] ?? 0, WINS_TO_UNLOCK[selected])} / ${WINS_TO_UNLOCK[selected]}`}</span>
          <StageProgress progress={progress} phase={selected} />
        </div>
        {selected !== SPEEDRUN_PHASE && (
          <button type="button" className="map-lesson" onClick={() => onLesson(selected)}><Icon name="lesson" />Lekcija</button>
        )}
        <BigButton variant="success" onClick={() => onPlay(selected)}>Igraj</BigButton>
      </footer>
    </section>
  );
};
