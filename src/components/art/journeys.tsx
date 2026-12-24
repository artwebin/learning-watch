import type { ReactNode } from 'react';
import type { Baked, Pastry } from '../../engine/arcade';

/** Engine and two wagons; the first wagon has an open window for the passenger. */
export const Train = () => (
  <svg viewBox="0 0 640 150" aria-hidden="true">
    <g className="train-smoke" fill="#FFF"><circle cx="560" cy="14" r="12" /><circle cx="536" cy="4" r="9" /></g>
    <path d="M188 104 h24 M404 104 h24" stroke="#475569" strokeWidth="9" />
    <rect x="8" y="34" width="184" height="80" rx="16" fill="#FFC93C" /><path d="M8 92 h184 v6 a16 16 0 0 1 -16 16 H24 a16 16 0 0 1 -16 -16 Z" fill="#EFA913" />
    <rect x="0" y="24" width="200" height="16" rx="8" fill="#F472B6" />
    <g fill="#E6F6FF"><rect x="28" y="50" width="40" height="34" rx="8" /><rect x="80" y="50" width="40" height="34" rx="8" /><rect x="132" y="50" width="40" height="34" rx="8" /></g>
    <rect x="216" y="34" width="184" height="80" rx="16" fill="#38BDF8" /><path d="M216 92 h184 v6 a16 16 0 0 1 -16 16 H232 a16 16 0 0 1 -16 -16 Z" fill="#0E94D2" />
    <rect x="208" y="24" width="200" height="16" rx="8" fill="#A78BFA" /><rect x="262" y="46" width="92" height="50" rx="12" fill="#E6F6FF" />
    <path d="M424 20 h84 v94 h-84 Z" fill="#E0455E" /><rect x="414" y="8" width="104" height="16" rx="8" fill="#7C2D3E" /><rect x="442" y="36" width="46" height="36" rx="8" fill="#E6F6FF" />
    <path d="M508 56 h84 a26 26 0 0 1 26 26 v32 H508 Z" fill="#FF6B81" /><path d="M546 56 V30 h-8 V20 h42 v10 h-8 v26 Z" fill="#7C2D3E" /><circle cx="612" cy="78" r="9" fill="#FFF1B8" /><path d="M604 114 h30 l-14 -22 Z" fill="#475569" />
    <g fill="#334155" stroke="#94A3B8" strokeWidth="6">{[44, 156, 252, 364, 456, 530, 588].map(x => <circle key={x} cx={x} cy="122" r={x === 456 ? 22 : 17} />)}</g>
  </svg>
);

/** A small sign for each station on the timetable. */
const SIGNS: Record<string, ReactNode> = {
  Morje: <><path d="M0 24 q6 -6 12 0 t12 0 t12 0 t12 0 V48 H0 Z" fill="#38BDF8" /><path d="M23 4 v18 h-15 Z M27 8 v14 h12 Z" fill="#FF6B81" /></>,
  Gozd: <path d="M14 6 l12 18 h-7 l9 14 H1 l8 -14 H3 Z M34 12 l10 16 h-6 l8 12 H24 l8 -12 h-6 Z M11 38 h6 v7 h-6 Z M32 40 h5 v5 h-5 Z" fill="#479E70" />,
  Grad: <><path d="M4 44 V14 h6 v5 h5 v-5 h6 v10 h6 V14 h6 v5 h5 v-5 h6 V44 Z" fill="#A78BFA" /><path d="M18 44 V34 a6 6 0 0 1 12 0 v10 Z" fill="#5B3FC4" /></>,
  Mesto: <><path d="M3 44 V18 h13 V6 h15 v18 h14 v20 Z" fill="#7482CF" /><g fill="#FFF1B8"><path d="M20 12 h6 v6 h-6 Z M20 24 h6 v6 h-6 Z M7 24 h5 v6 h-5 Z M35 30 h5 v6 h-5 Z" /></g></>,
  Gora: <><path d="M2 44 L20 8 L30 26 L35 18 L47 44 Z" fill="#8DA2C0" /><path d="M20 8 l-7 14 l5 -2 l3 4 l5 -4 Z" fill="#FFF" /></>,
  Jezero: <><path d="M2 20 Q14 8 24 16 T46 18 V30 H2 Z" fill="#7ED08A" /><ellipse cx="24" cy="34" rx="22" ry="10" fill="#38BDF8" /><path d="M12 33 h10 M26 37 h12" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" /></>,
  Vas: <><path d="M4 24 L18 10 L32 24 V44 H4 Z" fill="#FFC93C" /><path d="M1 25 L18 8 L35 25" fill="none" stroke="#E0455E" strokeWidth="5" strokeLinejoin="round" /><path d="M30 44 V32 l8 -7 l8 7 V44 Z" fill="#F59E0B" /><rect x="14" y="31" width="9" height="13" fill="#94582F" /></>,
  Otok: <><ellipse cx="24" cy="38" rx="20" ry="7" fill="#FCD980" /><path d="M25 37 q-4 -12 0 -22" fill="none" stroke="#94582F" strokeWidth="4" /><path d="M25 16 q-14 -8 -18 4 q10 -4 18 -4 q10 -12 18 2 q-10 -4 -18 -2 q2 -10 -8 -10 q4 6 8 10 Z" fill="#479E70" /></>,
};

