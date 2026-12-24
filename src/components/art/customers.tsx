import type { ReactNode } from 'react';

interface Animal {
  fur: string;
  dark: string;
  light: string;
  shirt: string;
  ears: ReactNode;
  /** Drawn over the face. */
  extra?: ReactNode;
}

const ANIMALS: Animal[] = [
  { // bear
    fur: '#B9794A', dark: '#94582F', light: '#F0CFA8', shirt: '#38BDF8',
    ears: <><circle cx="42" cy="38" r="20" fill="#94582F" /><circle cx="118" cy="38" r="20" fill="#94582F" /><circle cx="42" cy="38" r="10" fill="#F0CFA8" /><circle cx="118" cy="38" r="10" fill="#F0CFA8" /></>,
  },
  { // rabbit
    fur: '#E9E6F5', dark: '#C3BCDD', light: '#FFFFFF', shirt: '#F472B6',
    ears: <><path d="M58 46 C34 20 34 -22 50 -26 C68 -26 74 14 72 42 Z M102 46 C126 20 126 -22 110 -26 C92 -26 86 14 88 42 Z" fill="#E9E6F5" /><path d="M59 34 C46 14 46 -10 52 -14 C62 -10 66 14 65 34 Z M101 34 C114 14 114 -10 108 -14 C98 -10 94 14 95 34 Z" fill="#FFB8CC" /></>,
    extra: <path d="M73 101 h14 v11 q-7 3 -14 0 Z M80 101 v11" fill="#FFF" stroke="#C3BCDD" strokeWidth="1.5" />,
  },
  { // fox
    fur: '#FF9142', dark: '#D96A1C', light: '#FFF3E4', shirt: '#4ADE80',
    ears: <><path d="M28 62 L30 6 L74 36 Z M132 62 L130 6 L86 36 Z" fill="#FF9142" /><path d="M36 44 L38 20 L58 34 Z M124 44 L122 20 L102 34 Z" fill="#5A2C12" /></>,
  },
  { // cat
    fur: '#8D9BB8', dark: '#66759A', light: '#EDF1FA', shirt: '#FACC15',
    ears: <><path d="M28 60 L34 10 L72 34 Z M132 60 L126 10 L88 34 Z" fill="#8D9BB8" /><path d="M38 42 L41 24 L58 35 Z M122 42 L119 24 L102 35 Z" fill="#FFB8CC" /></>,
    extra: <path d="M70 28 v14 M80 25 v18 M90 28 v14 M26 88 h20 M28 100 l18 -4 M134 88 h-20 M132 100 l-18 -4" stroke="#66759A" strokeWidth="3.5" strokeLinecap="round" />,
  },
  { // frog
    fur: '#6CCB5F', dark: '#46A23B', light: '#D8F5C8', shirt: '#A78BFA',
    ears: <><circle cx="50" cy="34" r="22" fill="#6CCB5F" /><circle cx="110" cy="34" r="22" fill="#6CCB5F" /></>,
  },
];

