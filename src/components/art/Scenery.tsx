import type { CSSProperties, ReactNode } from 'react';

/** Land on the horizon, drawn on a 1600 x 900 canvas that is cropped to fit any screen. */
type Horizon = 'hills' | 'pines' | 'sea' | 'peaks' | 'city' | 'dunes' | 'night';

interface Theme {
  sky: [top: string, bottom: string];
  horizon: Horizon;
  far: string;
  middle: string;
  near: string;
}

const THEMES = {
  meadow: { sky: ['#7CCBFF', '#DDF5FF'], horizon: 'hills', far: '#B5E5B0', middle: '#8FD694', near: '#6CC47C' },
  forest: { sky: ['#8ED6E8', '#E3F8EE'], horizon: 'pines', far: '#9AD5B4', middle: '#62B78A', near: '#479E70' },
  sea: { sky: ['#6EC6FF', '#E2F6FF'], horizon: 'sea', far: '#58BEEA', middle: '#3EA9DC', near: '#FCE2A0' },
  mountain: { sky: ['#8DB9F2', '#EAF2FF'], horizon: 'peaks', far: '#B4C3DB', middle: '#93C9A5', near: '#74B58B' },
  city: { sky: ['#7FA8FF', '#E8EBFF'], horizon: 'city', far: '#B3BDF0', middle: '#8E9BE3', near: '#7482CF' },
  castle: { sky: ['#C39BF5', '#FFE4EF'], horizon: 'hills', far: '#E3C4F2', middle: '#A7DBA8', near: '#7FCB8B' },
  desert: { sky: ['#FFB872', '#FFF0CF'], horizon: 'dunes', far: '#F8CB8B', middle: '#F0B26A', near: '#E39A50' },
  evening: { sky: ['#4B3F9E', '#F29BB8'], horizon: 'night', far: '#7A5BB5', middle: '#5B4A9E', near: '#473C86' },
  warm: { sky: ['#FFD166', '#FFF1CC'], horizon: 'hills', far: '#FFDF9A', middle: '#B9DE8E', near: '#8CCB7B' },
  pink: { sky: ['#FFB3CF', '#FFF0F5'], horizon: 'hills', far: '#FFD3E1', middle: '#E7B9F2', near: '#CFA0EA' },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof THEMES;

const cloud = (x: number, y: number, size: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`} className="drift">
    <path d="M-70 20 C-96 20 -96 -12 -68 -12 C-64 -40 -22 -46 -8 -24 C8 -42 46 -32 44 -8 C74 -14 84 20 56 20 Z" fill="#FFF" opacity="0.85" />
  </g>
);

const pineShape = (x: number, y: number, s: number) =>
  `M${x} ${y - 150 * s} l${34 * s} ${56 * s} h${-14 * s} l${30 * s} ${50 * s} h${-18 * s} l${32 * s} ${48 * s} h${-128 * s} l${32 * s} ${-48 * s} h${-18 * s} l${30 * s} ${-50 * s} h${-14 * s} Z`;

const HORIZONS: Record<Horizon, (theme: Theme) => ReactNode> = {
  hills: ({ far, middle }) => (
    <>
      <path d="M0 690 Q220 520 470 650 T900 620 T1300 600 T1600 650 V900 H0 Z" fill={far} />
      <path d="M0 760 Q300 640 640 740 T1220 700 T1600 740 V900 H0 Z" fill={middle} />
    </>
  ),
  pines: ({ far, middle }) => (
    <>
      <path d={[40, 150, 250, 370, 480, 600, 720, 830, 950, 1060, 1180, 1290, 1400, 1510].map((x, i) => pineShape(x, 740, 1.1 + (i % 3) * 0.35)).join(' ')} fill={far} />
      <path d="M0 730 H1600 V900 H0 Z" fill={far} />
      <path d={[0, 130, 300, 1330, 1470, 1590].map((x, i) => pineShape(x, 810, 1.7 + (i % 2) * 0.4)).join(' ')} fill={middle} />
      <path d="M0 800 Q800 730 1600 800 V900 H0 Z" fill={middle} />
    </>
  ),
  sea: ({ far, middle }) => (
    <>
      <path d="M0 600 H1600 V900 H0 Z" fill={far} /><path d="M0 690 Q100 670 200 690 T400 690 T600 690 T800 690 T1000 690 T1200 690 T1400 690 T1600 690 V900 H0 Z" fill={middle} />
      <path d="M120 640 h90 M420 655 h60 M700 635 h110 M1040 650 h70 M1330 640 h100" stroke="#FFF" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      <path d="M1210 600 q70 -70 170 -40 q70 -30 130 40 Z" fill="#8FD694" />
      <path d="M170 602 l14 22 h72 l16 -22 Z" fill="#E2725B" /><path d="M218 596 V520 l44 70 Z M212 596 v-60 l-34 54 Z" fill="#FFF" />
    </>
  ),
  peaks: ({ far, middle }) => (
    <>
      <path d="M-60 780 L190 420 L360 640 L560 360 L820 700 L1060 440 L1230 650 L1420 400 L1680 780 Z" fill={far} />
      <path d="M190 420 l-62 90 l34 -14 l26 26 l30 -30 l36 14 Z M560 360 l-74 104 l40 -16 l34 32 l36 -36 l46 18 Z M1060 440 l-60 66 l34 -8 l26 24 l28 -28 l22 6 Z M1420 400 l-66 78 l36 -12 l32 28 l32 -30 l30 10 Z" fill="#FFF" />
      <path d="M0 760 Q300 660 640 740 T1220 710 T1600 740 V900 H0 Z" fill={middle} />
    </>
  ),
  city: ({ far, middle }) => (
    <>
      <path d="M0 900 V560 h90 v-60 h80 v110 h70 v-190 h100 v150 h80 v-60 h110 v140 h80 v-230 h90 v170 h90 v-60 h90 v110 h90 v-220 h110 v170 h80 v-80 h90 v130 h80 v-190 h90 v120 h160 V900 Z" fill={far} />
      <path d="M0 900 V700 h130 v-70 h110 v90 h150 v-50 h120 v70 h560 v-60 h130 v-60 h110 v100 h120 v-60 h200 V900 Z" fill={middle} />
      <g fill="#FFF6C9">{[30, 180, 210, 430, 1110, 1230, 1260, 1470, 1520].map((x, i) => <rect key={x} x={x} y={690 + (i % 3) * 32} width="18" height="18" rx="3" />)}</g>
    </>
  ),
  dunes: ({ far, middle }) => (
    <>
      <path d="M0 640 h120 l20 -120 h170 l24 120 H1130 l24 -160 h210 l26 160 h210 V900 H0 Z" fill={far} />
      <path d="M0 760 Q260 640 560 740 T1140 710 T1600 740 V900 H0 Z" fill={middle} />
      <g fill="#6DB07A"><path d="M96 790 V640 q18 -26 36 0 V790 Z M132 740 h26 v-50 q14 -18 28 0 v66 q0 14 -14 14 h-40 Z M96 720 H72 v-40 q-13 -18 -26 0 v54 q0 14 14 14 h36 Z" /><path d="M1480 800 V670 q16 -24 32 0 V800 Z M1512 760 h20 v-40 q12 -16 24 0 v54 q0 12 -12 12 h-32 Z" /></g>
    </>
  ),
  night: ({ far, middle }) => (
    <>
      <g fill="#FFF6C9">{[[90, 120], [260, 60], [420, 190], [610, 80], [820, 150], [1010, 60], [1180, 190], [1370, 90], [1520, 210], [180, 280], [1450, 330]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3 + (x % 4)} />)}</g>
      <path d="M0 690 Q220 540 470 650 T900 620 T1300 600 T1600 650 V900 H0 Z" fill={far} />
      <path d="M0 460 Q200 560 400 470 T800 470 T1200 470 T1600 460" fill="none" stroke="#3B3078" strokeWidth="4" />
      {Array.from({ length: 17 }, (_, i) => <circle key={i} cx={i * 100} cy={i % 4 === 0 ? 474 : i % 4 === 2 ? 482 : 520} r="13" fill={['#FACC15', '#F472B6', '#38BDF8', '#4ADE80'][i % 4]} />)}
      <path d="M0 760 Q300 640 640 740 T1220 700 T1600 740 V900 H0 Z" fill={middle} />
    </>
  ),
};

/** Landscape behind a whole screen. */
export const Scenery = ({ theme: name }: { theme: ThemeName }) => {
  const theme: Theme = THEMES[name];
  const isNight = theme.horizon === 'night';
  return (
    <div className="scenery" style={{ '--sky-top': theme.sky[0], '--sky-bottom': theme.sky[1] } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        {!isNight && (
          <>
            <circle cx="1330" cy="170" r="120" fill="#FFF" opacity="0.25" /><circle cx="1330" cy="170" r="74" fill="#FFE066" />
            {cloud(300, 150, 1.3)}{cloud(860, 90, 0.9)}{cloud(1130, 260, 1.1)}
          </>
        )}
        {isNight && <path d="M1330 90 a80 80 0 1 0 60 130 a66 66 0 0 1 -60 -130 Z" fill="#FFF1B8" />}
        {HORIZONS[theme.horizon](theme)}
        <path d="M0 840 Q400 780 820 835 T1600 820 V900 H0 Z" fill={theme.near} />
      </svg>
    </div>
  );
};
