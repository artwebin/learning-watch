import { useState } from 'react';
import { SLOT_NAMES, unlockText } from '../content';
import { audio } from '../engine/audioEngine';
import {
  GEAR, isOwned, isWearing, nextGear, randomOutfit, SLOTS, toggleGear, type Outfit, type Slot,
} from '../engine/outfit';
import type { Profile } from '../lib/profiles';
import { Tika, TikaScene } from './Tika';
import { Scenery } from './art/Scenery';
import { HubScreen } from './ui';

export const Wardrobe = ({ profile, onChange }: {
  profile: Profile; onChange: (outfit: Outfit) => void;
}) => {
  const { progress, outfit, seenGear } = profile;
  const isNew = (id: string) => !seenGear.includes(id);
  const owned = GEAR.filter(g => isOwned(g, progress));
  const next = nextGear(progress);
  const [slot, setSlot] = useState<Slot>(() => owned.find(g => isNew(g.id))?.slot ?? next?.gear.slot ?? 'head');

  const change = (value: Outfit) => {
    audio.playStep();
    onChange(value);
  };

  return (
    <>
    <Scenery theme="pink" />
    <HubScreen title="Tikina omara" className="wardrobe">
      <div className="wardrobe-stage">
        <TikaScene outfit={outfit} mood="happy" />
        <div className="wardrobe-tools">
          <button type="button" onClick={() => change(randomOutfit(progress))} disabled={owned.length === 0}>🎲 Presenečenje</button>
          <button type="button" onClick={() => change({})} disabled={Object.keys(outfit).length === 0}>Sleci vse</button>
        </div>
        <p className="wardrobe-count">Odklenjeno: {owned.length} / {GEAR.length}</p>
        {next && (
          <div className="next-gear">
            <span>Naslednje: <strong>{next.gear.name}</strong>, še {next.left} ⭐</span>
            <span className="track" aria-hidden="true"><span style={{ width: `${next.share * 100}%` }} /></span>
          </div>
        )}
      </div>

      <div className="wardrobe-shelf">
        <div className="slot-tabs" role="group" aria-label="Predal">
          {SLOTS.map(s => {
            const hasNew = owned.some(g => g.slot === s && isNew(g.id));
            return (
              <button type="button" key={s} className={s === slot ? 'selected' : ''} aria-pressed={s === slot} onClick={() => setSlot(s)}>
                <span aria-hidden="true">{SLOT_NAMES[s].emoji}</span>
                {SLOT_NAMES[s].name}
                {hasNew && <span className="new-dot" role="img" aria-label="Novo" />}
              </button>
            );
          })}
        </div>
        <div className="gear-grid">
          {GEAR.filter(g => g.slot === slot).map(gear => {
            const has = isOwned(gear, progress);
            const worn = isWearing(outfit, gear);
            return (
              <button
                type="button"
                key={gear.id}
                className={`gear-btn ${worn ? 'worn' : ''}`}
                disabled={!has}
                aria-pressed={worn}
                onClick={() => change(toggleGear(outfit, gear))}
              >
                {slot === 'scene' ? <TikaScene outfit={{ scene: gear.id }} /> : <Tika outfit={{ [slot]: gear.id }} />}
                <strong>{gear.name}</strong>
                <span>{has ? (worn ? 'Oblečeno ✅' : 'Izberi') : `🔒 ${unlockText(gear)}`}</span>
                {has && isNew(gear.id) && <span className="new-tag">NOVO</span>}
              </button>
            );
          })}
        </div>
      </div>
    </HubScreen>
    </>
  );
};
