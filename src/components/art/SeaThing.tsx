import type { CSSProperties, ReactNode } from 'react';

const THINGS: Record<'whale' | 'ship', ReactNode> = {
  whale: (
    <>
      <path d="M52 34 q-2 -16 -16 -16 M52 34 q2 -16 16 -16 M52 34 V14" fill="none" stroke="#FFF" strokeWidth="5" strokeLinecap="round" />
      <path d="M14 82 C10 48 40 38 66 42 C98 46 108 66 124 62 C130 58 128 46 118 38 C130 38 137 42 139 49 C143 42 151 39 160 42 C150 50 150 62 142 74 C134 92 110 102 74 102 C40 102 18 98 14 82 Z" fill="#4C7FE0" />
      <path d="M15 84 C34 92 66 92 88 100 C70 103 48 102 34 98 C22 95 16 91 15 84 Z" fill="#DCE9FF" /><path d="M70 84 q10 14 26 10 q-6 -12 -14 -16 Z" fill="#3A66C4" />
      <circle cx="38" cy="68" r="5" fill="#1E1B4B" /><circle cx="39.5" cy="66.5" r="1.7" fill="#FFF" /><circle cx="48" cy="78" r="5" fill="#F9A8D4" opacity="0.7" />
      <path d="M2 100 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V112 H2 Z" fill="#FFF" opacity="0.55" />
    </>
  ),
  ship: (
    <>
      <path d="M84 88 V16" stroke="#8A5A34" strokeWidth="5" strokeLinecap="round" /><path d="M90 24 C124 36 132 60 128 78 H90 Z" fill="#FFF" /><path d="M90 52 L128 60 V78 H90 Z" fill="#FFD166" /><path d="M78 32 C56 44 46 62 44 78 H78 Z" fill="#FF8FA3" />
      <path d="M84 16 q10 -8 20 1 q-9 0 -20 6 Z" fill="#EF4444" /><path d="M28 84 H146 C142 100 132 108 120 108 H54 C42 108 32 100 28 84 Z" fill="#D98A3D" /><path d="M28 84 H146 l-3 9 H31 Z" fill="#F2AE5C" />
      <path d="M8 106 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V116 H8 Z" fill="#FFF" opacity="0.6" />
    </>
  ),
};

/** Something that swims where the map has no island. */
export const SeaThing = ({ kind, style }: { kind: keyof typeof THINGS; style: CSSProperties }) => (
  <svg className="sea-thing" viewBox="0 0 170 120" style={style} aria-hidden="true">{THINGS[kind]}</svg>
);
