import { useEffect, useRef, useState } from 'react';
import { PHASE_NAMES, PLACES } from '../content';
import { isUnlocked, PHASES, SPEEDRUN_PHASE, stageNumber, WINS_TO_UNLOCK, type Phase } from '../engine/gameEngine';
import { ownedGear, type Outfit } from '../engine/outfit';
import { isPhaseFinished } from '../engine/progress';
import type { Profile } from '../lib/profiles';
import { Tika } from './Tika';
import { BigButton, SwitchPlayerIcon } from './ui';
import { Wardrobe } from './Wardrobe';

const ROW = 156;
const TOP = 96;
const COLUMNS = [32, 66, 74, 40, 26, 58];
const HEIGHT = TOP + ROW * PHASES.length;

/** Middle of a place: x in percent of the width, y in pixels. */
const spot = (index: number) => ({ x: COLUMNS[index % COLUMNS.length], y: TOP + index * ROW });

/** Winding road through the first places. */
const road = (count: number): string =>
  Array.from({ length: count }, (_, i) => {
    const { x, y } = spot(i);
    if (i === 0) return `M${x} ${y}`;
    const from = spot(i - 1);
    return `C${from.x} ${from.y + ROW / 2} ${x} ${y - ROW / 2} ${x} ${y}`;
  }).join(' ');

interface Props {
  profile: Profile;
  /** Where Tika comes from when a new place has just opened. */
  arrivingFrom: Phase | null;
  onPlay: (phase: Phase) => void;
  onLesson: (phase: Phase) => void;
  onOutfitChange: (outfit: Outfit) => void;
  onWardrobeSeen: () => void;
  onPlayground: () => void;
  onMyDay: () => void;
  onSwitchPlayer: () => void;
  onSay: (text: string) => void;
}

export const WorldMap = ({ profile, arrivingFrom, onPlay, onLesson, onOutfitChange, onWardrobeSeen, onPlayground, onMyDay, onSwitchPlayer, onSay }: Props) => {
  const { progress } = profile;
  const [selected, setSelected] = useState<Phase>(arrivingFrom ?? progress.currentPhase);
  const [dressing, setDressing] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const newGear = ownedGear(progress).filter(g => !profile.seenGear.includes(g.id)).length;
  const place = PLACES[selected];
  const tika = spot(PHASES.indexOf(selected));

  useEffect(() => {
    if (!arrivingFrom) return;
    const timer = setTimeout(() => setSelected(progress.currentPhase), 700);
    return () => clearTimeout(timer);
  }, [arrivingFrom, progress.currentPhase]);

  const firstScroll = useRef(true);
  useEffect(() => {
    const box = scroller.current;
    const top = spot(PHASES.indexOf(selected)).y - (box?.clientHeight ?? 0) / 2;
    box?.scrollTo({ top, behavior: firstScroll.current ? 'instant' : 'smooth' });
    firstScroll.current = false;
  }, [selected]);

  return (
    <div className="map-screen" role="dialog" aria-modal="true" aria-label="Zemljevid">
      <header className="map-header">
        <div className="badge">
          <span className="emoji">{profile.avatar}</span>
          <span className="badge-text">{profile.name}</span>
          <span className="emoji">⭐</span>
          <span>{progress.score}</span>
        </div>
        <div className="map-links">
          <button type="button" className="badge map-dress" onClick={() => setDressing(true)}>
            👒 Omara
            {newGear > 0 && <span className="new-count" role="img" aria-label={`Novo: ${newGear}`}>{newGear}</span>}
          </button>
          <button type="button" className="badge map-dress" onClick={onPlayground}>🎡 Igrišče</button>
          <button type="button" className="badge map-dress" onClick={onMyDay}>☀️ Moj dan</button>
        </div>
        <button type="button" className="menu-btn menu-switch" onClick={onSwitchPlayer} title="Zamenjaj igralca" aria-label="Zamenjaj igralca">
          <SwitchPlayerIcon size={22} />
        </button>
      </header>

      <div className="map-scroll" ref={scroller}>
        <div className="map-world" style={{ height: HEIGHT }}>
          <div className="map-path">
            <svg className="map-road" viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={road(PHASES.length)} />
              <path className="map-road-open" d={road(stageNumber(progress.maxUnlockedPhase))} />
            </svg>
            {PHASES.map((phase, i) => {
              const { x, y } = spot(i);
              const open = isUnlocked(phase, progress.maxUnlockedPhase);
              const finished = isPhaseFinished(progress, phase);
              const wins = `${progress.phaseWins[phase] ?? 0} / ${WINS_TO_UNLOCK[phase]}`;
              return (
                <div key={phase}>
                  <span className="map-around" style={{ left: `${(x + 50) % 100}%`, top: y + 20 }} aria-hidden="true">{PLACES[phase].around}</span>
                  <button
                    type="button"
                    className={`map-place ${open ? '' : 'locked'} ${finished ? 'finished' : ''} ${phase === selected ? 'selected' : ''}`}
                    style={{ left: `${x}%`, top: y }}
                    disabled={!open}
                    aria-pressed={phase === selected}
                    onClick={() => {
                      setSelected(phase);
                      onSay(PLACES[phase].name);
                    }}
                  >
                    <span className="map-picture" aria-hidden="true">{open ? PLACES[phase].emoji : '🔒'}</span>
                    <span className="map-label">
                      <strong>{i + 1}. {PLACES[phase].name}</strong>
                      <span>
                        {PHASE_NAMES[phase]}
                        {finished ? ' ✅' : open && phase !== SPEEDRUN_PHASE ? ` · ${wins}` : ''}
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
            <div className="map-tika" style={{ left: `${tika.x}%`, top: tika.y }}>
              <Tika outfit={profile.outfit} mood={arrivingFrom ? 'happy' : 'idle'} />
            </div>
          </div>
        </div>
      </div>

      <footer className="map-footer">
        {selected !== SPEEDRUN_PHASE && (
          <button type="button" className="map-lesson" onClick={() => onLesson(selected)}>🎓 Lekcija</button>
        )}
        <BigButton variant="success" onClick={() => onPlay(selected)}>
          Igraj <span className="map-target">{place.emoji} {place.name}</span>
        </BigButton>
      </footer>

      {dressing && (
        <Wardrobe
          profile={profile}
          onChange={onOutfitChange}
          onClose={() => {
            onWardrobeSeen();
            setDressing(false);
          }}
        />
      )}
    </div>
  );
};
