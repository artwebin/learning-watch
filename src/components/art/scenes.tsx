import type { ReactNode } from 'react';

/** A place for Tika to stand in, drawn on a 320 x 220 canvas. She covers the middle, so things stand at the sides. */
export interface Scene {
  sky: string;
  art: ReactNode;
}

const cloud = (x: number, y: number, s = 1, color = '#FFF') => (
  <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${s})`} d="M-24 8 C-34 8 -34 -5 -23 -5 C-21 -16 -6 -18 -2 -9 C5 -15 18 -11 17 -2 C28 -4 31 8 21 8 Z" fill={color} opacity="0.92" />
);

const sparkle = (x: number, y: number, r: number, color = '#FFF') => (
  <path key={`${x}${y}`} d={`M${x} ${y - r} q${r * 0.2} ${r * 0.8} ${r} ${r} q${-r * 0.8} ${r * 0.2} ${-r} ${r} q${-r * 0.2} ${-r * 0.8} ${-r} ${-r} q${r * 0.8} ${-r * 0.2} ${r} ${-r} Z`} fill={color} />
);

const roundTree = (x: number, y: number, s: number, leaf: string, light: string) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0 L-4 -40 H4 L6 0 Z" fill="#8A5A34" />
    <path d="M0 -98 C20 -102 33 -88 31 -74 C46 -66 42 -40 22 -38 C10 -28 -10 -28 -22 -38 C-42 -40 -46 -66 -31 -74 C-33 -88 -20 -102 0 -98 Z" fill={leaf} />
    <path d="M-6 -90 C-20 -90 -25 -78 -22 -68 C-36 -62 -32 -48 -22 -46 C-10 -52 4 -60 8 -72 C10 -84 4 -90 -6 -90 Z" fill={light} />
  </g>
);

const daisy = (x: number, y: number, color: string) => (
  <g key={`${x}${y}`}>
    <path d={`M${x} ${y} v13`} stroke="#2F8F55" strokeWidth="2.5" />
    {[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x} cy={y - 5} r="4" fill={color} transform={`rotate(${a} ${x} ${y})`} />)}
    <circle cx={x} cy={y} r="3.2" fill="#FFF3B0" />
  </g>
);

const snowPine = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-5" y="-14" width="10" height="14" fill="#7A4E2D" />
    <path d="M0 -96 L20 -64 H11 L28 -38 H15 L34 -10 H-34 L-15 -38 H-28 L-11 -64 H-20 Z" fill="#2F8F6B" />
    <path d="M0 -96 L20 -64 Q10 -70 4 -63 Q-4 -70 -10 -63 Q-14 -67 -20 -64 Z M-28 -38 Q-16 -46 -8 -38 Q2 -46 10 -38 Q18 -44 28 -38 L17 -55 H-17 Z" fill="#FFF" />
  </g>
);

export const MEADOW: Scene = {
  sky: 'linear-gradient(#7CCBFF, #E3F6FF)',
  art: (
    <>
      <circle cx="42" cy="38" r="26" fill="#FFF" opacity="0.35" /><circle cx="42" cy="38" r="17" fill="#FFE066" />
      {cloud(250, 40)}{cloud(120, 26, 0.7)}
      <path d="M0 150 Q70 112 150 146 T320 132 V220 H0 Z" fill="#B5E5B0" /><path d="M0 178 Q90 150 170 172 T320 164 V220 H0 Z" fill="#7ED08A" />
      {roundTree(48, 176, 0.95, '#3FA85F', '#63C77B')}{roundTree(286, 168, 0.7, '#3FA85F', '#63C77B')}
      {daisy(94, 194, '#F472B6')}{daisy(238, 190, '#FFF')}{daisy(262, 202, '#FACC15')}{daisy(26, 200, '#FFF')}
    </>
  ),
};

export const SCENES: Record<string, Scene> = {
  beach: {
    sky: 'linear-gradient(#53BFFA, #D9F4FF)',
    art: (
      <>
        <circle cx="272" cy="36" r="26" fill="#FFF" opacity="0.35" /><circle cx="272" cy="36" r="17" fill="#FFE066" />{cloud(150, 30, 0.8)}
        <path d="M0 122 H320 V200 H0 Z" fill="#3FB1E5" /><path d="M20 136 h26 M196 132 h30 M250 146 h36 M90 146 h18" stroke="#FFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M236 124 l5 9 h34 l7 -9 Z" fill="#EF6A5B" /><path d="M257 121 V84 l20 34 Z M254 121 v-28 l-15 25 Z" fill="#FFF" />
        <path d="M0 178 Q80 150 170 166 T320 160 V220 H0 Z" fill="#FCE2A0" /><path d="M0 178 Q80 150 170 166 T320 160" fill="none" stroke="#FFF" strokeWidth="5" opacity="0.8" />
        <path d="M42 186 Q44 130 62 90 L71 94 Q56 134 54 186 Z" fill="#B07A44" />
        <g fill="#2FA66A"><path d="M66 90 C44 62 16 66 6 92 C26 80 44 84 66 94 Z" /><path d="M66 90 C88 60 116 68 126 92 C106 82 88 84 66 94 Z" /><path d="M66 90 C98 92 108 112 104 132 C96 112 84 102 66 94 Z" fill="#23805A" /></g>
        <path d="M66 90 C38 90 24 112 28 132 C38 114 50 104 66 94 Z M66 90 C58 62 72 46 90 48 C78 58 74 74 70 92 Z" fill="#4CC487" />
        <circle cx="62" cy="97" r="6" fill="#7A4E2D" /><circle cx="73" cy="98" r="6" fill="#5F3B20" />
        <g fill="#F2604D"><ellipse cx="270" cy="192" rx="15" ry="10" /><path d="M254 186 q-12 -6 -8 -16 q8 2 6 6 q6 2 8 8 Z M286 186 q12 -6 8 -16 q-8 2 -6 6 q-6 2 -8 8 Z" /></g><circle cx="265" cy="184" r="3.5" fill="#FFF" /><circle cx="275" cy="184" r="3.5" fill="#FFF" /><circle cx="265.5" cy="184.5" r="1.6" fill="#1E1B4B" /><circle cx="274.5" cy="184.5" r="1.6" fill="#1E1B4B" />
        <path d="M100 196 q-13 -3 -11 -13 q5 -9 11 -9 q6 0 11 9 q2 10 -11 13 Z" fill="#F9A8D4" /><path d="M100 194 V176 M100 194 L93 179 M100 194 L107 179" stroke="#DB2777" strokeWidth="1.5" />
      </>
    ),
  },
  snow: {
    sky: 'linear-gradient(#8DBBF5, #EFF6FF)',
    art: (
      <>
        <path d="M150 160 L236 58 L330 160 Z" fill="#9FB4D3" /><path d="M236 58 L330 160 H258 Z" fill="#839AC0" /><path d="M236 58 L208 91 L222 86 L234 100 L247 85 L262 90 Z" fill="#FFF" />
        <path d="M-20 160 L64 78 L150 160 Z" fill="#B7C8E2" /><path d="M64 78 L42 100 L54 97 L65 108 L76 97 L86 99 Z" fill="#FFF" />
        <path d="M0 162 Q90 134 170 156 T320 146 V220 H0 Z" fill="#E4EEFB" />{snowPine(40, 178, 1.05)}{snowPine(84, 164, 0.6)}
        <path d="M0 190 Q100 164 180 182 T320 176 V220 H0 Z" fill="#FFF" />
        <g><circle cx="272" cy="178" r="21" fill="#FFF" stroke="#D3E0F2" strokeWidth="2" /><circle cx="272" cy="148" r="14.5" fill="#FFF" stroke="#D3E0F2" strokeWidth="2" /><path d="M259 158 q13 7 26 0 l0 6 q-13 7 -26 0 Z M279 161 l6 15 h-7 l-4 -13 Z" fill="#EF4444" /><path d="M260 136 h24 v-3 h-5 v-12 h-14 v12 h-5 Z" fill="#334155" /><circle cx="267" cy="146" r="2" fill="#1E1B4B" /><circle cx="277" cy="146" r="2" fill="#1E1B4B" /><path d="M272 149 l-14 3 l14 2 Z" fill="#FB923C" /></g>
        {[[24, 30], [70, 50], [112, 22], [160, 40], [206, 20], [262, 34], [300, 62], [18, 92], [126, 82], [302, 116], [192, 78]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2 + (x % 3)} fill="#FFF" />)}
      </>
    ),
  },
  space: {
    sky: 'linear-gradient(#140F3C, #4A35A8)',
    art: (
      <>
        {[[20, 22], [92, 16], [134, 48], [206, 18], [246, 80], [304, 28], [18, 116], [104, 98], [300, 130], [222, 122]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.4 + (x % 3) * 0.5} fill="#FFF" />)}
        {sparkle(116, 34, 8, '#FFE066')}{sparkle(222, 50, 7)}{sparkle(30, 146, 6, '#F9A8D4')}
        <circle cx="54" cy="64" r="25" fill="#F6B26B" /><path d="M31 54 q23 9 46 -1 M30 68 q24 10 49 -1" stroke="#E08E45" strokeWidth="5" fill="none" /><path d="M16 76 C4 90 98 56 92 46 C90 42 82 44 78 47 M16 76 C22 80 34 78 40 76" fill="none" stroke="#FFE3AE" strokeWidth="5" strokeLinecap="round" />
        <circle cx="274" cy="44" r="19" fill="#4DB8E8" /><path d="M262 32 q10 -6 16 0 q-2 8 -10 8 q-2 8 -8 4 Z M276 48 q10 -4 14 2 q-4 10 -12 10 Z" fill="#6CC98D" />
        <path d="M0 184 Q80 156 170 172 T320 164 V220 H0 Z" fill="#9AA3C7" /><g fill="#7F89B0"><ellipse cx="42" cy="196" rx="17" ry="6" /><ellipse cx="104" cy="186" rx="9" ry="3.5" /><ellipse cx="226" cy="190" rx="12" ry="4.5" /></g>
        <g transform="translate(272 176)"><path d="M-15 -22 l-13 20 h13 Z M15 -22 l13 20 h-13 Z" fill="#EF4444" /><path d="M0 -84 C20 -62 20 -28 15 -6 H-15 C-20 -28 -20 -62 0 -84 Z" fill="#F8FAFC" /><path d="M0 -84 C20 -62 20 -28 15 -6 H5 C10 -34 8 -62 0 -84 Z" fill="#CBD5E1" /><path d="M0 -84 C8 -75 13 -66 15 -58 H-15 C-13 -66 -8 -75 0 -84 Z" fill="#EF4444" /><circle cx="0" cy="-42" r="8" fill="#7DD3FC" stroke="#64748B" strokeWidth="3" /><path d="M-9 -6 h18 l-3 8 h-12 Z" fill="#64748B" /></g>
      </>
    ),
  },
  castle: {
    sky: 'linear-gradient(#D7A6FA, #FFE9F3)',
    art: (
      <>
        <g fill="none" strokeWidth="7" opacity="0.8"><path d="M128 150 a88 88 0 0 1 176 0" stroke="#F87171" /><path d="M135 150 a81 81 0 0 1 162 0" stroke="#FDBA74" /><path d="M142 150 a74 74 0 0 1 148 0" stroke="#FDE047" /><path d="M149 150 a67 67 0 0 1 134 0" stroke="#86EFAC" /><path d="M156 150 a60 60 0 0 1 120 0" stroke="#7DD3FC" /></g>
        {cloud(300, 146, 1.1)}{cloud(140, 30, 0.7)}
        <path d="M0 156 Q80 126 160 150 T320 142 V220 H0 Z" fill="#A9DFA8" />
        <g><path d="M22 160 V98 h9 v8 h9 v-8 h9 v8 h9 v-8 h9 v8 h9 v-8 h9 v62 Z" fill="#F3E8FF" /><rect x="8" y="82" width="24" height="80" fill="#E9D5FF" /><rect x="76" y="82" width="24" height="80" fill="#E9D5FF" /><rect x="40" y="62" width="28" height="60" fill="#E9D5FF" /><path d="M4 84 L20 48 L36 84 Z M72 84 L88 48 L104 84 Z M36 64 L54 24 L72 64 Z" fill="#8B5CF6" /><path d="M20 48 L36 84 H22 Z M88 48 L104 84 H90 Z M54 24 L72 64 H56 Z" fill="#6D28D9" /><path d="M42 160 v-20 q12 -16 24 0 v20 Z" fill="#7A4E2D" /><g fill="#5B21B6"><path d="M16 108 v-8 q4 -6 8 0 v8 Z M84 108 v-8 q4 -6 8 0 v8 Z M50 88 v-9 q4 -6 8 0 v9 Z" /></g><path d="M54 24 v-14 l13 5 l-13 5" fill="#F472B6" stroke="#64748B" strokeWidth="1.5" /></g>
        <path d="M0 186 Q90 158 170 178 T320 170 V220 H0 Z" fill="#7ED08A" />
        {sparkle(222, 40, 8, '#FFF')}{sparkle(120, 66, 6, '#FFF')}{daisy(270, 186, '#F472B6')}{daisy(292, 196, '#FFF')}{daisy(30, 198, '#FACC15')}{daisy(246, 200, '#A78BFA')}
      </>
    ),
  },
  disco: {
    sky: 'linear-gradient(#3B1A86, #D8327F)',
    art: (
      <>
        <g opacity="0.3"><path d="M160 26 L-20 170 H60 Z" fill="#FDE047" /><path d="M160 26 L70 190 H130 Z" fill="#38BDF8" /><path d="M160 26 L190 190 H250 Z" fill="#4ADE80" /><path d="M160 26 L260 170 H340 Z" fill="#FDE047" /></g>
        <path d="M0 170 H320 V220 H0 Z" fill="#2B1B5E" />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${(i % 8) * 40} ${i < 8 ? 172 : 196} h38 v22 h-38 Z`} fill={['#F472B6', '#38BDF8', '#FACC15', '#4ADE80', '#A78BFA'][(i * 3 + (i > 7 ? 1 : 0)) % 5]} opacity="0.85" />)}
        <path d="M160 0 V10" stroke="#E2E8F0" strokeWidth="2" /><circle cx="160" cy="22" r="14" fill="#CBD5E1" /><path d="M147 17 h26 M146 23 h28 M149 30 h22 M154 9.5 q-5 12 0 25 M166 9.5 q5 12 0 25" stroke="#7C8BA5" strokeWidth="1.5" fill="none" />
        <g fill="#1E1B4B"><rect x="14" y="104" width="44" height="72" rx="6" /><rect x="262" y="104" width="44" height="72" rx="6" /></g>
        {[36, 284].map(x => <g key={x}><circle cx={x} cy="122" r="9" fill="#64748B" /><circle cx={x} cy="122" r="4" fill="#CBD5E1" /><circle cx={x} cy="151" r="15" fill="#64748B" /><circle cx={x} cy="151" r="7" fill="#F472B6" /></g>)}
        <g fill="#FFF"><path d="M72 70 v-28 l18 -5 v27 a7 5.5 0 1 1 -4 -5 v-15 l-10 3 v23 a7 5.5 0 1 1 -4 -5 Z" /><path d="M240 84 v-26 l12 7 v7 l-8 -4 v18 a7 5.5 0 1 1 -4 -5 Z" /></g>{sparkle(36, 60, 8, '#FDE047')}{sparkle(284, 60, 8, '#FDE047')}
      </>
    ),
  },
  underwater: {
    sky: 'linear-gradient(#5BD0F0, #1B66B5)',
    art: (
      <>
        <g fill="#FFF" opacity="0.18"><path d="M60 0 h40 L70 220 H-10 Z M150 0 h26 L190 220 H130 Z M230 0 h40 L330 220 H250 Z" /></g>
        <path d="M0 176 Q80 156 160 172 T320 164 V220 H0 Z" fill="#E9CF92" /><path d="M0 198 Q90 182 180 196 T320 188 V220 H0 Z" fill="#F6E2B0" />
        <g fill="none" strokeLinecap="round" strokeWidth="8"><path d="M24 190 q-12 -22 0 -42 t0 -42" stroke="#2FA66A" /><path d="M44 194 q10 -18 0 -34 t2 -30" stroke="#4CC487" /><path d="M300 184 q12 -22 0 -42 t0 -38" stroke="#2FA66A" /></g>
        <g fill="none" stroke="#FF7F8E" strokeWidth="9" strokeLinecap="round"><path d="M266 192 v-40 M266 172 q-18 -2 -18 -20 M266 164 q18 -2 18 -22" /></g>
        <g><path d="M70 60 q22 -20 44 0 q-22 20 -44 0 Z M72 60 l-16 -12 v24 Z" fill="#FACC15" /><path d="M90 50 q5 10 0 20" fill="none" stroke="#FFF" strokeWidth="4" /><circle cx="104" cy="57" r="3" fill="#1E1B4B" /></g>
        <g><path d="M258 84 q-20 -18 -40 0 q20 18 40 0 Z M256 84 l15 -11 v22 Z" fill="#FB7185" /><circle cx="228" cy="81" r="3" fill="#1E1B4B" /></g>
        <g><path d="M262 38 q-14 -12 -28 0 q14 12 28 0 Z M260 38 l11 -8 v16 Z" fill="#A78BFA" /><circle cx="241" cy="36" r="2.2" fill="#1E1B4B" /></g>
        <g fill="none" stroke="#FFF" strokeWidth="2" opacity="0.8"><circle cx="128" cy="42" r="6" /><circle cx="138" cy="24" r="4" /><circle cx="210" cy="56" r="5" /><circle cx="50" cy="104" r="5" /><circle cx="286" cy="92" r="6" /></g>
        <path d="M92 200 l3.500 7 l8 1 l-6 5.500 l1.500 8 l-7 -4 l-7 4 l1.500 -8 l-6 -5.500 l8 -1 Z" fill="#FB923C" />
      </>
    ),
  },
  autumn: {
    sky: 'linear-gradient(#FFB978, #FFF1D0)',
    art: (
      <>
        <circle cx="262" cy="46" r="18" fill="#FFF0B3" /><path d="M0 146 Q80 116 160 140 T320 130 V220 H0 Z" fill="#E9B872" />
        {roundTree(92, 150, 0.6, '#D9822B', '#F0A848')}{roundTree(236, 146, 0.6, '#C8553D', '#E27A5F')}
        <path d="M0 180 Q90 152 170 172 T320 162 V220 H0 Z" fill="#C98B4B" />{roundTree(42, 184, 1.05, '#E8762D', '#F9A24B')}{roundTree(290, 174, 0.8, '#D9A21B', '#F3C444')}
        <g transform="translate(262 196)"><path d="M-24 6 C-26 -20 14 -26 20 0 L22 6 Z" fill="#7A4E2D" /><path d="M-20 -6 l-7 -5 M-13 -14 l-5 -7 M-4 -18 l-1 -8 M6 -16 l4 -7 M-23 1 l-8 -2" stroke="#5F3B20" strokeWidth="3" strokeLinecap="round" /><path d="M10 6 C8 -6 18 -10 26 -2 L34 3 Q30 7 24 6 Z" fill="#F3D3A6" /><circle cx="21" cy="-2" r="1.8" fill="#1E1B4B" /><circle cx="34" cy="3" r="2.2" fill="#1E1B4B" /></g>
        <g><path d="M88 206 h10 v-13 h-10 Z" fill="#FFF3D6" /><path d="M76 195 q17 -24 34 0 Z" fill="#DC3B2E" /><circle cx="87" cy="189" r="2.6" fill="#FFF" /><circle cx="98" cy="187" r="2.6" fill="#FFF" /></g>
        {[[112, 60, 20, '#E8762D'], [206, 36, 80, '#C8553D'], [150, 24, 140, '#D9A21B'], [28, 36, 45, '#C8553D'], [298, 92, 10, '#E8762D'], [118, 112, 200, '#D9A21B']].map(([x, y, a, c]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M0 -8 q9 6 0 16 q-9 -10 0 -16 Z" fill={String(c)} /><path d="M0 -4 v15" stroke="#7A4E2D" strokeWidth="1.3" /></g>
        ))}
      </>
    ),
  },
};
