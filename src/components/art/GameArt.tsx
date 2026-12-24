import type { ReactNode } from 'react';
import { Tika } from '../Tika';
import { Oven, Train } from './journeys';

const clockFace = (x: number, y: number, r: number, hour: number, minute: number) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FFFDF5" stroke="#F59E0B" strokeWidth={r * 0.2} />
    {[0, 90, 180, 270].map(a => <path key={a} d={`M${x} ${y - r * 0.78} v${r * 0.16}`} stroke="#475569" strokeWidth={r * 0.1} transform={`rotate(${a} ${x} ${y})`} />)}
    <path d={`M${x} ${y} v${-r * 0.44}`} stroke="#FF4757" strokeWidth={r * 0.17} strokeLinecap="round" transform={`rotate(${hour} ${x} ${y})`} />
    <path d={`M${x} ${y} v${-r * 0.66}`} stroke="#22B865" strokeWidth={r * 0.13} strokeLinecap="round" transform={`rotate(${minute} ${x} ${y})`} />
    <circle cx={x} cy={y} r={r * 0.12} fill="#334155" />
  </g>
);

const PICTURES: Record<Exclude<GameId, 'duel'>, ReactNode> = {
  balloons: (
    <>
      <rect width="320" height="180" fill="#8FD6FF" /><path d="M0 150 Q80 120 170 144 T320 132 V180 H0 Z" fill="#7ED08A" />
      <g fill="#FFF" opacity="0.85"><path d="M18 40 q2 -16 18 -12 q10 -14 22 0 q16 0 12 12 Z M246 26 q2 -14 16 -10 q10 -12 20 0 q14 0 10 10 Z" /></g>
      {([[70, 88, 40, '#FF6B81', '#E0455E', 105, 180], [164, 66, 46, '#FFC93C', '#EFA913', 270, 0], [256, 92, 38, '#A78BFA', '#7C5CE0', 37.5, 90]] as const).map(([x, y, r, fill, dark, hour, minute]) => (
        <g key={x}>
          <path d={`M${x} ${y + r} q-8 16 0 26 t0 30`} fill="none" stroke="#FFF" strokeWidth="3" strokeLinecap="round" />
          <path d={`M${x} ${y + r - 3} l-8 12 h16 Z`} fill={dark} /><circle cx={x} cy={y} r={r} fill={fill} />
          <path d={`M${x - r * 0.84} ${y - r * 0.18} a${r * 0.86} ${r * 0.86} 0 0 1 ${r * 0.5} ${-r * 0.62}`} fill="none" stroke="#FFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          {clockFace(x, y, r * 0.62, hour, minute)}
        </g>
      ))}
    </>
  ),
  workshop: (
    <>
      <rect width="320" height="180" fill="#FFE3B8" /><path d="M0 0 h40 v180 h-40 Z M80 0 h40 v180 h-40 Z M160 0 h40 v180 h-40 Z M240 0 h40 v180 h-40 Z" fill="#FFD79B" />
      <path d="M0 140 H320 V180 H0 Z" fill="#C98B4B" /><path d="M0 140 H320 v9 H0 Z" fill="#E2A968" />
      <path d="M126 132 l-10 16 M194 132 l10 16" stroke="#5B3FC4" strokeWidth="8" strokeLinecap="round" /><path d="M104 54 a26 26 0 0 1 38 -28 Z M216 54 a26 26 0 0 0 -38 -28 Z" fill="#FFC93C" />
      <circle cx="160" cy="86" r="58" fill="#A78BFA" />
      <circle cx="160" cy="86" r="46" fill="#FFFDF5" />{[0, 90, 180, 270].map(a => <path key={a} d="M160 46 v8" stroke="#475569" strokeWidth="5" strokeLinecap="round" transform={`rotate(${a} 160 86)`} />)}
      <path d="M160 86 V56" stroke="#22B865" strokeWidth="7" strokeLinecap="round" /><circle cx="160" cy="86" r="6" fill="#334155" />
      <path d="M232 158 l34 -13" stroke="#FF4757" strokeWidth="9" strokeLinecap="round" /><circle cx="232" cy="158" r="7" fill="#FF4757" />
      <path d="M44 152 L84 102" stroke="#8A99B5" strokeWidth="9" strokeLinecap="round" /><path d="M78 112 l-9 -7 a16 16 0 0 1 19 -21 l-6 12 l8 7 l11 -8 a16 16 0 0 1 -16 21 Z" fill="#8A99B5" />
    </>
  ),
  railway: (
    <>
      <rect width="320" height="180" fill="#8FD6FF" /><path d="M0 108 Q80 70 170 100 T320 88 V180 H0 Z" fill="#B5E5B0" /><path d="M0 136 H320 V180 H0 Z" fill="#7ED08A" />
      <path d="M160 74 V140" stroke="#312E81" strokeWidth="8" /><circle cx="160" cy="46" r="38" fill="#4338CA" />{clockFace(160, 46, 29, 45, 180)}
      <path d="M0 162 H320 M20 156 v14 M60 156 v14 M100 156 v14 M140 156 v14 M180 156 v14 M220 156 v14 M260 156 v14 M300 156 v14" stroke="#7A5B3B" strokeWidth="6" />
      <svg x="26" y="92" width="272" height="66" viewBox="0 0 640 150"><Train /></svg>
    </>
  ),
  bakery: (
    <>
      <rect width="320" height="180" fill="#D9F3EC" /><path d="M0 60 H320 M0 120 H320 M40 0 V180 M100 0 V180 M160 0 V180 M220 0 V180 M280 0 V180" stroke="#C3E8DE" strokeWidth="4" /><path d="M0 150 H320 V180 H0 Z" fill="#F7C9A0" />
      <svg x="26" y="22" width="178" height="142" viewBox="0 0 320 260"><Oven pastry="muffins" baked="golden" /></svg>{clockFace(256, 70, 40, 60, 0)}
    </>
  ),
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

export type GameId = 'balloons' | 'workshop' | 'railway' | 'bakery' | 'memory' | 'sense' | 'day' | 'duel';

/** Picture on the card of a game. */
export const GameArt = ({ game }: { game: GameId }) => game === 'duel' ? (
  <span className="game-art duel-art" aria-hidden="true">
    <Tika outfit={{ color: 'blue', head: 'cap' }} /><span className="versus">VS</span><Tika outfit={{ color: 'pink', eyes: 'star-glasses' }} />
  </span>
) : (
  <svg className="game-art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{PICTURES[game]}</svg>
);