export const StationSign = ({ name }: { name: string }) => (
  <svg className="station-sign" viewBox="0 0 48 48" aria-hidden="true">{SIGNS[name]}</svg>
);

/* --- The bakery --- */

const DOUGH: Record<Baked, { main: string; dark: string; light: string }> = {
  pale: { main: '#FBEBCB', dark: '#E8D0A2', light: '#FFF9EC' },
  golden: { main: '#EBA54A', dark: '#C67A25', light: '#FFD48A' },
  burnt: { main: '#54403A', dark: '#33251F', light: '#7A625A' },
};

const picture = (pastry: Pastry, baked: Baked): ReactNode => {
  const { main, dark, light } = DOUGH[baked];
  const isBurnt = baked === 'burnt';
  const jam = isBurnt ? '#2B1D18' : '#E0455E';
  switch (pastry) {
    case 'cookies': return [36, 100, 164].map(x => (
      <g key={x}><ellipse cx={x} cy="66" rx="29" ry="24" fill={dark} /><ellipse cx={x} cy="61" rx="29" ry="23" fill={main} /><g fill={isBurnt ? '#1C1310' : '#6B3B1B'}><circle cx={x - 11} cy="55" r="5" /><circle cx={x + 9} cy="52" r="5" /><circle cx={x + 2} cy="68" r="5" /><circle cx={x - 13} cy="69" r="3.5" /><circle cx={x + 16} cy="65" r="3.5" /></g></g>
    ));
    case 'bread': return <><path d="M22 86 C4 74 12 34 48 30 H152 C188 34 196 74 178 86 Z" fill={dark} /><path d="M26 78 C10 66 18 30 50 27 H150 C182 30 190 66 174 78 Z" fill={main} /><path d="M58 38 l14 26 M94 36 l14 28 M130 38 l14 26" stroke={light} strokeWidth="9" strokeLinecap="round" /></>;
    case 'cake': return <><path d="M34 40 h132 v46 h-132 Z" fill={dark} /><path d="M34 40 h132 v18 h-132 Z" fill={main} /><path d="M28 40 a72 20 0 0 1 144 0 q-6 14 -16 4 q-10 16 -22 2 q-12 16 -24 1 q-12 14 -24 -1 q-12 14 -24 -2 q-12 12 -34 -4 Z" fill={isBurnt ? main : baked === 'pale' ? '#FFF' : '#F9A8D4'} /><circle cx="100" cy="17" r="9" fill={jam} /></>;
    case 'pizza': return <><ellipse cx="100" cy="62" rx="86" ry="30" fill={dark} /><ellipse cx="100" cy="57" rx="86" ry="29" fill={main} /><ellipse cx="100" cy="56" rx="70" ry="21" fill={isBurnt ? '#3C2A24' : '#FFD75E'} /><g fill={jam}><ellipse cx="68" cy="52" rx="12" ry="6" /><ellipse cx="112" cy="46" rx="12" ry="6" /><ellipse cx="138" cy="61" rx="12" ry="6" /><ellipse cx="94" cy="67" rx="12" ry="6" /></g></>;
    case 'muffins': return [38, 100, 162].map(x => (
      <g key={x}><path d={`M${x - 23} 56 h46 l-7 32 h-32 Z`} fill={isBurnt ? '#2B1D18' : '#A78BFA'} /><path d={`M${x - 8} 58 l2 28 M${x + 8} 58 l-2 28`} stroke="#FFF" strokeWidth="2.5" opacity="0.5" /><path d={`M${x - 29} 58 C${x - 34} 20 ${x + 34} 20 ${x + 29} 58 q-7 8 -14 0 q-7 8 -15 0 q-7 8 -15 0 q-7 8 -14 0 Z`} fill={main} /><path d={`M${x - 14} 40 q6 -9 16 -9`} fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" /></g>
    ));
  }
};

