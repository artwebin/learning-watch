import type { ReactNode } from 'react';

/*
 * Drawings of everything Tika can wear, by gear id. They share her drawing's coordinates:
 * eyes at 41,48 and 79,48, neck at y 80, the edge of a hat at y 24, a held thing at 104,106.
 */

const petals = (x: number, y: number, color: string, r = 4) => (
  <g key={`${x}-${y}`}>
    {[0, 72, 144, 216, 288].map(a => (
      <circle key={a} cx={x + r * Math.sin((a * Math.PI) / 180)} cy={y - r * Math.cos((a * Math.PI) / 180)} r={r * 0.8} fill={color} />
    ))}
    <circle cx={x} cy={y} r={r * 0.65} fill="#FDE047" />
  </g>
);

const star = (x: number, y: number, r: number, fill: string) => (
  <path
    key={`${x}-${y}`}
    transform={`translate(${x} ${y}) scale(${r / 24})`}
    d="M0 -24 L6.5 -9 L23 -7.5 L10.5 3.5 L14 19.5 L0 11 L-14 19.5 L-10.5 3.5 L-23 -7.5 L-6.5 -9 Z"
    fill={fill}
  />
);

const HEART = 'M0 17 C-22 2 -18 -16 -8 -16 C-3 -16 0 -12 0 -9 C0 -12 3 -16 8 -16 C18 -16 22 2 0 17 Z';

