import type { ReactNode } from 'react';
import type { Outfit } from '../engine/outfit';

/** Drawings of everything Tika can wear, by gear id. */
const GEAR_ART: Record<string, ReactNode> = {
  bow: (
    <g fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M60 82 L42 73 V92 Z" />
      <path d="M60 82 L78 73 V92 Z" />
      <circle cx="60" cy="82" r="5" />
    </g>
  ),
  scarf: (
    <g fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5">
      <path d="M72 82 h13 v27 h-13 z" />
      <path d="M26 74 Q60 90 94 74 L96 84 Q60 101 24 84 Z" />
    </g>
  ),
  medal: (
    <g>
      <path d="M42 76 L60 98 L78 76" fill="none" stroke="#2563EB" strokeWidth="6" />
      <circle cx="60" cy="102" r="11" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
      <text x="60" y="106" textAnchor="middle" fontSize="12" fontWeight="900" fill="#713F12">1</text>
    </g>
  ),
  glasses: (
    <g fill="rgba(255,255,255,0.15)" stroke="#1E1B4B" strokeWidth="4">
      <circle cx="41" cy="48" r="19" />
      <circle cx="79" cy="48" r="19" />
    </g>
  ),
  'star-glasses': (
    <g fill="none" stroke="#EC4899" strokeWidth="5" strokeLinejoin="round">
      {[41, 79].map(x => (
        <path key={x} transform={`translate(${x} 49)`} d="M0 -24 L6.5 -9 L23 -7.5 L10.5 3.5 L14 19.5 L0 11 L-14 19.5 L-10.5 3.5 L-23 -7.5 L-6.5 -9 Z" />
      ))}
    </g>
  ),
  cap: (
    <g stroke="#1D4ED8" strokeWidth="1.5">
      <path d="M30 25 Q32 -3 60 -3 Q88 -3 90 25 Z" fill="#3B82F6" />
      <path d="M64 25 h42 q-3 9 -20 9 H62 Z" fill="#2563EB" />
      <circle cx="60" cy="-3" r="4" fill="#BFDBFE" />
    </g>
  ),
  party: (
    <g>
      <path d="M36 24 L60 -26 L84 24 Q60 32 36 24 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
      <g fill="#FDE047"><circle cx="55" cy="6" r="3.5" /><circle cx="67" cy="14" r="3.5" /><circle cx="49" cy="19" r="3.5" /></g>
      <circle cx="60" cy="-26" r="6" fill="#FDE047" />
    </g>
  ),
  'top-hat': (
    <g fill="#1F2937">
      <rect x="36" y="-24" width="48" height="46" rx="4" />
      <rect x="22" y="19" width="76" height="8" rx="4" />
      <rect x="36" y="9" width="48" height="8" fill="#DC2626" />
    </g>
  ),
  wizard: (
    <g>
      <path d="M34 23 L66 -30 L86 23 Z" fill="#7C3AED" />
      <ellipse cx="60" cy="24" rx="42" ry="8" fill="#6D28D9" />
      <g fill="#FDE047" fontSize="13" textAnchor="middle"><text x="60" y="4">★</text><text x="70" y="17">★</text><text x="49" y="18">★</text></g>
    </g>
  ),
  crown: (
    <g stroke="#A16207" strokeWidth="2" strokeLinejoin="round">
      <path d="M32 24 L28 -8 L46 8 L60 -16 L74 8 L92 -8 L88 24 Z" fill="#FACC15" />
      <circle cx="60" cy="14" r="4" fill="#EF4444" stroke="none" />
      <circle cx="44" cy="16" r="3" fill="#38BDF8" stroke="none" />
      <circle cx="76" cy="16" r="3" fill="#38BDF8" stroke="none" />
    </g>
  ),
};

interface Props {
  outfit?: Outfit;
  mood?: 'idle' | 'happy';
  className?: string;
}

/** Tika the owl, who leads the child through the lessons and helps when they get stuck. */
export const Tika = ({ outfit = {}, mood = 'idle', className = '' }: Props) => (
  <svg className={`tika tika-${mood} ${className}`} viewBox="0 -34 120 176" aria-hidden="true">
    <g fill="#F59E0B"><ellipse cx="46" cy="135" rx="11" ry="5" /><ellipse cx="74" cy="135" rx="11" ry="5" /></g>
    <path d="M22 34 L20 8 L44 22 Z M98 34 L100 8 L76 22 Z" fill="#8A5330" />
    <path d="M60 14 C96 14 106 44 104 80 C102 116 86 135 60 135 C34 135 18 116 16 80 C14 44 24 14 60 14 Z" fill="#B87443" />
    <ellipse cx="60" cy="101" rx="29" ry="31" fill="#F9E3C5" />
    <g stroke="#DDB98C" strokeWidth="2.5" fill="none" strokeLinecap="round">
      <path d="M46 98 q5 5 10 0 M64 98 q5 5 10 0 M55 111 q5 5 10 0" />
    </g>
    <path className="tika-wing" d="M17 70 C4 84 6 108 22 116 C30 102 28 82 17 70 Z" fill="#8A5330" />
    <path d="M103 70 C116 84 114 108 98 116 C90 102 92 82 103 70 Z" fill="#8A5330" />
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
    {(['neck', 'eyes', 'head'] as const).map(slot => {
      const id = outfit[slot];
      return id && <g key={slot}>{GEAR_ART[id]}</g>;
    })}
  </svg>
);
