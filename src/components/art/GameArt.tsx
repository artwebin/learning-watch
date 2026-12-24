import type { ReactNode } from 'react';
import { Tika } from '../Tika';

const clockFace = (x: number, y: number, r: number, hour: number, minute: number) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FFFDF5" stroke="#F59E0B" strokeWidth={r * 0.2} />
    {[0, 90, 180, 270].map(a => <path key={a} d={`M${x} ${y - r * 0.78} v${r * 0.16}`} stroke="#475569" strokeWidth={r * 0.1} transform={`rotate(${a} ${x} ${y})`} />)}
    <path d={`M${x} ${y} v${-r * 0.44}`} stroke="#FF4757" strokeWidth={r * 0.17} strokeLinecap="round" transform={`rotate(${hour} ${x} ${y})`} />
    <path d={`M${x} ${y} v${-r * 0.66}`} stroke="#22B865" strokeWidth={r * 0.13} strokeLinecap="round" transform={`rotate(${minute} ${x} ${y})`} />
    <circle cx={x} cy={y} r={r * 0.12} fill="#334155" />
  </g>
);

const PICTURES: Record<'memory' | 'sense' | 'day', ReactNode> = {
  memory: (
    <>
      <rect width="320" height="180" fill="#C7D2FE" /><circle cx="50" cy="30" r="70" fill="#DDE4FF" /><circle cx="290" cy="170" r="80" fill="#B4C0FB" />
      <g transform="rotate(-14 84 96)"><rect x="42" y="38" width="84" height="112" rx="14" fill="#4F46E5" stroke="#FFF" strokeWidth="6" /><path d="M84 66 l8 18 l20 2 l-15 13 l5 20 l-18 -11 l-18 11 l5 -20 l-15 -13 l20 -2 Z" fill="#818CF8" /></g>
      <g transform="rotate(12 236 96)"><rect x="194" y="38" width="84" height="112" rx="14" fill="#FFF" stroke="#22B865" strokeWidth="6" /><text x="236" y="106" textAnchor="middle" fontSize="32" fontWeight="700" fontFamily="'Baloo 2', sans-serif" fill="#1E1B4B">3:00</text></g>
      <rect x="117" y="26" width="86" height="116" rx="14" fill="#FFF" stroke="#22B865" strokeWidth="6" />{clockFace(160, 84, 29, 90, 0)}
    </>
  ),
  sense: (
    <>
      <rect width="320" height="180" fill="#A7F3D0" /><circle cx="270" cy="30" r="80" fill="#C6F9E1" /><circle cx="30" cy="170" r="80" fill="#86E8BE" />
      <path d="M150 22 h20 v16 h-20 Z" fill="#64748B" /><rect x="142" y="12" width="36" height="14" rx="6" fill="#EF4444" /><path d="M206 44 l12 -12 l10 10 l-12 12 Z" fill="#64748B" />
      <circle cx="160" cy="98" r="62" fill="#FFF" stroke="#334155" strokeWidth="9" /><path d="M160 98 V46 A52 52 0 0 1 205 124 Z" fill="#FDE68A" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M160 46 v8" stroke="#334155" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 30} 160 98)`} />)}
      <path d="M160 98 L202 122" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" /><circle cx="160" cy="98" r="8" fill="#334155" />
      <g fill="none" stroke="#10B981" strokeWidth="6" strokeLinecap="round"><path d="M74 70 q-12 28 0 56 M52 58 q-18 40 0 80 M246 70 q12 28 0 56 M268 58 q18 40 0 80" /></g>
    </>
  ),
  day: (
    <>
      <rect width="320" height="180" fill="#8FD6FF" /><path d="M160 0 H320 V180 H160 Z" fill="#3B2F86" />
      <circle cx="78" cy="62" r="40" fill="#FFF" opacity="0.3" /><circle cx="78" cy="62" r="27" fill="#FFE066" /><circle cx="69" cy="59" r="3" fill="#6B3F0A" /><circle cx="87" cy="59" r="3" fill="#6B3F0A" /><path d="M68 68 q10 9 20 0" fill="none" stroke="#6B3F0A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M246 30 a34 34 0 1 0 28 54 a28 28 0 0 1 -28 -54 Z" fill="#FFF1B8" /><g fill="#FFF"><circle cx="190" cy="40" r="3" /><circle cx="296" cy="36" r="3" /><circle cx="204" cy="88" r="2.5" /><circle cx="296" cy="108" r="2.5" /></g>
      <path d="M0 142 Q80 108 160 136 V180 H0 Z" fill="#7ED08A" /><path d="M160 136 Q240 158 320 126 V180 H160 Z" fill="#4C6FA8" />
      <path d="M26 146 v-34 h30 q0 -8 -8 -8 h-14 q-8 0 -8 8 Z" fill="#EF4444" /><rect x="24" y="112" width="34" height="38" rx="8" fill="#F87171" /><rect x="30" y="126" width="22" height="16" rx="4" fill="#B91C1C" />
      <path d="M212 150 v-26 M296 150 v-20" stroke="#C98B4B" strokeWidth="7" strokeLinecap="round" /><rect x="212" y="130" width="84" height="16" rx="6" fill="#A78BFA" /><rect x="216" y="120" width="26" height="12" rx="6" fill="#FFF" /><path d="M110 126 q12 -10 24 0 v14 h-24 Z" fill="#FFF" /><path d="M134 128 h6 q4 6 -6 9" fill="none" stroke="#FFF" strokeWidth="4" />
    </>
  ),
};

export type GameId = 'memory' | 'sense' | 'day' | 'duel';

/** Picture on the card of a game. */
export const GameArt = ({ game }: { game: GameId }) => game === 'duel' ? (
  <span className="game-art duel-art" aria-hidden="true">
    <Tika outfit={{ color: 'blue', head: 'cap' }} /><span className="versus">VS</span><Tika outfit={{ color: 'pink', eyes: 'star-glasses' }} />
  </span>
) : (
  <svg className="game-art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{PICTURES[game]}</svg>
);
