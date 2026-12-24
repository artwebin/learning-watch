import type { ReactNode } from 'react';

/** Own pictures instead of emoji, which look different on every device. Drawn on a 48 x 48 canvas. */
const ICONS = {
  map: (
    <>
      <path d="M5 13 L18 8 L31 13 L43 8 V36 L31 41 L18 36 L5 41 Z" fill="#7ED08A" />
      <path d="M18 8 L31 13 V41 L18 36 Z" fill="#59BFEF" /><path d="M31 13 L43 8 V36 L31 41 Z" fill="#FCD980" />
      <path d="M10 33 Q16 24 22 29 T34 26" fill="none" stroke="#FFF" strokeWidth="2.6" strokeDasharray="1 5" strokeLinecap="round" />
      <path d="M33 5 a8 8 0 0 1 8 8 c0 6 -8 13 -8 13 s-8 -7 -8 -13 a8 8 0 0 1 8 -8 Z" fill="#FF5A67" /><circle cx="33" cy="13" r="3.2" fill="#FFF" />
    </>
  ),
  playground: (
    <>
      <path d="M24 22 L14 44 M24 22 L34 44" stroke="#7C6BD6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="24" cy="21" r="15" fill="#FFF" stroke="#EC4899" strokeWidth="3.5" />
      <path d="M24 6 V36 M9 21 H39 M13.5 10.5 L34.5 31.5 M34.5 10.5 L13.5 31.5" stroke="#F9A8D4" strokeWidth="1.8" />
      {[[24, 6, '#FACC15'], [39, 21, '#38BDF8'], [24, 36, '#4ADE80'], [9, 21, '#A78BFA'], [34.5, 10.5, '#FB923C'], [13.5, 31.5, '#38BDF8'], [34.5, 31.5, '#FACC15'], [13.5, 10.5, '#4ADE80']].map(([x, y, c]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={String(c)} stroke="#FFF" strokeWidth="1.5" />
      ))}
      <circle cx="24" cy="21" r="4.5" fill="#F59E0B" />
    </>
  ),
  home: (
    <>
      <path d="M10 22 V42 H38 V22 L24 10 Z" fill="#FFE3B8" /><path d="M31 16 L38 22 V42 H31 Z" fill="#F3C98C" />
      <path d="M5 24 L24 7 L43 24" fill="none" stroke="#F2566B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 42 V33 a5 5 0 0 1 10 0 V42 Z" fill="#94582F" /><circle cx="24" cy="21" r="4" fill="#59BFEF" />
    </>
  ),
  day: (
    <>
      <g stroke="#FBA81F" strokeWidth="4.5" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d="M24 7 V4" transform={`rotate(${a} 24 24)`} />)}
      </g>
      <circle cx="24" cy="24" r="13.5" fill="#FDD835" /><path d="M13 21 a12 12 0 0 1 9 -8" fill="none" stroke="#FFF6C2" strokeWidth="3" strokeLinecap="round" />
      <circle cx="19.5" cy="22.5" r="1.9" fill="#6B3F0A" /><circle cx="28.5" cy="22.5" r="1.9" fill="#6B3F0A" />
      <path d="M18.5 27.5 q5.5 5.5 11 0" fill="none" stroke="#6B3F0A" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="27" r="2" fill="#FF9B73" /><circle cx="32" cy="27" r="2" fill="#FF9B73" />
    </>
  ),
  wardrobe: (
    <>
      <ellipse cx="24" cy="34" rx="21" ry="7.5" fill="#F7C548" /><path d="M3 34 a21 7.5 0 0 0 42 0 q-8 5 -21 5 t-21 -5 Z" fill="#DB9F1D" />
      <path d="M11 32 C10 8 38 8 37 32 Q24 38 11 32 Z" fill="#FFD968" /><path d="M10.9 26 Q24 33 37 26 L37 32 Q24 38 11 32 Z" fill="#EC4899" />
      <path d="M33 28 l9 -6 v11 Z M33 28 l-7 -6 v11 Z" fill="#DB2777" /><circle cx="33" cy="28" r="2.6" fill="#F9A8D4" />
      <path d="M16 21 q2 -6 7 -7" fill="none" stroke="#FFF3C4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  rewards: (
    <>
      <path d="M12 10 H6 q-1 12 9 14 M36 10 h6 q1 12 -9 14" fill="none" stroke="#E59E0B" strokeWidth="4" strokeLinecap="round" />
      <path d="M11 6 H37 C37 21 33 30 24 30 C15 30 11 21 11 6 Z" fill="#FFCB2E" /><path d="M29 6 H37 C37 21 33 30 24 30 C29 25 30 16 29 6 Z" fill="#EFA913" />
      <path d="M21 29 h6 v7 h-6 Z" fill="#E59E0B" /><path d="M14 43 q0 -8 10 -8 t10 8 Z" fill="#7C6BD6" />
      <path d="M22 11 l2 4.2 l4.6 .6 l-3.4 3.2 l.9 4.6 l-4.1 -2.3 l-4.1 2.3 l.9 -4.6 l-3.4 -3.2 l4.6 -.6 Z" fill="#FFF" />
    </>
  ),
  star: (
    <>
      <path d="M24 4 L30 17 L44 18.5 L33.5 28 L36.5 42 L24 35 L11.5 42 L14.5 28 L4 18.5 L18 17 Z" fill="#FFC928" stroke="#F0A010" strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 11 L18.5 20 L11 21" fill="none" stroke="#FFF1B8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  flame: (
    <>
      <path d="M25 3 C28 12 40 17 39 30 C38 39 32 45 24 45 C15 45 9 39 9 30 C9 23 14 20 15 13 C19 15 20 18 20 21 C24 17 26 11 25 3 Z" fill="#FF7A2F" />
      <path d="M25 21 C27 27 33 29 32 36 C31 41 28 43 24 43 C19 43 16 40 16 35 C16 31 19 30 20 26 C22 27 23 29 23 31 C25 28 26 25 25 21 Z" fill="#FFD23F" />
    </>
  ),
  lock: (
    <>
      <path d="M15 22 V15 a9 9 0 0 1 18 0 V22" fill="none" stroke="#8A99B5" strokeWidth="5" />
      <rect x="9" y="20" width="30" height="23" rx="6" fill="#FFC93C" /><path d="M30 20 h3 a6 6 0 0 1 6 6 v11 a6 6 0 0 1 -6 6 h-7 Z" fill="#EFA913" />
      <circle cx="24" cy="29.5" r="3.5" fill="#7A4E0B" /><path d="M24 31 v6" stroke="#7A4E0B" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  sound: (
    <>
      <path d="M6 18 h8 l11 -9 v30 l-11 -9 h-8 Z" fill="#6C5CE7" stroke="#6C5CE7" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 17 q6 7 0 14 M37.5 11.5 q11 12.5 0 25" fill="none" stroke="#22B865" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  muted: (
    <>
      <path d="M6 18 h8 l11 -9 v30 l-11 -9 h-8 Z" fill="#94A3B8" stroke="#94A3B8" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 18 l11 12 M43 18 l-11 12" stroke="#FF4757" strokeWidth="4.5" strokeLinecap="round" />
    </>
  ),
  read: (
    <>
      <path d="M10 7 h28 q6 0 6 6 v14 q0 6 -6 6 h-14 l-10 9 v-9 h-4 q-6 0 -6 -6 V13 q0 -6 6 -6 Z" fill="#38BDF8" />
      <path d="M14 16 v8 M20 13 v14 M26 16.5 v7 M32 12 v16 M37 17 v6" stroke="#FFF" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  help: (
    <>
      <circle cx="24" cy="24" r="20" fill="#FF6B81" />
      <path d="M17.5 19 q0 -7 6.5 -7 t6.5 6 q0 4 -4 6 q-2.5 1.5 -2.5 4.5" fill="none" stroke="#FFF" strokeWidth="4.8" strokeLinecap="round" /><circle cx="24" cy="35.5" r="3" fill="#FFF" />
    </>
  ),
  lesson: (
    <>
      <path d="M12 22 V33 q12 9 24 0 V22 Z" fill="#4F46E5" /><path d="M24 9 L46 20 L24 31 L2 20 Z" fill="#6C63FF" /><path d="M24 9 L46 20 L24 31 V20 Z" fill="#544BE0" />
      <path d="M24 20 L41 24 V34" fill="none" stroke="#FFC928" strokeWidth="3" strokeLinecap="round" /><circle cx="41" cy="36" r="3.6" fill="#FFC928" />
    </>
  ),
  swap: (
    <path d="M10 17 h26 l-7 -7 M38 31 h-26 l7 7" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  ),
  check: (
    <>
      <circle cx="24" cy="24" r="20" fill="#22B865" /><path d="M14.5 25 l7 7 l13 -15" fill="none" stroke="#FFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export const Icon = ({ name, className = '' }: { name: IconName; className?: string }) => (
  <svg className={`icon ${className}`} viewBox="0 0 48 48" aria-hidden="true">{ICONS[name]}</svg>
);