/** The oven, with what the child's answer made of the dough. */
export const Oven = ({ pastry, baked }: { pastry: Pastry; baked: Baked }) => (
  <svg className={`oven ${baked}`} viewBox="0 0 320 260" aria-hidden="true">
    <rect x="16" y="8" width="288" height="236" rx="26" fill="#FF8FA3" /><path d="M270 8 h8 a26 26 0 0 1 26 26 v184 a26 26 0 0 1 -26 26 h-8 Z" fill="#E0647C" opacity="0.6" />
    <path d="M44 240 v14 M276 240 v14" stroke="#7C2D3E" strokeWidth="16" strokeLinecap="round" />
    <g fill="#FFF"><circle cx="58" cy="36" r="12" /><circle cx="96" cy="36" r="12" /><circle cx="262" cy="36" r="12" /></g><path d="M58 36 v-8 M96 36 l7 -5 M262 36 l-6 -6" stroke="#7C2D3E" strokeWidth="4" strokeLinecap="round" />
    <rect x="124" y="25" width="104" height="22" rx="11" fill="#7C2D3E" /><circle cx="142" cy="36" r="5" fill={baked === 'golden' ? '#4ADE80' : '#FACC15'} />
    <rect x="40" y="62" width="240" height="160" rx="18" fill="#7C2D3E" /><rect x="52" y="74" width="216" height="136" rx="12" fill={baked === 'golden' ? '#FFE2A0' : '#FFB95E'} />
    <path d="M52 176 h216 M52 184 h216" stroke="#8A6A4A" strokeWidth="4" />
    <g transform="translate(60 88)">{picture(pastry, baked)}</g>
    <path d="M70 84 L104 84 L78 200 L60 200 V94 Z" fill="#FFF" opacity="0.2" />
    <rect x="96" y="54" width="128" height="13" rx="6.5" fill="#FFF" />
    {baked === 'burnt' && <g className="oven-smoke" fill="#64748B" opacity="0.75"><circle cx="120" cy="86" r="20" /><circle cx="160" cy="70" r="26" /><circle cx="204" cy="84" r="20" /></g>}
  </svg>
);

/** Tiles, a shelf with jars and a counter. */
export const BakeryRoom = () => (
  <svg className="workshop-room" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="1600" height="900" fill="#D9F3EC" />
    <g stroke="#C3E8DE" strokeWidth="5">{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 100 + 50} 0 V770`} />)}{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 ${i * 100 + 40} H1600`} />)}</g>
    <g><rect x="60" y="200" width="400" height="22" rx="8" fill="#C98B4B" /><rect x="1140" y="200" width="400" height="22" rx="8" fill="#C98B4B" /></g>
    <g>
      <rect x="96" y="128" width="62" height="72" rx="12" fill="#FFF" /><rect x="96" y="150" width="62" height="50" rx="10" fill="#FCD980" /><rect x="92" y="118" width="70" height="15" rx="7" fill="#F472B6" />
      <rect x="190" y="128" width="62" height="72" rx="12" fill="#FFF" /><rect x="190" y="160" width="62" height="40" rx="10" fill="#94582F" /><rect x="186" y="118" width="70" height="15" rx="7" fill="#38BDF8" />
      <path d="M300 200 q-20 -66 50 -66 t50 66 Z" fill="#EBA54A" /><path d="M326 152 l10 22 M352 148 l8 24" stroke="#FFD48A" strokeWidth="8" strokeLinecap="round" />
      <path d="M1180 140 h110 l-14 60 h-82 Z" fill="#A78BFA" /><path d="M1336 200 l10 -84 M1366 200 V110 M1396 200 l-10 -84" stroke="#C98B4B" strokeWidth="12" strokeLinecap="round" /><rect x="1326" y="156" width="80" height="44" rx="8" fill="#FF8FA3" /><rect x="1440" y="110" width="66" height="90" rx="10" fill="#FFF" /><path d="M1458 156 h30" stroke="#F59E0B" strokeWidth="9" strokeLinecap="round" />
    </g>
    <path d="M0 770 H1600 V900 H0 Z" fill="#F7C9A0" /><path d="M0 770 H1600 V796 H0 Z" fill="#FFF3E4" />
  </svg>
);