/** The animal at the counter of the workshop. */
export const Customer = ({ index, happy }: { index: number; happy: boolean }) => {
  const isFrog = index % ANIMALS.length === 4;
  const { fur, dark, light, shirt, ears, extra } = ANIMALS[index % ANIMALS.length];
  const eyeY = isFrog ? 34 : 70;
  const eyes = isFrog ? [50, 110] : [58, 102];
  return (
    <svg className={`customer ${happy ? 'happy' : ''}`} viewBox="0 -30 160 220" aria-hidden="true">
      <path d="M16 190 C16 146 44 128 80 128 C116 128 144 146 144 190 Z" fill={shirt} />
      <path d="M104 131 C130 138 144 156 144 190 H116 C120 166 116 146 104 131 Z" fill="#1E1B4B" opacity="0.12" />
      {ears}
      <path d="M80 24 C120 24 138 52 138 84 C138 118 112 138 80 138 C48 138 22 118 22 84 C22 52 40 24 80 24 Z" fill={fur} />
      <path d="M104 29 C128 38 138 60 138 84 C138 118 112 138 80 138 C108 130 124 110 124 82 C124 60 116 42 104 29 Z" fill={dark} opacity="0.45" />
      <ellipse cx="80" cy="102" rx={isFrog ? 40 : 30} ry="24" fill={light} />
      {eyes.map(x => happy ? (
        <path key={x} d={`M${x - 10} ${eyeY + 3} q10 -13 20 0`} fill="none" stroke="#1E1B4B" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <g key={x}><circle cx={x} cy={eyeY} r="12" fill="#FFF" /><circle cx={x} cy={eyeY + 1} r="8" fill="#1E1B4B" /><circle cx={x + 3} cy={eyeY - 3} r="3" fill="#FFF" /></g>
      ))}
      <g fill="#FF8A80" opacity="0.5"><ellipse cx="40" cy="92" rx="8" ry="5" /><ellipse cx="120" cy="92" rx="8" ry="5" /></g>
      {!isFrog && <path d="M72 88 h16 q0 9 -8 11 q-8 -2 -8 -11 Z" fill="#3A2A3F" />}
      {happy
        ? <path d="M64 104 q16 22 32 0 Z" fill="#8C2F45" stroke="#3A2A3F" strokeWidth="3" strokeLinejoin="round" />
        : <path d="M70 114 q10 -8 20 0" fill="none" stroke="#3A2A3F" strokeWidth="4" strokeLinecap="round" />}
      {(!happy || index % ANIMALS.length === 3) && extra}
    </svg>
  );
};

/** Bells, handle and feet around the clock that is being repaired. */
export const AlarmClock = () => (
  <svg className="alarm-clock" viewBox="0 0 400 440" aria-hidden="true">
    <path d="M150 34 q50 -46 100 0" fill="none" stroke="#7C5CE0" strokeWidth="14" strokeLinecap="round" />
    <g stroke="#5B3FC4" strokeWidth="16" strokeLinecap="round"><path d="M92 382 L62 426 M308 382 L338 426" /></g>
    <path d="M36 118 A66 66 0 0 1 146 36 Z" fill="#FFC93C" /><path d="M364 118 A66 66 0 0 0 254 36 Z" fill="#FFC93C" />
    <path d="M60 78 A60 60 0 0 1 98 46" fill="none" stroke="#FFF1B8" strokeWidth="9" strokeLinecap="round" />
    <circle cx="200" cy="224" r="196" fill="#A78BFA" /><path d="M300 56 A196 196 0 1 1 90 387 A196 196 0 0 0 300 56 Z" fill="#7C5CE0" opacity="0.55" />
  </svg>
);

/** The room: shelves with tools and a bench along the bottom. */
export const WorkshopRoom = () => (
  <svg className="workshop-room" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="1600" height="900" fill="#FFE9C7" />
    <g fill="#FFDDAE">{Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 160} width="80" height="900" />)}</g>
    <g><rect x="60" y="190" width="420" height="22" rx="8" fill="#B9794A" /><rect x="1120" y="190" width="420" height="22" rx="8" fill="#B9794A" /></g>
    <g>
      <rect x="100" y="106" width="74" height="84" rx="12" fill="#4ADE80" /><circle cx="137" cy="146" r="25" fill="#FFF" /><path d="M137 146 V128 M137 146 H149" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
      <path d="M220 190 V98 l42 -34 l42 34 V190 Z" fill="#F87171" /><circle cx="262" cy="126" r="24" fill="#FFF" /><path d="M262 126 V110 M262 126 H252" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
      <rect x="350" y="140" width="34" height="50" rx="6" fill="#38BDF8" /><rect x="394" y="120" width="34" height="70" rx="6" fill="#FACC15" />
      <circle cx="1210" cy="148" r="42" fill="#F472B6" /><circle cx="1210" cy="148" r="28" fill="#FFF" /><path d="M1210 148 V130 M1210 148 L1226 157" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
      <rect x="1300" y="130" width="100" height="60" rx="10" fill="#A78BFA" /><path d="M1326 130 v-14 h48 v14" fill="none" stroke="#7C5CE0" strokeWidth="9" /><path d="M1450 190 V110 M1476 190 V126 M1502 190 V100" stroke="#8A99B5" strokeWidth="13" strokeLinecap="round" />
    </g>
    <path d="M0 770 H1600 V900 H0 Z" fill="#C98B4B" /><path d="M0 770 H1600 V796 H0 Z" fill="#E2A968" />
  </svg>
);
