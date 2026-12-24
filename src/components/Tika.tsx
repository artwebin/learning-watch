import { useId } from 'react';
import type { Outfit } from '../engine/outfit';
import { MEADOW, SCENES } from './art/scenes';
import { GEAR_ART, PLAIN, PLUMAGE, RAINBOW } from './gearArt';

interface Props {
  outfit?: Outfit;
  mood?: 'idle' | 'happy' | 'sleep';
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
      <g fill="#F59E0B"><path d="M34 137 q0 -9 12 -9 t12 9 q-3 4 -6 0 q-3 5 -6 1 q-3 4 -6 -1 q-3 4 -6 0 Z M62 137 q0 -9 12 -9 t12 9 q-3 4 -6 0 q-3 5 -6 1 q-3 4 -6 -1 q-3 4 -6 0 Z" /></g>
      <path d="M20 42 C14 26 14 14 20 5 C28 8 38 14 46 24 Z M100 42 C106 26 106 14 100 5 C92 8 82 14 74 24 Z" fill={feathers.dark} />
      <path d="M24 32 C21 24 21 18 23 13 C28 16 33 20 37 25 Z M96 32 C99 24 99 18 97 13 C92 16 87 20 83 25 Z" fill={feathers.belly} opacity="0.55" />
      <path d="M60 14 C96 14 106 44 104 80 C102 116 86 135 60 135 C34 135 18 116 16 80 C14 44 24 14 60 14 Z" fill={feathers.body || `url(#${stripes})`} />
      {/* Shade on the right and a shine on the left, so she looks round in every colour */}
      <path d="M78 18 C99 26 106 50 104 80 C102 116 86 135 60 135 C82 126 92 104 92 78 C92 52 90 32 78 18 Z" fill="#1E1B4B" opacity="0.13" />
      <path d="M27 40 C31 28 39 21 50 19" fill="none" stroke="#FFF" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
      <ellipse cx="60" cy="101" rx="29" ry="31" fill={feathers.belly} />
      <path d="M71 73 C84 79 90 92 88 106 C85 122 74 131 60 132 C72 122 80 100 71 73 Z" fill={feathers.marks} opacity="0.35" />
      <g stroke={feathers.marks} strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M46 98 q5 5 10 0 M64 98 q5 5 10 0 M55 111 q5 5 10 0" />
      </g>
      {feet && GEAR_ART.feet[feet]}
      {back && GEAR_ART.backFront[back]}
      <path className="tika-wing" d="M17 70 C4 84 6 108 22 116 C30 102 28 82 17 70 Z" fill={feathers.dark} />
      <path d="M60 36 C52 22 24 24 19 44 C15 62 28 74 43 72 C52 71 58 66 60 60 C62 66 68 71 77 72 C92 74 105 62 101 44 C96 24 68 22 60 36 Z" fill={feathers.belly} />
      <circle cx="41" cy="48" r="18.5" fill="#FFF" stroke={feathers.dark} strokeOpacity="0.25" strokeWidth="1.5" />
      <circle cx="79" cy="48" r="18.5" fill="#FFF" stroke={feathers.dark} strokeOpacity="0.25" strokeWidth="1.5" />
      <g fill="#FF8A80" opacity="0.55"><ellipse cx="30" cy="70" rx="7" ry="4.5" /><ellipse cx="90" cy="70" rx="7" ry="4.5" /></g>
      {mood === 'sleep' ? (
        <path d="M31 47 q10 11 20 0 M69 47 q10 11 20 0" fill="none" stroke="#1E1B4B" strokeWidth="5" strokeLinecap="round" />
      ) : mood === 'happy' ? (
        <path d="M31 51 q10 -13 20 0 M69 51 q10 -13 20 0" fill="none" stroke="#1E1B4B" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <g className="tika-eyes">
          <circle cx="43" cy="49" r="12" fill="#F6A623" /><circle cx="77" cy="49" r="12" fill="#F6A623" />
          <circle cx="43" cy="49" r="9" fill="#1E1B4B" /><circle cx="77" cy="49" r="9" fill="#1E1B4B" />
          <circle cx="46.5" cy="45" r="3.6" fill="#FFF" /><circle cx="80.5" cy="45" r="3.6" fill="#FFF" />
          <circle cx="40" cy="53" r="1.8" fill="#FFF" opacity="0.8" /><circle cx="74" cy="53" r="1.8" fill="#FFF" opacity="0.8" />
        </g>
      )}
      <path d="M60 55 Q70 58 68 65 Q65 73 60 75 Q55 73 52 65 Q50 58 60 55 Z" fill="#F59E0B" />
      <path d="M60 55 Q70 58 68 65 Q65 73 60 75 Q63 65 60 55 Z" fill="#D97706" opacity="0.6" />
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
  const { sky, art } = (outfit.scene && SCENES[outfit.scene]) || MEADOW;
  return (
    <div className="tika-scene" style={{ background: sky }} aria-hidden="true">
      <svg className="scene-art" viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">{art}</svg>
      <Tika outfit={outfit} mood={mood} />
    </div>
  );
};
