import { useId } from 'react';
import type { Outfit } from '../engine/outfit';
import { GEAR_ART, MEADOW, PLAIN, PLUMAGE, RAINBOW, SCENES } from './gearArt';

interface Props {
  outfit?: Outfit;
  mood?: 'idle' | 'happy';
  className?: string;
}

/** Tika the owl, who leads the child through the lessons and helps when they get stuck. */
export const Tika = ({ outfit = {}, mood = 'idle', className = '' }: Props) => {
  const { head, eyes, neck, back, hold, feet, color } = outfit;
  const feathers = (color && PLUMAGE[color]) || PLAIN;
  const stripes = useId();
  return (
    <svg className={`tika tika-${mood} ${className}`} viewBox="0 -34 120 176" aria-hidden="true">
      {!feathers.body && (
        <linearGradient id={stripes} x1="0" y1="0" x2="0" y2="1">
          {RAINBOW.map((c, i) => <stop key={c} offset={i / (RAINBOW.length - 1)} stopColor={c} />)}
        </linearGradient>
      )}
      {back && GEAR_ART.back[back]}
      <g fill="#F59E0B"><ellipse cx="46" cy="135" rx="11" ry="5" /><ellipse cx="74" cy="135" rx="11" ry="5" /></g>
      <path d="M22 34 L20 8 L44 22 Z M98 34 L100 8 L76 22 Z" fill={feathers.dark} />
      <path d="M60 14 C96 14 106 44 104 80 C102 116 86 135 60 135 C34 135 18 116 16 80 C14 44 24 14 60 14 Z" fill={feathers.body || `url(#${stripes})`} />
      <ellipse cx="60" cy="101" rx="29" ry="31" fill={feathers.belly} />
      <g stroke={feathers.marks} strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M46 98 q5 5 10 0 M64 98 q5 5 10 0 M55 111 q5 5 10 0" />
      </g>
      {feet && GEAR_ART.feet[feet]}
      {back && GEAR_ART.backFront[back]}
      <path className="tika-wing" d="M17 70 C4 84 6 108 22 116 C30 102 28 82 17 70 Z" fill={feathers.dark} />
      <circle cx="41" cy="48" r="19" fill="#FFF" />
      <circle cx="79" cy="48" r="19" fill="#FFF" />
      {mood === 'happy' ? (
        <path d="M31 51 q10 -13 20 0 M69 51 q10 -13 20 0" fill="none" stroke="#1E1B4B" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <g className="tika-eyes">
          <circle cx="43" cy="49" r="9.5" fill="#1E1B4B" /><circle cx="77" cy="49" r="9.5" fill="#1E1B4B" />
          <circle cx="46" cy="45" r="3.2" fill="#FFF" /><circle cx="80" cy="45" r="3.2" fill="#FFF" />
        </g>
      )}
      <path d="M60 55 L68 64 L60 74 L52 64 Z" fill="#F59E0B" />
      {neck && GEAR_ART.neck[neck]}
      {eyes && GEAR_ART.eyes[eyes]}
      {head && GEAR_ART.head[head]}
      <path d="M103 70 C116 84 114 108 98 116 C90 102 92 82 103 70 Z" fill={feathers.dark} />
      {hold && GEAR_ART.hold[hold]}
    </svg>
  );
};

/** Tika standing in the place she has chosen. */
export const TikaScene = ({ outfit = {}, mood }: Pick<Props, 'outfit' | 'mood'>) => {
  const { sky, ground, things } = (outfit.scene && SCENES[outfit.scene]) || MEADOW;
  return (
    <div className="tika-scene" style={{ background: sky }} aria-hidden="true">
      <span className="scene-ground" style={{ background: ground }} />
      {things.map(([emoji, left, top, size]) => (
        <span key={`${emoji}${left}`} className="scene-thing" style={{ left: `${left}%`, top: `${top}%`, fontSize: `${size}cqh` }}>{emoji}</span>
      ))}
      <Tika outfit={outfit} mood={mood} />
    </div>
  );
};