const HEAD: Record<string, ReactNode> = {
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
      {[star(60, 0, 6, '#FDE047'), star(70, 13, 5, '#FDE047'), star(49, 14, 5, '#FDE047')]}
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
  chef: (
    <g fill="#FFF" stroke="#94A3B8" strokeWidth="2">
      <path d="M38 14 C18 10 20 -14 40 -12 C46 -30 74 -30 80 -12 C100 -14 102 10 82 14 Z" />
      <path d="M38 10 H82 V27 H38 Z" />
      <path d="M50 12 V20 M60 12 V20 M70 12 V20" fill="none" />
    </g>
  ),
  cowboy: (
    <g fill="#A16207" stroke="#713F12" strokeWidth="1.5">
      <path d="M36 20 C34 -8 44 -20 52 -14 Q60 -8 68 -14 C76 -20 86 -8 84 20 Z" />
      <path d="M8 12 Q18 26 60 26 Q102 26 112 12 Q108 34 60 34 Q12 34 8 12 Z" />
      <path d="M36 14 Q60 22 84 14 V20 Q60 28 36 20 Z" fill="#FDE68A" stroke="none" />
    </g>
  ),
  pirate: (
    <g>
      <path d="M12 26 C22 4 36 -18 60 -18 C84 -18 98 4 108 26 Q84 14 60 14 Q36 14 12 26 Z" fill="#1F2937" stroke="#FACC15" strokeWidth="2.5" />
      <circle cx="60" cy="-4" r="7" fill="#FFF" /><rect x="56" y="1" width="8" height="5" rx="1" fill="#FFF" />
      <circle cx="57" cy="-4" r="1.8" fill="#1F2937" /><circle cx="63" cy="-4" r="1.8" fill="#1F2937" />
    </g>
  ),
  unicorn: (
    <g strokeLinejoin="round">
      <path d="M52 22 L60 -32 L68 22 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
      <path d="M53 14 L67 8 M55 2 L65 -4 M57 -10 L63 -14" stroke="#D97706" strokeWidth="2" />
      <path d="M34 26 Q38 10 50 18 Q46 26 34 26 Z" fill="#F472B6" /><path d="M86 26 Q82 10 70 18 Q74 26 86 26 Z" fill="#A78BFA" />
      <path d="M46 24 Q60 10 74 24 Q60 30 46 24 Z" fill="#38BDF8" />
    </g>
  ),
  'space-helmet': (
    <g>
      <circle cx="60" cy="42" r="50" fill="rgba(186,230,253,0.35)" stroke="#E2E8F0" strokeWidth="6" />
      <path d="M26 20 Q36 4 52 0" fill="none" stroke="#FFF" strokeWidth="5" strokeLinecap="round" />
      <path d="M60 -8 V-24" stroke="#94A3B8" strokeWidth="4" /><circle cx="60" cy="-26" r="5" fill="#EF4444" />
      <rect x="28" y="83" width="64" height="10" rx="5" fill="#CBD5E1" />
    </g>
  ),
  'straw-hat': (
    <g stroke="#CA8A04" strokeWidth="1.5">
      <ellipse cx="60" cy="24" rx="50" ry="9" fill="#FDE68A" />
      <path d="M34 22 Q34 -8 60 -8 Q86 -8 86 22 Q60 30 34 22 Z" fill="#FDE68A" />
      <path d="M34 14 Q60 22 86 14 V21 Q60 29 34 21 Z" fill="#EF4444" stroke="none" />
    </g>
  ),
  flowers: (
    <g>
      <path d="M26 26 Q60 6 94 26" fill="none" stroke="#16A34A" strokeWidth="6" />
      {[petals(30, 23, '#F472B6', 6), petals(45, 16, '#FFF', 6), petals(60, 13, '#A78BFA', 7), petals(75, 16, '#FB923C', 6), petals(90, 23, '#38BDF8', 6)]}
    </g>
  ),
  beanie: (
    <g>
      <circle cx="60" cy="-14" r="10" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <path d="M28 20 Q30 -10 60 -10 Q90 -10 92 20 Z" fill="#DC2626" />
      <path d="M33 6 L43 0 L53 6 L63 0 L73 6 L83 0 L88 6" fill="none" stroke="#FFF" strokeWidth="3.5" />
      <rect x="25" y="15" width="70" height="13" rx="6" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
    </g>
  ),
  headphones: (
    <g>
      <path d="M16 46 C14 -12 106 -12 104 46" fill="none" stroke="#1F2937" strokeWidth="8" />
      <rect x="6" y="38" width="17" height="30" rx="8" fill="#EC4899" stroke="#831843" strokeWidth="2" />
      <rect x="97" y="38" width="17" height="30" rx="8" fill="#EC4899" stroke="#831843" strokeWidth="2" />
    </g>
  ),
  conductor: (
    <g>
      <path d="M32 18 V-4 Q60 -14 88 -4 V18 Z" fill="#1E3A8A" />
      <rect x="31" y="10" width="58" height="10" fill="#DC2626" />
      <path d="M34 20 Q60 38 86 20 Z" fill="#111827" />
      <circle cx="60" cy="3" r="6" fill="#FACC15" />
    </g>
  ),
  pilot: (
    <g>
      <path d="M20 4 Q60 -26 100 4 L88 14 H32 Z" fill="#1E293B" />
      <path d="M32 12 H88 V22 H32 Z" fill="#F8FAFC" />
      <path d="M34 22 Q60 38 86 22 Z" fill="#0F172A" />
      <path d="M60 -2 L78 -6 Q74 4 62 6 H58 Q46 4 42 -6 Z" fill="#FACC15" />{star(60, 1, 6, '#FEF08A')}
    </g>
  ),
  jester: (
    <g strokeLinejoin="round">
      <path d="M34 24 Q28 -6 6 -4 Q14 -24 36 -14 Q50 -8 52 24 Z" fill="#7C3AED" />
      <path d="M86 24 Q92 -6 114 -4 Q106 -24 84 -14 Q70 -8 68 24 Z" fill="#16A34A" />
      <path d="M44 24 Q44 -10 60 -28 Q76 -10 76 24 Z" fill="#F59E0B" />
      <g fill="#FDE047" stroke="#A16207" strokeWidth="1.5"><circle cx="6" cy="-2" r="5" /><circle cx="114" cy="-2" r="5" /><circle cx="60" cy="-28" r="5" /></g>
      <rect x="30" y="19" width="60" height="8" rx="4" fill="#EF4444" />
    </g>
  ),
  racer: (
    <g>
      <path d="M12 44 C10 -22 110 -22 108 44 L100 44 C98 20 82 20 60 20 C38 20 22 20 20 44 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
      <path d="M52 -5 H68 V20 H52 Z" fill="#FFF" />
      <path d="M22 22 Q60 10 98 22 L98 28 Q60 18 22 28 Z" fill="#1F2937" />
    </g>
  ),
  nightcap: (
    <g>
      <path d="M30 22 Q40 -26 78 -18 Q108 -10 108 22 Q96 0 84 4 Q90 14 90 22 Z" fill="#60A5FA" />
      {[star(56, 2, 6, '#FEF08A'), star(76, -6, 5, '#FEF08A')]}
      <rect x="26" y="17" width="68" height="11" rx="5.5" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="108" cy="26" r="7" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
    </g>
  ),
  laurel: (
    <g transform="translate(0 11)">
      <path d="M22 30 Q30 4 56 2 M98 30 Q90 4 64 2" fill="none" stroke="#A16207" strokeWidth="3" strokeLinecap="round" />
      {[[22, 25, -20], [25, 15, 0], [32, 7, 22], [42, 1, 45], [53, -2, 65]].map(([x, y, a]) => (
        <g key={x} fill="#FACC15" stroke="#A16207" strokeWidth="1.2">
          <path transform={`translate(${x} ${y}) rotate(${a})`} d="M0 7 Q-9 -2 0 -13 Q9 -2 0 7 Z" /><path transform={`translate(${120 - x} ${y}) rotate(${-a})`} d="M0 7 Q-9 -2 0 -13 Q9 -2 0 7 Z" />
        </g>
      ))}
    </g>
  ),
  cuckoo: (
    <g strokeLinejoin="round">
      <path d="M34 26 V2 L60 -20 L86 2 V26 Q60 33 34 26 Z" fill="#B87443" stroke="#78350F" strokeWidth="1.5" /><path d="M24 4 L60 -30 L96 4 L90 10 L60 -17 L30 10 Z" fill="#22A55B" stroke="#14532D" strokeWidth="1.5" />
      <circle cx="49" cy="14" r="9" fill="#FFF" stroke="#FACC15" strokeWidth="3" /><path d="M49 14 V8 M49 14 H53" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
      <path d="M66 22 V8 q7 -8 14 0 v14 Z" fill="#451A03" /><path d="M69 18 q0 -9 8 -9 q7 0 7 6 l7 1.5 l-7 2.5 q-6 7 -15 -1 Z" fill="#38BDF8" /><circle cx="79" cy="13" r="1.6" fill="#1E1B4B" />
    </g>
  ),
  'time-crown': (
    <g strokeLinejoin="round">
      <path d="M30 26 L22 -8 L41 4 L46 -16 L60 -4 L74 -16 L79 4 L98 -8 L90 26 Q60 34 30 26 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
      <g fill="#A855F7" stroke="#FFF" strokeWidth="1.5"><circle cx="22" cy="-9" r="4.5" /><circle cx="98" cy="-9" r="4.5" /><circle cx="46" cy="-17" r="4.5" /><circle cx="74" cy="-17" r="4.5" /></g>
      <circle cx="60" cy="11" r="13" fill="#FFF" stroke="#7C3AED" strokeWidth="3.5" /><path d="M60 11 V3 M60 11 L66 14.5" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="38" cy="18" r="3" fill="#EF4444" /><circle cx="82" cy="18" r="3" fill="#EF4444" />
    </g>
  ),
};

