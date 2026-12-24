import { GEAR, isWearing, toggleGear, type Outfit } from '../engine/outfit';
import { Tika } from './Tika';
import { Panel } from './ui';

export const Wardrobe = ({ score, outfit, onChange, onClose }: {
  score: number; outfit: Outfit; onChange: (outfit: Outfit) => void; onClose: () => void;
}) => (
  <Panel title="👒 Obleci Tiko" onClose={onClose}>
    <div className="wardrobe-tika"><Tika outfit={outfit} mood="happy" /></div>
    <p>Z zvezdicami odklepaš nova oblačila. Imaš jih {score} ⭐ in ob odklepanju jih ne porabiš.</p>
    <div className="gear-grid">
      {GEAR.map(gear => {
        const owned = gear.stars <= score;
        const worn = isWearing(outfit, gear);
        return (
          <button
            type="button"
            key={gear.id}
            className={`gear-btn ${worn ? 'worn' : ''}`}
            disabled={!owned}
            aria-pressed={worn}
            onClick={() => onChange(toggleGear(outfit, gear))}
          >
            <Tika outfit={{ [gear.slot]: gear.id }} />
            <strong>{gear.name}</strong>
            <span>{owned ? (worn ? 'Oblečeno ✅' : 'Obleci') : `🔒 ${gear.stars} ⭐`}</span>
          </button>
        );
      })}
    </div>
  </Panel>
);