const EYES: Record<string, ReactNode> = {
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
  sunglasses: (
    <g fill="#111827">
      <path d="M20 38 H57 V50 Q55 64 39 64 Q22 64 20 48 Z M63 38 H100 V48 Q98 64 81 64 Q65 64 63 50 Z" />
      <rect x="18" y="35" width="84" height="6" rx="3" />
      <path d="M27 44 L36 44 L30 54 Z M70 44 L79 44 L73 54 Z" fill="#6B7280" />
    </g>
  ),
  'heart-glasses': (
    <g fill="rgba(244,63,94,0.3)" stroke="#E11D48" strokeWidth="3.5" strokeLinejoin="round">
      {[41, 79].map(x => <path key={x} transform={`translate(${x} 48) scale(1.25)`} d={HEART} />)}
      <path d="M55 42 Q60 38 65 42" fill="none" />
    </g>
  ),
  goggles: (
    <g>
      <path d="M15 46 H105" stroke="#0E7490" strokeWidth="7" />
      <g fill="rgba(103,232,249,0.45)" stroke="#06B6D4" strokeWidth="6"><ellipse cx="40" cy="48" rx="19" ry="17" /><ellipse cx="80" cy="48" rx="19" ry="17" /></g>
    </g>
  ),
  mask: (
    <path
      d="M14 40 Q36 22 60 34 Q84 22 106 40 Q104 66 80 66 Q66 66 60 56 Q54 66 40 66 Q16 66 14 40 Z M41 36 a13 13 0 1 0 0.1 0 Z M79 36 a13 13 0 1 0 0.1 0 Z"
      fill="#DC2626" fillRule="evenodd" stroke="#7F1D1D" strokeWidth="1.5"
    />
  ),
  monocle: (
    <g fill="none" stroke="#CA8A04">
      <circle cx="79" cy="48" r="19" strokeWidth="4.5" fill="rgba(255,255,255,0.2)" />
      <path d="M95 60 Q108 80 92 98" strokeWidth="2" strokeDasharray="3 2" />
    </g>
  ),
  'crystal-glasses': (
    <g fill="rgba(103,232,249,0.3)" stroke="#8B5CF6" strokeWidth="4" strokeLinejoin="round">
      {[41, 79].map(x => <path key={x} transform={`translate(${x} 48)`} d="M-9 -19 H9 L19 -8 V8 L9 19 H-9 L-19 8 V-8 Z" />)}
      <path d="M31 41 L38 34 M69 41 L76 34" stroke="#FFF" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  'rainbow-glasses': (
    <g fill="none" strokeWidth="3">
      {[41, 79].map(x => (
        <g key={x}><circle cx={x} cy="48" r="23" stroke="#EF4444" /><circle cx={x} cy="48" r="20" stroke="#FACC15" /><circle cx={x} cy="48" r="17" stroke="#22C55E" /><circle cx={x} cy="48" r="14.5" stroke="#3B82F6" strokeWidth="2" /></g>
      ))}
    </g>
  ),
};

const NECK: Record<string, ReactNode> = {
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
  pearls: (
    <g fill="#FDF2F8" stroke="#DB2777" strokeWidth="1.2">
      {[[30, 76], [37, 82], [45, 87], [54, 90], [66, 90], [75, 87], [83, 82], [90, 76]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" />)}
      <path transform="translate(60 99) scale(0.55)" d={HEART} fill="#EC4899" />
    </g>
  ),
  tie: (
    <g fill="#7C3AED" stroke="#4C1D95" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M53 77 H67 L64 87 H56 Z" /><path d="M56 87 H64 L70 116 L60 125 L50 116 Z" />
      <path d="M53 104 L66 97 M51 114 L68 106" stroke="#FDE047" strokeWidth="3" />
    </g>
  ),
  lei: (
    <g>
      {[petals(24, 76, '#F472B6', 6), petals(34, 84, '#FB923C', 6), petals(46, 90, '#FDE68A', 6), petals(60, 92, '#F472B6', 6), petals(74, 90, '#FB923C', 6), petals(86, 84, '#FDE68A', 6), petals(96, 76, '#F472B6', 6)]}
    </g>
  ),
  stopwatch: (
    <g>
      <path d="M40 76 L60 92 L80 76" fill="none" stroke="#DC2626" strokeWidth="4" />
      <rect x="56" y="88" width="8" height="6" fill="#64748B" />
      <circle cx="60" cy="106" r="14" fill="#FFF" stroke="#64748B" strokeWidth="4" />
      <path d="M60 106 V97 M60 106 L66 109" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  'star-chain': (
    <g>
      <path d="M26 74 Q60 104 94 74" fill="none" stroke="#A16207" strokeWidth="2.5" />
      {[star(33, 81, 6, '#38BDF8'), star(45, 89, 7, '#F472B6'), star(60, 94, 11, '#FACC15'), star(75, 89, 7, '#4ADE80'), star(87, 81, 6, '#A78BFA')]}
    </g>
  ),
};

/** Drawn behind her. */
const BACK: Record<string, ReactNode> = {
  cape: <path d="M26 72 Q60 60 94 72 L122 134 Q106 126 92 136 Q76 128 60 138 Q44 128 28 136 Q14 126 -2 134 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />,
  cloak: (
    <g>
      <path d="M26 70 Q60 58 94 70 L124 138 H-4 Z" fill="#6D28D9" />
      <path d="M-4 128 H124 V140 H-4 Z" fill="#FFF" /><g fill="#1F2937"><circle cx="6" cy="134" r="2" /><circle cx="24" cy="133" r="2" /><circle cx="96" cy="133" r="2" /><circle cx="114" cy="134" r="2" /></g>
    </g>
  ),
  fairy: (
    <g fill="rgba(191,219,254,0.9)" stroke="#60A5FA" strokeWidth="2">
      <path d="M30 78 C2 34 -26 50 -14 74 C-8 86 12 88 30 82 Z M90 78 C118 34 146 50 134 74 C128 86 108 88 90 82 Z" />
      <path d="M30 84 C4 88 -14 104 -2 116 C10 124 26 106 32 92 Z M90 84 C116 88 134 104 122 116 C110 124 94 106 88 92 Z" />
    </g>
  ),
  butterfly: (
    <g stroke="#1F2937" strokeWidth="2.5">
      <path d="M30 78 C6 22 -30 36 -18 70 C-12 86 12 90 30 82 Z M90 78 C114 22 150 36 138 70 C132 86 108 90 90 82 Z" fill="#F97316" />
      <path d="M30 84 C2 90 -16 108 -2 122 C12 130 28 108 32 92 Z M90 84 C118 90 136 108 122 122 C108 130 92 108 88 92 Z" fill="#FACC15" />
      <g fill="#FFF" stroke="none"><circle cx="-4" cy="58" r="5" /><circle cx="124" cy="58" r="5" /><circle cx="6" cy="110" r="4" /><circle cx="114" cy="110" r="4" /></g>
    </g>
  ),
  dragon: (
    <g fill="#16A34A" stroke="#14532D" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M30 80 L-20 32 L-18 62 L-28 74 L-14 84 L-18 104 L6 96 L32 104 Z" />
      <path d="M90 80 L140 32 L138 62 L148 74 L134 84 L138 104 L114 96 L88 104 Z" />
      <path d="M26 86 L-18 62 M26 90 L-14 84 M94 86 L138 62 M94 90 L134 84" fill="none" />
    </g>
  ),
  jetpack: (
    <g>
      <path d="M2 116 L8 140 L14 116 Z M106 116 L112 140 L118 116 Z" fill="#F97316" /><path d="M5 116 L8 129 L11 116 Z M109 116 L112 129 L115 116 Z" fill="#FDE047" />
      <g fill="#94A3B8" stroke="#334155" strokeWidth="2"><path d="M-2 72 Q8 48 18 72 V116 H-2 Z M102 72 Q112 48 122 72 V116 H102 Z" /></g>
      <path d="M-2 84 H18 M102 84 H122" stroke="#DC2626" strokeWidth="6" />
    </g>
  ),
  'star-cape': (
    <g>
      <path d="M26 72 Q60 60 94 72 L124 136 Q92 128 60 138 Q28 128 -4 136 Z" fill="#312E81" stroke="#818CF8" strokeWidth="2.5" />
      {[star(8, 118, 6, '#FDE047'), star(20, 98, 4, '#FFF'), star(112, 118, 6, '#FDE047'), star(100, 98, 4, '#FFF'), star(-1, 131, 3.5, '#FFF'), star(121, 131, 3.5, '#FFF')]}
    </g>
  ),
  phoenix: (
    <g strokeLinejoin="round">
      <path d="M30 80 C14 50 -6 40 -26 22 C-24 40 -26 46 -34 54 C-26 60 -26 66 -30 78 C-20 80 -18 88 -18 100 C-6 96 0 104 6 114 C16 106 28 104 32 98 Z M90 80 C106 50 126 40 146 22 C144 40 146 46 154 54 C146 60 146 66 150 78 C140 80 138 88 138 100 C126 96 120 104 114 114 C104 106 92 104 88 98 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
      <path d="M30 82 C14 62 0 54 -16 44 C-14 56 -16 62 -20 68 C-10 72 -8 80 -8 90 C4 86 12 92 18 100 L32 94 Z M90 82 C106 62 120 54 136 44 C134 56 136 62 140 68 C130 72 128 80 128 90 C116 86 108 92 102 100 L88 94 Z" fill="#F97316" />
      <path d="M30 86 C18 74 8 68 -4 64 C-2 74 0 78 4 82 C12 80 18 86 22 92 L32 92 Z M90 86 C102 74 112 68 124 64 C122 74 120 78 116 82 C108 80 102 86 98 92 L88 92 Z" fill="#FDE047" />
    </g>
  ),
  backpack: <rect x="4" y="58" width="112" height="66" rx="20" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />,
};

/** The part of a thing on her back that shows in front. */
const BACK_FRONT: Record<string, ReactNode> = {
  'star-cape': <><path d="M27 74 Q60 88 93 74" fill="none" stroke="#312E81" strokeWidth="6" />{star(60, 83, 7, '#FDE047')}</>,
  cape: <path d="M27 74 Q60 88 93 74" fill="none" stroke="#DC2626" strokeWidth="5" />,
  cloak: <path d="M25 72 Q60 92 95 72 L94 82 Q60 102 26 82 Z" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />,
  backpack: <path d="M32 74 Q28 96 32 116 M88 74 Q92 96 88 116" fill="none" stroke="#B45309" strokeWidth="6" />,
  jetpack: <path d="M30 76 Q28 96 32 112 M90 76 Q92 96 88 112" fill="none" stroke="#334155" strokeWidth="5" />,
};

const HOLD: Record<string, ReactNode> = {
  balloon: (
    <g>
      <path d="M104 106 Q112 80 118 48" fill="none" stroke="#64748B" strokeWidth="2" />
      <ellipse cx="119" cy="28" rx="16" ry="20" fill="#EF4444" /><path d="M115 48 h8 l-4 -5 z" fill="#B91C1C" />
      <ellipse cx="113" cy="20" rx="4" ry="6" fill="rgba(255,255,255,0.6)" />
    </g>
  ),
  'ice-cream': (
    <g>
      <path d="M95 86 H117 L106 118 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
      <circle cx="100" cy="80" r="9" fill="#F9A8D4" /><circle cx="112" cy="80" r="9" fill="#A7F3D0" /><circle cx="106" cy="69" r="9" fill="#FEF3C7" />
      <circle cx="106" cy="59" r="3.5" fill="#DC2626" />
    </g>
  ),
  wand: (
    <g>
      <path d="M98 118 L116 70" stroke="#1F2937" strokeWidth="5" strokeLinecap="round" /><path d="M113 78 L116 70" stroke="#FFF" strokeWidth="5" strokeLinecap="round" />
      {[star(118, 62, 13, '#FACC15'), star(104, 52, 4, '#FDE68A'), star(130, 78, 4, '#FDE68A')]}
    </g>
  ),
  umbrella: (
    <g>
      <path d="M106 118 q6 8 10 0 V26" fill="none" stroke="#7C2D12" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M84 40 Q88 8 116 8 Q144 8 148 40 Q140 32 132 40 Q124 32 116 40 Q108 32 100 40 Q92 32 84 40 Z" fill="#06B6D4" stroke="#0E7490" strokeWidth="1.5" />
      <path d="M116 8 Q102 20 100 40 M116 8 Q130 20 132 40" fill="none" stroke="#FFF" strokeWidth="2.5" />
    </g>
  ),
  guitar: (
    <g transform="rotate(38 84 104)">
      <rect x="80" y="54" width="8" height="42" fill="#78350F" /><rect x="77" y="46" width="14" height="12" rx="3" fill="#1F2937" />
      <path d="M84 90 C100 88 98 104 95 107 C108 118 98 136 84 136 C70 136 60 118 73 107 C70 104 68 88 84 90 Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
      <circle cx="84" cy="111" r="6" fill="#431407" /><path d="M82 58 V126 M86 58 V126" stroke="#FEF3C7" strokeWidth="1" />
    </g>
  ),
  sceptre: (
    <g>
      <path d="M100 126 L112 62" stroke="#CA8A04" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="114" cy="52" r="11" fill="#A855F7" stroke="#FACC15" strokeWidth="4" /><circle cx="110" cy="48" r="3" fill="#F3E8FF" />
    </g>
  ),
  flag: (
    <g>
      <path d="M102 122 L108 52" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      <path d="M108 52 Q120 46 128 54 Q136 60 144 54 L142 78 Q134 84 126 77 Q118 70 106 76 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />{star(125, 65, 8, '#FFF')}
    </g>
  ),
  apple: (
    <g>
      <path d="M106 88 C92 80 86 96 92 108 C97 118 102 116 106 114 C110 116 115 118 120 108 C126 96 120 80 106 88 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
      <path d="M106 88 Q106 80 110 77" fill="none" stroke="#78350F" strokeWidth="3" /><path d="M110 80 Q120 72 124 80 Q116 86 110 80 Z" fill="#22C55E" />
    </g>
  ),
  book: (
    <g strokeLinejoin="round">
      <path d="M82 92 L105 98 L128 92 V118 L105 124 L82 118 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
      <path d="M86 90 Q96 88 105 95 Q114 88 124 90 V114 Q114 112 105 119 Q96 112 86 114 Z" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <path d="M105 95 V119 M91 97 L100 99 M91 103 L100 105 M110 99 L119 97 M110 105 L119 103" stroke="#94A3B8" strokeWidth="1.5" />
    </g>
  ),
  toothbrush: (
    <g>
      <path d="M98 122 L114 64" stroke="#06B6D4" strokeWidth="6" strokeLinecap="round" />
      <path d="M109 78 L100 75 L105 58 L114 61 Z" fill="#FFF" stroke="#94A3B8" strokeWidth="1.5" /><path d="M101 62 q-6 -8 2 -10 q8 -1 5 8 z" fill="#A5F3FC" />
    </g>
  ),
  bouquet: (
    <g>
      <path d="M104 116 L96 86 M104 116 L106 82 M104 116 L117 88" stroke="#16A34A" strokeWidth="3" /><path d="M92 96 L118 96 L108 122 H100 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
      {[petals(94, 84, '#F472B6', 7), petals(107, 76, '#A78BFA', 7), petals(119, 86, '#FB923C', 7)]}
    </g>
  ),
  lantern: (
    <g>
      <circle cx="108" cy="100" r="25" fill="#FDE047" opacity="0.3" /><path d="M98 84 q10 -16 20 0" fill="none" stroke="#334155" strokeWidth="3" />
      <path d="M96 84 h24 l-4 -6 h-16 Z M95 114 h26 v6 h-26 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" /><rect x="98" y="84" width="20" height="30" fill="#FEF9C3" stroke="#334155" strokeWidth="2.5" />
      <path d="M108 90 q9 11 0 19 q-9 -8 0 -19 Z" fill="#F97316" /><path d="M108 98 q4 6 0 10 q-4 -4 0 -10 Z" fill="#FDE047" />
    </g>
  ),
  spyglass: (
    <g transform="rotate(-38 104 104)" stroke="#78350F" strokeWidth="1.5">
      <rect x="88" y="98" width="18" height="12" rx="2" fill="#FACC15" /><rect x="104" y="96" width="18" height="16" rx="2" fill="#B45309" /><rect x="120" y="93" width="20" height="22" rx="3" fill="#92400E" /><rect x="137" y="91" width="7" height="26" rx="3" fill="#FACC15" /><path d="M108 99 h10 M124 97 h11" stroke="#FFF" strokeOpacity="0.5" strokeWidth="2.5" />
    </g>
  ),
};

const FEET: Record<string, ReactNode> = {
  boots: (
    <g fill="#FACC15" stroke="#A16207" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M38 116 H54 V140 H30 Q29 131 38 130 Z" /><path d="M82 116 H66 V140 H90 Q91 131 82 130 Z" />
      <path d="M37 120 H55 M65 120 H83" stroke="#FFF" strokeWidth="3" />
    </g>
  ),
  skates: (
    <g>
      <g fill="#EC4899" stroke="#9D174D" strokeWidth="1.5"><path d="M38 118 H54 V134 H31 Q31 128 38 127 Z" /><path d="M82 118 H66 V134 H89 Q89 128 82 127 Z" /></g>
      <g fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2">{[36, 49, 71, 84].map(x => <circle key={x} cx={x} cy="138" r="4" />)}</g>
    </g>
  ),
  slippers: (
    <g>
      <g fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.5"><ellipse cx="43" cy="134" rx="15" ry="8" /><ellipse cx="77" cy="134" rx="15" ry="8" /></g>
      <g fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.5"><ellipse cx="38" cy="122" rx="3" ry="8" /><ellipse cx="46" cy="122" rx="3" ry="8" /><ellipse cx="74" cy="122" rx="3" ry="8" /><ellipse cx="82" cy="122" rx="3" ry="8" /></g>
      <g fill="#1F2937"><circle cx="38" cy="133" r="1.6" /><circle cx="46" cy="133" r="1.6" /><circle cx="74" cy="133" r="1.6" /><circle cx="82" cy="133" r="1.6" /></g>
    </g>
  ),
  'rocket-boots': (
    <g strokeLinejoin="round">
      <g fill="#F97316"><path d="M33 138 L41 154 L49 138 Z M71 138 L79 154 L87 138 Z" /></g><g fill="#FDE047"><path d="M37 138 L41 147 L45 138 Z M75 138 L79 147 L83 138 Z" /></g>
      <g fill="#E2E8F0" stroke="#475569" strokeWidth="1.5"><path d="M37 116 H54 V138 H29 Q29 129 37 128 Z M83 116 H66 V138 H91 Q91 129 83 128 Z" /></g>
      <path d="M36 121 H55 M65 121 H84" stroke="#EF4444" strokeWidth="4" /><path d="M30 134 H54 M66 134 H90" stroke="#38BDF8" strokeWidth="3" />
    </g>
  ),
};

export const GEAR_ART = { head: HEAD, eyes: EYES, neck: NECK, back: BACK, backFront: BACK_FRONT, hold: HOLD, feet: FEET };

export interface Plumage {
  body: string;
  /** Wings and ears. */
  dark: string;
  belly: string;
  marks: string;
}

export const PLAIN: Plumage = { body: '#B87443', dark: '#8A5330', belly: '#F9E3C5', marks: '#DDB98C' };

/** "rainbow" has no plain colour for the body; it is painted with stripes. */
export const PLUMAGE: Record<string, Plumage> = {
  pink: { body: '#F9A8D4', dark: '#DB2777', belly: '#FDF2F8', marks: '#F9A8D4' },
  blue: { body: '#60A5FA', dark: '#1D4ED8', belly: '#DBEAFE', marks: '#93C5FD' },
  green: { body: '#4ADE80', dark: '#15803D', belly: '#DCFCE7', marks: '#86EFAC' },
  purple: { body: '#A78BFA', dark: '#6D28D9', belly: '#EDE9FE', marks: '#C4B5FD' },
  gold: { body: '#FACC15', dark: '#CA8A04', belly: '#FEF9C3', marks: '#FDE047' },
  galaxy: { body: '#4C3FB0', dark: '#1E1B4B', belly: '#C7D2FE', marks: '#F0ABFC' },
  rainbow: { body: '', dark: '#7C3AED', belly: '#FFFBEB', marks: '#FCD34D' },
};
export const RAINBOW = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'];
