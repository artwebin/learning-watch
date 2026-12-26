import type { ReactNode } from 'react';
import type { Phase } from '../../engine/gameEngine';

/**
 * Pictures of the places on the map, drawn on a 200 x 180 canvas.
 * The light comes from the upper left, so the right side of everything is darker.
 */

/* --- Things that stand in several places. x and y are the point where they touch the ground. --- */

const tree = (x: number, y: number, size = 1, leaf = '#3FA85F', light = '#63C77B') => (
  <g key={`tree${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="3" cy="0" rx="15" ry="4" fill="#0F3D2E" opacity="0.18" />
    <path d="M-3.5 0 L-2.5 -18 H2.5 L3.5 0 Z" fill="#8A5A34" />
    <path d="M0 -50 C10 -52 17 -45 16 -37 C24 -33 22 -19 11 -18 C6 -13 -6 -13 -11 -18 C-22 -19 -24 -33 -16 -37 C-17 -45 -10 -52 0 -50 Z" fill={leaf} />
    <path d="M-3 -46 C-11 -46 -13 -39 -12 -34 C-19 -31 -17 -23 -11 -22 C-6 -26 2 -30 4 -37 C5 -43 2 -46 -3 -46 Z" fill={light} />
  </g>
);

const pine = (x: number, y: number, size = 1, leaf = '#23805A', light = '#37A273') => (
  <g key={`pine${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="3" cy="0" rx="14" ry="4" fill="#0F3D2E" opacity="0.18" />
    <rect x="-3" y="-9" width="6" height="9" fill="#7A4E2D" />
    <path d="M0 -58 L13 -37 H7 L17 -21 H9 L20 -6 Q0 0 -20 -6 L-9 -21 H-17 L-7 -37 H-13 Z" fill={leaf} strokeLinejoin="round" />
    <path d="M0 -58 L-13 -37 H-7 L-17 -21 H-9 L-20 -6 Q-10 -3 -4 -3 L-2 -21 L-3 -37 Z" fill={light} />
  </g>
);

const palm = (x: number, y: number, size = 1) => (
  <g key={`palm${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="6" cy="0" rx="14" ry="4" fill="#7C5A16" opacity="0.2" />
    <path d="M-4 0 Q2 -26 10 -48 L15 -46 Q8 -24 5 0 Z" fill="#B07A44" />
    <path d="M-1 -12 l7 2 M2 -23 l7 2 M6 -34 l7 2" stroke="#8A5A34" strokeWidth="2" />
    <g fill="#2FA66A">
      <path d="M12 -48 C2 -62 -14 -60 -20 -46 C-10 -52 0 -50 12 -46 Z" />
      <path d="M12 -48 C24 -64 38 -60 43 -46 C34 -52 24 -51 12 -46 Z" />
      <path d="M12 -48 C28 -50 37 -40 35 -26 C30 -36 22 -42 12 -46 Z" fill="#23805A" />
    </g>
    <path d="M12 -48 C-2 -50 -12 -40 -10 -26 C-4 -36 4 -42 12 -46 Z" fill="#4CC487" />
    <path d="M12 -48 C8 -62 14 -70 24 -70 C18 -64 16 -56 14 -47 Z" fill="#4CC487" />
    <circle cx="10" cy="-44" r="3.6" fill="#7A4E2D" /><circle cx="16" cy="-43" r="3.6" fill="#5F3B20" />
  </g>
);

const flower = (x: number, y: number, color: string) => (
  <g key={`flower${x}-${y}`}>
    <path d={`M${x} ${y} v7`} stroke="#2F8F55" strokeWidth="1.6" />
    {[[0, -3], [3, 0], [0, 3], [-3, 0]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r="2.3" fill={color} />)}
    <circle cx={x} cy={y} r="1.8" fill="#FFF3B0" />
  </g>
);

const bush = (x: number, y: number, size = 1, color = '#3FA85F') => (
  <g key={`bush${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-15 0 C-19 -9 -10 -15 -6 -11 C-4 -19 7 -19 8 -11 C15 -14 19 -6 15 0 Z" fill={color} />
    <path d="M-12 -4 C-13 -9 -8 -12 -5 -9 C-3 -14 2 -15 4 -13" fill="none" stroke="#FFF" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

/** A round dial without numbers. The hands are given in degrees and must show a real time: children read them. */
const dial = (x: number, y: number, r: number, hour: number, minute: number, rim = '#F59E0B') => (
  <g key={`dial${x}-${y}`}>
    <circle cx={x} cy={y} r={r} fill="#FFFDF5" stroke={rim} strokeWidth={r * 0.24} />
    {[0, 90, 180, 270].map(a => (
      <path key={a} d={`M${x} ${y - r * 0.78} v${r * 0.16}`} stroke="#475569" strokeWidth={r * 0.1} transform={`rotate(${a} ${x} ${y})`} />
    ))}
    <path d={`M${x} ${y} v${-r * 0.44}`} stroke="#FF4757" strokeWidth={r * 0.17} strokeLinecap="round" transform={`rotate(${hour} ${x} ${y})`} />
    <path d={`M${x} ${y} v${-r * 0.66}`} stroke="#22B865" strokeWidth={r * 0.13} strokeLinecap="round" transform={`rotate(${minute} ${x} ${y})`} />
    <circle cx={x} cy={y} r={r * 0.12} fill="#334155" />
  </g>
);

/** Small house seen from the front, with one side of the roof in the shade. */
const house = (x: number, y: number, size: number, wall: string, roof: string, shade: string) => (
  <g key={`house${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="4" cy="0" rx="24" ry="5" fill="#0F3D2E" opacity="0.18" />
    <path d="M-18 0 V-21 L0 -37 L18 -21 V0 Z" fill={wall} />
    <path d="M6 0 V-32 L18 -21 V0 Z" fill="#7C2D12" opacity="0.1" />
    <rect x="9" y="-42" width="6" height="14" rx="1" fill="#B45309" />
    <path d="M-24 -18 L0 -41 L24 -18 L20 -14 L0 -33 L-20 -14 Z" fill={roof} strokeLinejoin="round" />
    <path d="M0 -41 L24 -18 L20 -14 L0 -33 Z" fill={shade} />
    <path d="M-5 0 V-10 Q0 -16 5 -10 V0 Z" fill="#8A4B22" /><circle cx="2.6" cy="-5" r="1" fill="#FDE68A" />
    <rect x="-15" y="-13" width="7" height="7" rx="1.5" fill="#FFE58A" stroke="#FFF" strokeWidth="1.4" />
    <rect x="8" y="-13" width="7" height="7" rx="1.5" fill="#FFE58A" stroke="#FFF" strokeWidth="1.4" />
  </g>
);

const flag = (x: number, y: number, height: number, color: string) => (
  <g key={`flag${x}-${y}`}>
    <path d={`M${x} ${y} v${-height}`} stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
    <path d={`M${x} ${y - height} q6 -4 14 1 q-3 3 -1 8 q-7 -4 -13 0 Z`} fill={color} />
  </g>
);

/* --- The land itself --- */

interface Land { top: string; light: string; side: string; dark: string }
const GRASS: Land = { top: '#7ED08A', light: '#A3E3A4', side: '#D9A566', dark: '#B98145' };
const SAND: Land = { top: '#FCE2A0', light: '#FFF0C4', side: '#E9BE74', dark: '#CF9C53' };
const STONE: Land = { top: '#C9D3E0', light: '#E2E8F0', side: '#94A3B8', dark: '#74839A' };
const DESERT: Land = { top: '#F9C784', light: '#FFDCA8', side: '#D98E4F', dark: '#B96F38' };
const FAIR: Land = { top: '#9FDB9B', light: '#C3EDB9', side: '#D9A566', dark: '#B98145' };

const island = (land: Land, children: ReactNode) => (
  <>
    <ellipse cx="100" cy="138" rx="97" ry="36" fill="#FFF" opacity="0.35" />
    <ellipse cx="100" cy="137" rx="92" ry="33" fill="#FFF" opacity="0.55" />
    <path d="M13 113 C12 134 30 146 52 152 C80 161 124 161 150 152 C172 145 189 133 187 113 Z" fill={land.side} />
    <path d="M118 158 C150 156 189 141 187 113 L150 122 Z" fill={land.dark} opacity="0.55" />
    <path d="M34 134 l3 10 M62 143 l2 9 M92 146 v9 M124 146 l-2 9 M154 139 l-4 10" stroke={land.dark} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    <path d="M12 112 C10 92 46 78 100 78 C154 78 190 92 188 112 C188 120 178 127 170 124 C163 134 150 137 142 132 C132 143 116 143 108 137 C96 146 78 143 72 135 C62 140 48 137 44 129 C32 132 13 125 12 112 Z" fill={land.top} />
    <path d="M24 106 C28 92 62 84 100 84 C116 84 130 85 142 88 C104 88 52 92 24 106 Z" fill={land.light} />
    {children}
  </>
);

const wheelPoint = (angle: number, r: number): [number, number] =>
  [100 + r * Math.sin((angle * Math.PI) / 180), 60 - r * Math.cos((angle * Math.PI) / 180)];

const TOWN = ['#6366F1', '#0EA5E9', '#8B5CF6', '#14B8A6', '#4F46E5'];

const building = (x: number, width: number, height: number, color: string) => (
  <g key={x}>
    <rect x={x} y={118 - height} width={width} height={height} rx="3" fill={color} />
    <rect x={x + width * 0.62} y={118 - height} width={width * 0.38} height={height} rx="3" fill="#1E1B4B" opacity="0.16" />
    {Array.from({ length: Math.floor((height - 8) / 11) }, (_, row) => (
      <g key={row} fill={row % 3 === 1 ? '#FDE68A' : '#E0F2FE'}>
        <rect x={x + 4} y={124 - height + row * 11} width={width / 2 - 6} height="5.5" rx="1" />
        <rect x={x + width / 2 + 2} y={124 - height + row * 11} width={width / 2 - 6} height="5.5" rx="1" />
      </g>
    ))}
  </g>
);

const tower = (x: number, top: number, bottom: number, width: number) => (
  <g key={`tower${x}`}>
    <rect x={x} y={top} width={width} height={bottom - top} fill="#E9D5FF" />
    <rect x={x + width * 0.6} y={top} width={width * 0.4} height={bottom - top} fill="#7C3AED" opacity="0.18" />
    <path d={`M${x - 4} ${top + 2} L${x + width / 2} ${top - 30} L${x + width + 4} ${top + 2} Z`} fill="#8B5CF6" />
    <path d={`M${x + width / 2} ${top - 30} L${x + width + 4} ${top + 2} H${x + width / 2 + 2} Z`} fill="#6D28D9" />
    <path d={`M${x + width / 2 - 4} ${top + 22} v-6 q4 -6 8 0 v6 Z`} fill="#5B21B6" />
  </g>
);

export const ISLANDS: Record<Phase, ReactNode> = {
  // Vas polnih ur
  1: island(GRASS, (
    <>
      {tree(34, 106, 0.85)}
      {house(62, 108, 1, '#FFF3D6', '#EF6A5B', '#CC4A3F')}
      <ellipse cx="106" cy="112" rx="22" ry="5" fill="#0F3D2E" opacity="0.18" />
      <path d="M86 112 V40 H118 V112 Z" fill="#FFE9BE" /><path d="M106 112 V40 H118 V112 Z" fill="#E7B974" opacity="0.6" />
      <path d="M80 42 L102 12 L124 42 Z" fill="#5B8DEF" /><path d="M102 12 L124 42 H106 Z" fill="#3D6BD0" />
      {flag(102, 15, 14, '#FACC15')}
      {dial(102, 59, 13, 90, 0)}
      <path d="M95 112 V92 Q102 84 109 92 V112 Z" fill="#8A4B22" />
      {house(145, 116, 1.05, '#FDE7F0', '#F6A93B', '#D8841C')}
      {tree(172, 108, 0.65)}
      <path d="M102 113 C98 122 88 126 84 136" fill="none" stroke="#FBE3B0" strokeWidth="8" strokeLinecap="round" />
      {[flower(52, 122, '#F472B6'), flower(66, 128, '#FFF'), flower(122, 128, '#FACC15'), flower(34, 116, '#FFF')]}
    </>
  )),
  // Polovični most: the bridge spans a river that cuts the island in half
  2: island(GRASS, (
    <>
      <path d="M84 80 C94 92 78 106 86 120 C90 130 84 138 88 158 Q104 160 122 157 C120 140 130 132 124 120 C116 106 132 94 118 79 Z" fill="#4DB8E8" />
      <path d="M96 88 q6 3 12 0 M92 116 q7 3 14 0 M100 146 q6 3 12 0" fill="none" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      {tree(34, 104, 0.95, '#4DAE5B', '#7CD083')}
      {tree(166, 102, 0.8, '#4DAE5B', '#7CD083')}
      <path d="M44 122 Q104 46 164 122 L150 128 Q104 82 58 128 Z" fill="#C4574A" />
      <path d="M58 128 Q104 82 150 128 L144 130 Q104 92 64 130 Z" fill="#8F352C" />
      <path d="M44 114 Q104 38 164 114" fill="none" stroke="#F2836F" strokeWidth="5" strokeLinecap="round" />
      <path d="M58 118 V100 M74 106 V86 M90 98 V78 M119 98 V78 M134 106 V86 M150 118 V100" stroke="#F2836F" strokeWidth="4" strokeLinecap="round" />
      {dial(104, 56, 14, 195, 180, '#FACC15')}
      <path d="M104 72 V80" stroke="#A16207" strokeWidth="4" />
      {[flower(40, 120, '#FFF'), flower(52, 134, '#F472B6'), flower(158, 130, '#FACC15'), flower(172, 116, '#FFF')]}
    </>
  )),
  // Sadovnjak četrtink: apple trees and a big apple cut into quarters
  3: island(GRASS, (
    <>
      {[[36, 104, 0.95], [78, 98, 1.05], [124, 98, 1.05], [166, 104, 0.95]].map(([x, y, s]) => (
        <g key={x}>
          {tree(x, y, s, '#3C9E4C', '#69C46D')}
          <g fill="#EF4444">
            <circle cx={x - 9 * s} cy={y - 29 * s} r="3.4" /><circle cx={x + 7 * s} cy={y - 36 * s} r="3.4" />
            <circle cx={x + 10 * s} cy={y - 24 * s} r="3.4" /><circle cx={x - 1 * s} cy={y - 21 * s} r="3.4" />
          </g>
        </g>
      ))}
      <ellipse cx="103" cy="133" rx="26" ry="5" fill="#0F3D2E" opacity="0.2" />
      <path d="M100 92 C88 82 70 92 74 112 C77 128 90 137 100 132 C110 137 123 128 126 112 C130 92 112 82 100 92 Z" fill="#EF4444" />
      <path d="M100 98 C91 91 80 98 82 112 C84 123 93 129 100 126 C107 129 116 123 118 112 C120 98 109 91 100 98 Z" fill="#FFF6D8" />
      <path d="M100 96 V127 M82 111 H118" stroke="#EF4444" strokeWidth="3" />
      <path d="M100 111 L100 98 C109 91 120 98 118 111 Z" fill="#9BE08F" />
      <g fill="#7A4E2D"><ellipse cx="95" cy="107" rx="1.6" ry="2.8" /><ellipse cx="105" cy="107" rx="1.6" ry="2.8" /></g>
      <path d="M100 92 Q99 84 104 79" fill="none" stroke="#7A4E2D" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M103 85 Q112 76 119 82 Q113 90 103 85 Z" fill="#4CC45F" />
      <path d="M44 124 l3 -12 h16 l3 12 Z" fill="#C98B4B" /><path d="M45 119 h20" stroke="#A56B32" strokeWidth="2" />
      <g fill="#EF4444"><circle cx="50" cy="110" r="4.4" /><circle cx="60" cy="110" r="4.4" /><circle cx="55" cy="107" r="4.4" fill="#F87171" /></g>
      {[flower(142, 124, '#FFF'), flower(154, 118, '#FACC15')]}
    </>
  )),
  // Klepetavi gozd: two trees with speech bubbles
  10: island({ ...GRASS, top: '#5FBF7D', light: '#86D69A' }, (
    <>
      {pine(28, 106, 0.85)}{pine(172, 106, 0.85)}{pine(52, 98, 1.15)}{pine(148, 98, 1.15)}{pine(100, 94, 1.05, '#1D6E4E', '#2C8F66')}
      <ellipse cx="70" cy="126" rx="20" ry="5" fill="#0F3D2E" opacity="0.2" />
      {pine(66, 126, 1.35, '#2B9268', '#47B886')}{pine(134, 126, 1.35, '#2B9268', '#47B886')}
      {[66, 134].map(x => (
        <g key={x}>
          <circle cx={x - 5} cy="104" r="3.6" fill="#FFF" /><circle cx={x + 5} cy="104" r="3.6" fill="#FFF" />
          {[-5, 5].map(eye => <circle key={eye} cx={x + eye + (x < 100 ? 1.2 : -1.2)} cy="104.5" r="1.9" fill="#1E1B4B" />)}
          <path d={`M${x - 5} 111 q5 6 10 0 Z`} fill="#7F1D1D" />
        </g>
      ))}
      <path d="M62 14 h40 q9 0 9 9 v12 q0 9 -9 9 h-18 l-10 11 l1 -11 h-13 q-9 0 -9 -9 V23 q0 -9 9 -9 Z" fill="#FFF" stroke="#C7D2FE" strokeWidth="2" />
      {dial(70, 29, 9, 90, 0, '#818CF8')}
      <path d="M86 25 h16 M86 33 h10" stroke="#818CF8" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M126 32 h32 q8 0 8 8 v8 q0 8 -8 8 h-13 l-8 9 l-1 -9 h-10 q-8 0 -8 -8 v-8 q0 -8 8 -8 Z" fill="#FFF7D6" stroke="#FCD34D" strokeWidth="2" />
      <g fill="#F59E0B"><circle cx="131" cy="44" r="3" /><circle cx="142" cy="44" r="3" /><circle cx="153" cy="44" r="3" /></g>
      <g><path d="M96 132 h6 v-8 h-6 Z" fill="#FFF3D6" /><path d="M88 125 q11 -14 22 0 Z" fill="#EF4444" /><circle cx="95" cy="121" r="1.8" fill="#FFF" /><circle cx="103" cy="121.5" r="1.8" fill="#FFF" /></g>
    </>
  )),
  // Reka minut
  4: island(GRASS, (
    <>
      <path d="M58 82 C96 88 52 104 84 112 C120 120 74 134 82 156 Q108 160 136 156 C126 138 156 124 132 110 C108 98 126 90 108 79 Z" fill="#3FB1E5" />
      <path d="M74 86 C98 94 76 102 96 110 C122 120 96 134 102 154" fill="none" stroke="#9BDDF7" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      {tree(32, 106, 0.9)}{pine(52, 96, 0.7)}{tree(164, 104, 1)}{bush(146, 98, 0.8)}{bush(48, 124, 0.75, '#4DB568')}
      <ellipse cx="108" cy="128" rx="34" ry="6" fill="#0B4F78" opacity="0.25" />
      <path d="M70 108 C86 118 130 118 146 106 C144 124 132 132 108 132 C86 132 74 124 70 108 Z" fill="#D98A3D" />
      <path d="M70 108 C86 118 130 118 146 106 C145 112 143 116 140 119 C122 125 92 125 76 119 C73 116 71 112 70 108 Z" fill="#F2AE5C" />
      <path d="M78 122 q30 7 60 -1" fill="none" stroke="#A85F20" strokeWidth="2" />
      <path d="M108 113 V52" stroke="#8A5A34" strokeWidth="4" strokeLinecap="round" />
      <path d="M112 54 C136 66 142 88 138 102 L112 106 Z" fill="#FFF" /><path d="M112 82 L140 88 L138 102 L112 106 Z" fill="#FDBA74" />
      {dial(92, 86, 13, 305, 60, '#22B865')}
      <path d="M108 52 q8 -7 15 0 q-7 1 -15 5 Z" fill="#EF4444" />
      <path d="M60 148 q8 -7 15 0 l6 -4 v9 l-6 -4 q-7 6 -15 -1 Z" fill="#FB923C" /><circle cx="65" cy="147" r="1.4" fill="#1E1B4B" />
    </>
  )),
  // Gora natančnosti
  11: island(STONE, (
    <>
      <path d="M22 112 L58 52 L92 112 Z" fill="#8493AB" /><path d="M58 52 L92 112 H64 Z" fill="#67768F" />
      <path d="M58 52 L46 72 L54 69 L59 76 L65 69 L70 73 Z" fill="#FFF" />
      <path d="M54 118 L112 14 L176 118 Z" fill="#9BA9C0" /><path d="M112 14 L176 118 H122 L106 72 Z" fill="#74839A" />
      <path d="M112 14 L89 55 L99 50 L107 62 L117 50 L126 60 L136 53 Z" fill="#FFF" /><path d="M112 14 L136 53 L126 60 L117 50 Z" fill="#DCE6F2" />
      <path d="M118 118 C104 110 142 104 124 96 C110 90 134 84 122 76" fill="none" stroke="#FBE3B0" strokeWidth="5" strokeDasharray="1 8" strokeLinecap="round" />
      {flag(112, 16, 16, '#EF4444')}
      <circle cx="86" cy="94" r="15" fill="#FFF" /><circle cx="86" cy="94" r="15" fill="none" stroke="#EF4444" strokeWidth="5" />
      <circle cx="86" cy="94" r="6.5" fill="#EF4444" /><path d="M88 92 L108 76 M104 74 l5 1 l0 5" fill="none" stroke="#7A4E2D" strokeWidth="2.6" strokeLinecap="round" />
      {pine(30, 122, 0.7)}{pine(48, 128, 0.8)}{pine(160, 124, 0.85)}{pine(176, 114, 0.6)}
      <path d="M128 128 l8 -8 l9 1 l5 7 q-10 5 -22 0 Z" fill="#94A3B8" /><path d="M136 120 l9 1 l-5 4 Z" fill="#CBD5E1" />
    </>
  )),
  // Otok 24 ur: sun on one half, moon on the other
  5: island(SAND, (
    <>
      <circle cx="100" cy="62" r="42" fill="#FFF" opacity="0.9" />
      <path d="M100 24 A38 38 0 0 0 100 100 Z" fill="#7DD3FC" /><path d="M100 24 A38 38 0 0 1 100 100 Z" fill="#312E81" />
      <circle cx="81" cy="55" r="9" fill="#FDE047" />
      <path d="M81 41 v-4 M81 69 v4 M67 55 h-3 M71 45 l-3 -3 M71 65 l-3 3" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
      <path d="M121 45 a11 11 0 1 0 8 18 a9 9 0 0 1 -8 -18 Z" fill="#FEF3C7" />
      <g fill="#FFF"><circle cx="110" cy="38" r="1.7" /><circle cx="128" cy="42" r="1.4" /><circle cx="108" cy="78" r="1.6" /><circle cx="124" cy="78" r="1.4" /></g>
      <path d="M68 82 C78 74 90 76 100 82 V100 A38 38 0 0 1 68 82 Z" fill="#FFF" opacity="0.65" />
      {palm(34, 116, 1.1)}{palm(156, 112, 0.95)}
      <path d="M72 118 a14 14 0 0 1 28 0 Z" fill="#F87171" /><path d="M79 118 a7 14 0 0 1 14 0 Z" fill="#FFF" /><path d="M86 104 L92 130" stroke="#A16207" strokeWidth="2.5" />
      <path d="M124 128 l3 -9 h13 l3 9 Z" fill="#38BDF8" /><path d="M126 119 q8 -12 15 0" fill="none" stroke="#0369A1" strokeWidth="2" />
      <g transform="translate(58 130)"><path d="M0 -7 l2 5 h5 l-4 3 l1.5 5 l-4.5 -3 l-4.5 3 l1.5 -5 l-4 -3 h5 Z" fill="#FB923C" /></g>
    </>
  )),
  // Digitalno mesto
  6: island({ top: '#B7C7E8', light: '#D5DFF5', side: '#7E8FBF', dark: '#6373A6' }, (
    <>
      {building(28, 24, 48, TOWN[0])}{building(148, 26, 56, TOWN[3])}{building(50, 26, 74, TOWN[1])}{building(126, 24, 82, TOWN[2])}
      <path d="M100 8 V24" stroke="#64748B" strokeWidth="3" /><circle cx="100" cy="8" r="3.5" fill="#EF4444" />
      <rect x="74" y="22" width="52" height="98" rx="5" fill="#4338CA" /><rect x="106" y="22" width="20" height="98" rx="5" fill="#1E1B4B" opacity="0.2" />
      <rect x="66" y="34" width="68" height="31" rx="7" fill="#0F172A" stroke="#A5B4FC" strokeWidth="3" />
      <text x="100" y="57" textAnchor="middle" fontFamily="'Baloo 2', sans-serif" fontSize="21" fontWeight="800" fill="#4ADE80">12:45</text>
      <g fill="#FDE68A"><rect x="82" y="74" width="8" height="8" rx="1.5" /><rect x="96" y="74" width="8" height="8" rx="1.5" fill="#A5B4FC" /><rect x="110" y="74" width="8" height="8" rx="1.5" /><rect x="82" y="89" width="8" height="8" rx="1.5" fill="#A5B4FC" /><rect x="96" y="89" width="8" height="8" rx="1.5" /><rect x="110" y="89" width="8" height="8" rx="1.5" /></g>
      <path d="M92 120 v-14 h16 v14 Z" fill="#C7D2FE" />
      <path d="M22 122 Q100 140 178 122 L172 130 Q100 148 30 131 Z" fill="#475569" /><path d="M44 130 Q100 141 158 129" fill="none" stroke="#FDE68A" strokeWidth="2" strokeDasharray="8 7" />
      <path d="M52 127 q1 -8 7 -8 l3 -6 h13 l5 7 q6 0 6 7 l-1 5 h-31 Z" fill="#FACC15" /><path d="M64 119 l2 -4 h4 v4 Z M72 115 h2.5 l3 5 h-5.5 Z" fill="#BAE6FD" /><circle cx="60" cy="132" r="4" fill="#1F2937" /><circle cx="79" cy="133" r="4" fill="#1F2937" />
    </>
  )),
  // Grad zgodb
  7: island(GRASS, (
    <>
      <path d="M150 34 a42 42 0 0 0 -100 0" fill="none" stroke="#F9A8D4" strokeWidth="5" opacity="0.8" /><path d="M144 36 a36 36 0 0 0 -88 0" fill="none" stroke="#FDE68A" strokeWidth="5" opacity="0.8" /><path d="M138 38 a30 30 0 0 0 -76 0" fill="none" stroke="#A5F3FC" strokeWidth="5" opacity="0.8" />
      {tree(24, 108, 0.75)}{tree(178, 108, 0.7)}
      {tower(86, 42, 106, 28)}
      {dial(100, 72, 9, 55, 300, '#FACC15')}
      <path d="M48 118 V76 h8 v7 h8 v-7 h8 v7 h8 v-7 h8 v7 h24 v-7 h8 v7 h8 v-7 h8 v7 h8 v-7 h8 v42 Z" fill="#F3E8FF" />
      <path d="M118 83 h2 v-7 h8 v7 h8 v-7 h8 v7 h8 v35 h-34 Z" fill="#7C3AED" opacity="0.12" />
      {tower(36, 70, 120, 22)}{tower(142, 70, 120, 22)}
      {flag(100, 14, 12, '#F472B6')}{flag(47, 42, 11, '#38BDF8')}{flag(153, 42, 11, '#38BDF8')}
      <path d="M86 119 V104 Q100 88 114 104 V119 Z" fill="#7A4E2D" /><path d="M93 98 V119 M100 95 V119 M107 98 V119" stroke="#5F3B20" strokeWidth="2" />
      <path d="M86 119 h28 l8 18 q-22 5 -44 0 Z" fill="#C98B4B" /><path d="M84 125 h32 M81 131 h38" stroke="#A56B32" strokeWidth="2" />
      <g transform="translate(56 128)"><path d="M0 2 C-6 -4 -14 -4 -19 -2 V10 C-13 8 -6 8 0 13 C6 8 13 8 19 10 V-2 C14 -4 6 -4 0 2 Z" fill="#FFF" stroke="#6D28D9" strokeWidth="2.5" strokeLinejoin="round" /><path d="M0 2 V12 M-14 2 q5 0 9 3 M14 2 q-5 0 -9 3" fill="none" stroke="#A78BFA" strokeWidth="2" /></g>
      {[flower(134, 128, '#F472B6'), flower(146, 126, '#FACC15')]}
    </>
  )),
  // Železnica časa
  12: island(DESERT, (
    <>
      <path d="M28 104 V72 q0 -8 9 -8 h28 q8 0 8 8 V104 Z" fill="#D9804A" /><path d="M56 64 h9 q8 0 8 8 V104 H60 Z" fill="#B96234" /><path d="M28 80 h45 M28 90 h45" stroke="#B96234" strokeWidth="2.5" opacity="0.7" />
      <path d="M36 104 V92 a14 14 0 0 1 28 0 V104 Z" fill="#4A2A18" />
      <g fill="#3E9B5C"><path d="M162 104 V70 q5 -7 10 0 V104 Z" /><path d="M172 92 h7 v-12 q4 -5 7 0 v16 q0 4 -4 4 h-10 Z M162 86 h-6 v-10 q-3 -4 -6 0 v14 q0 4 4 4 h8 Z" /></g><path d="M165 74 v26" stroke="#6CC98D" strokeWidth="2" />
      <path d="M22 124 Q100 138 180 122" fill="none" stroke="#7A4E2D" strokeWidth="11" strokeDasharray="4 7" /><path d="M20 121 Q100 134 182 119 M22 127 Q100 141 180 125" fill="none" stroke="#64748B" strokeWidth="3" />
      <g>
        <rect x="42" y="88" width="34" height="28" rx="4" fill="#38BDF8" /><rect x="40" y="84" width="38" height="7" rx="3" fill="#0284C7" />
        <rect x="47" y="96" width="9" height="9" rx="2" fill="#FFF7D6" /><rect x="61" y="96" width="9" height="9" rx="2" fill="#FFF7D6" />
        <path d="M76 114 h10" stroke="#475569" strokeWidth="4" />
        <rect x="86" y="72" width="26" height="46" rx="4" fill="#DC2626" /><rect x="82" y="66" width="34" height="9" rx="4" fill="#991B1B" /><rect x="91" y="80" width="16" height="14" rx="3" fill="#FFF7D6" />
        <rect x="110" y="88" width="40" height="30" rx="7" fill="#EF4444" /><rect x="110" y="107" width="42" height="11" rx="3" fill="#B91C1C" />
        <path d="M130 88 V72 h-4 l-2 -9 h20 l-2 9 h-4 V88 Z" fill="#1F2937" />
        <circle cx="150" cy="100" r="12" fill="#FACC15" />{dial(150, 100, 9, 75, 180, '#D97706')}
        <path d="M150 114 l14 8 h-18 Z" fill="#475569" />
      </g>
      <g fill="#FFF" stroke="#CBD5E1" strokeWidth="1"><circle cx="138" cy="50" r="8" /><circle cx="126" cy="38" r="10" /><circle cx="110" cy="28" r="12" /></g>
      {[52, 68, 94, 120, 138].map(x => <g key={x}><circle cx={x} cy={121 + (x > 60 && x < 130 ? 2 : 0)} r="7.5" fill="#1F2937" /><circle cx={x} cy={121 + (x > 60 && x < 130 ? 2 : 0)} r="3" fill="#FACC15" /></g>)}
    </>
  )),
  // Letališče odhodov
  13: island(GRASS, (
    <>
      <path d="M58 138 L98 84 h24 L142 134 Q100 146 58 138 Z" fill="#64748B" /><path d="M100 134 L108 88" stroke="#FFF" strokeWidth="4" strokeDasharray="8 7" />
      <path d="M26 108 V90 q24 -14 50 0 V108 Z" fill="#E0F2FE" /><path d="M24 91 q26 -18 54 0 l-2 5 q-25 -13 -50 0 Z" fill="#0EA5E9" /><path d="M32 98 h8 v6 h-8 Z M46 96 h8 v8 h-8 Z M60 98 h8 v6 h-8 Z" fill="#38BDF8" />
      <path d="M150 116 L153 66 h12 L168 116 Z" fill="#FFF" /><path d="M160 66 h5 L168 116 h-7 Z" fill="#CBD5E1" />
      <path d="M144 66 L148 46 h22 L174 66 Z" fill="#38BDF8" /><path d="M156 46 L155 66 M164 46 L165 66" stroke="#FFF" strokeWidth="2" /><rect x="142" y="63" width="34" height="7" rx="3" fill="#EF4444" /><path d="M150 46 h18 l-3 -7 h-12 Z" fill="#EF4444" /><path d="M159 39 v-10" stroke="#64748B" strokeWidth="2.5" />
      {dial(159, 84, 7, 110, 240, '#EF4444')}
      <path d="M24 74 Q50 70 66 58" fill="none" stroke="#FFF" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 9" opacity="0.9" />
      <g transform="translate(98 44) rotate(-20)">
        <path d="M-4 4 L-22 30 h11 L16 5 Z" fill="#94A3B8" />
        <path d="M-42 -20 l11 0 l12 17 h-15 Z" fill="#F43F5E" />
        <path d="M-38 -4 C-28 -11 26 -13 40 -4 C46 0 44 7 36 8 C10 12 -26 10 -38 -4 Z" fill="#FFF" /><path d="M-36 -2 C-22 6 30 8 42 1 C43 5 41 8 36 8 C10 12 -24 10 -36 -2 Z" fill="#CBD5E1" />
        <path d="M30 -8 q8 1 11 5 h-10 Z" fill="#38BDF8" /><g fill="#38BDF8"><circle cx="-16" cy="-3" r="2.4" /><circle cx="-6" cy="-3.5" r="2.4" /><circle cx="4" cy="-3.5" r="2.4" /><circle cx="14" cy="-3" r="2.4" /></g>
        <path d="M0 3 L-16 26 h12 L20 5 Z" fill="#F43F5E" />
      </g>
      <rect x="34" y="118" width="20" height="15" rx="3" fill="#F59E0B" /><path d="M40 118 v-5 h8 v5 M40 118 v15 M48 118 v15" fill="none" stroke="#B45309" strokeWidth="2" />
      {bush(162, 126, 0.7)}
    </>
  )),
  // Sejem vseh ur
  8: island(FAIR, (
    <>
      <path d="M100 60 L78 112 M100 60 L122 112" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
      <circle cx="100" cy="60" r="42" fill="#FFF" opacity="0.35" /><circle cx="100" cy="60" r="42" fill="none" stroke="#EC4899" strokeWidth="5" />
      {Array.from({ length: 12 }, (_, i) => { const [x, y] = wheelPoint(i * 30, 42); return <path key={i} d={`M100 60 L${x} ${y}`} stroke="#F9A8D4" strokeWidth="2" />; })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = wheelPoint(i * 30, 42);
        const color = ['#FACC15', '#38BDF8', '#A78BFA', '#4ADE80'][i % 4];
        return <g key={i}><path d={`M${x - 6} ${y} h12 v4 q-6 6 -12 0 Z`} fill={color} /><path d={`M${x - 7} ${y} q7 -9 14 0 Z`} fill={color} stroke="#FFF" strokeWidth="1.2" /></g>;
      })}
      {dial(100, 60, 19, 305, 60)}
      <path d="M22 118 V94 h42 V118 Z" fill="#FFF7ED" /><path d="M43 66 L14 96 q7 6 14.5 0 q7 6 14.5 0 q7 6 14.5 0 q7 6 14.5 0 Z" fill="#EF4444" /><path d="M43 66 L28.5 96 q7 6 14.5 0 Z M43 66 L57.5 96 q7 6 14.5 0 Z" fill="#FFF" /><path d="M36 118 l7 -20 l7 20 Z" fill="#7F1D1D" />{flag(43, 68, 12, '#FACC15')}
      <rect x="136" y="100" width="40" height="22" rx="2" fill="#FEF3C7" /><path d="M132 90 h48 l4 11 q-6.5 6 -13 0 q-6.5 6 -13 0 q-6.5 6 -13 0 q-6.5 6 -13 0 Z" fill="#38BDF8" /><path d="M144 90 h12 l2 11 q-6.5 6 -13 0 Z M168 90 h12 l4 11 q-6.5 6 -13 0 Z" fill="#FFF" /><g fill="#F472B6"><circle cx="146" cy="110" r="4" /><circle cx="156" cy="110" r="4" fill="#4ADE80" /><circle cx="166" cy="110" r="4" fill="#FACC15" /></g>
      <path d="M84 132 q5 -14 2 -25 M88 132 q-1 -14 6 -26" fill="none" stroke="#64748B" strokeWidth="1.4" /><ellipse cx="85" cy="101" rx="6.5" ry="8" fill="#EF4444" /><ellipse cx="95" cy="99" rx="6.5" ry="8" fill="#38BDF8" />
      {[flower(118, 130, '#FACC15'), flower(68, 128, '#FFF')]}
    </>
  )),
  // Dirkališče
  9: island(GRASS, (
    <>
      <path d="M100 86 C156 86 176 98 172 112 C166 130 130 136 100 136 C68 136 34 130 28 112 C24 98 46 86 100 86 Z" fill="#475569" />
      <path d="M100 100 C132 100 146 104 144 112 C140 120 122 122 100 122 C78 122 60 120 56 112 C54 104 70 100 100 100 Z" fill="#7ED08A" />
      <path d="M100 93 C146 93 162 101 158 112 C152 126 124 129 100 129 C76 129 48 126 42 112 C38 101 56 93 100 93 Z" fill="none" stroke="#FFF" strokeWidth="2" strokeDasharray="7 6" />
      <path d="M38 96 V36 M162 96 V36" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
      <rect x="32" y="28" width="136" height="26" rx="5" fill="#1F2937" />
      <g fill="#FFF">{Array.from({ length: 24 }, (_, i) => <rect key={i} x={36 + (i % 12) * 10.7 + (i < 12 ? 0 : 5.3)} y={i < 12 ? 33 : 41.5} width="5.3" height="8.5" />)}</g>
      <circle cx="100" cy="38" r="27" fill="#1F2937" /><path d="M94 8 h12 v6 h-12 Z M120 14 l6 5 l-4 4 l-6 -5 Z" fill="#94A3B8" />{dial(100, 38, 21, 30, 0, '#FACC15')}
      <g transform="translate(116 116)"><ellipse cx="0" cy="14" rx="36" ry="5" fill="#0F172A" opacity="0.3" /><path d="M-34 10 C-34 -2 -22 -4 -14 -4 L-6 -14 H8 L16 -3 C28 -3 36 2 36 10 Z" fill="#EF4444" /><path d="M-34 10 h70 v3 h-70 Z" fill="#991B1B" /><path d="M-36 -13 h14 v4 h-14 Z M-31 -10 h4 v10 h-4 Z" fill="#991B1B" /><path d="M-5 -12 h11 l7 9 h-22 Z" fill="#BAE6FD" /><circle cx="24" cy="4" r="5" fill="#FFF" /><text x="24" y="7" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1F2937" fontFamily="'Baloo 2', sans-serif">1</text><g fill="#1F2937"><circle cx="-19" cy="12" r="8" /><circle cx="21" cy="12" r="8" /></g><g fill="#CBD5E1"><circle cx="-19" cy="12" r="3.5" /><circle cx="21" cy="12" r="3.5" /></g></g>
      {tree(18, 112, 0.6)}{tree(184, 112, 0.6)}
    </>
  )),
  // Rimski tempelj
  14: island(DESERT, (
    <>
      <ellipse cx="104" cy="122" rx="66" ry="8" fill="#7C2D12" opacity="0.2" />
      <path d="M38 122 h124 v-8 h-124 Z" fill="#E7DCC8" /><path d="M46 114 h108 v-7 h-108 Z" fill="#FFF8EA" /><path d="M130 107 h24 v7 h8 v8 h-32 Z" fill="#B99B6B" opacity="0.35" />
      <rect x="54" y="62" width="92" height="45" fill="#A9825A" /><path d="M90 107 V82 q10 -11 20 0 V107 Z" fill="#5F3B20" />
      {[54, 74, 116, 136].map(x => (
        <g key={x}>
          <rect x={x} y="64" width="11" height="40" fill="#FFF8EA" /><rect x={x + 7} y="64" width="4" height="40" fill="#D9C6A5" /><path d={`M${x + 3} 66 v36`} stroke="#E3D5BC" strokeWidth="1.5" />
          <rect x={x - 2} y="59" width="15" height="6" rx="1.5" fill="#FFF8EA" /><rect x={x - 2} y="102" width="15" height="6" rx="1.5" fill="#F3E7D0" />
        </g>
      ))}
      <rect x="46" y="50" width="108" height="10" rx="2" fill="#FFF8EA" />
      <text x="100" y="58.5" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" fontWeight="700" letterSpacing="4" fill="#A16207">I II III IV V</text>
      <path d="M40 50 L100 12 L160 50 Z" fill="#F6E6C8" /><path d="M100 12 L160 50 H118 Z" fill="#D9BE90" /><path d="M36 51 L100 9 L164 51" fill="none" stroke="#E0663F" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {dial(100, 35, 11, 120, 0, '#D97706')}
      <g><path d="M24 122 v-16 h12 v16 Z" fill="#FFF8EA" /><path d="M31 122 v-16 h5 v16 Z" fill="#D9C6A5" /><path d="M21 122 h18 v5 h-18 Z M22 102 h16 v5 h-16 Z" fill="#F3E7D0" /></g>
      <g><path d="M166 124 V100 q5 -8 10 0 V124 Z" fill="#3B8C5A" /><path d="M171 95 q5 2 5 7 V124 h-4 Z" fill="#23805A" /></g>
      <path d="M84 122 h32 l10 20 q-26 5 -52 0 Z" fill="#FBE3B0" /><path d="M80 130 h40 M76 137 h48" stroke="#DDBB7C" strokeWidth="2" />
      <g transform="translate(146 132)"><path d="M-7 -12 h14 q5 9 -3 14 h-8 q-8 -5 -3 -14 Z" fill="#C2562F" /><path d="M-4 -16 h8 v4 h-8 Z" fill="#E0663F" /><path d="M-8 -7 h16" stroke="#FCD9A0" strokeWidth="2.4" /></g>
    </>
  )),
  // Svetilnik besed
  15: island(SAND, (
    <>
      <path d="M100 27 L6 6 V48 Z M100 27 L194 6 V48 Z" fill="#FFF3A6" opacity="0.9" />
      <path d="M58 122 q4 -16 20 -14 q8 -10 22 -6 q16 -6 24 6 q16 -2 20 14 q-44 12 -86 0 Z" fill="#94A3B8" /><path d="M112 102 q8 0 12 6 q16 -2 20 14 q-16 5 -34 6 Z" fill="#74839A" />
      <path d="M80 114 L87 42 H113 L120 114 Q100 121 80 114 Z" fill="#FFF" />
      <path d="M85.5 58 h29 l1.7 17 h-32.4 Z M82.2 92 h35.6 l1.6 16 h-38.8 Z" fill="#EF4444" /><path d="M104 42 h9 L120 114 q-6 3 -12 3 Z" fill="#1E1B4B" opacity="0.13" />
      <rect x="82" y="36" width="36" height="7" rx="3" fill="#334155" /><rect x="89" y="19" width="22" height="18" fill="#FFF3A6" stroke="#334155" strokeWidth="2.5" /><circle cx="100" cy="28" r="5.5" fill="#FACC15" />
      <path d="M85 20 Q100 -2 115 20 Z" fill="#EF4444" /><path d="M102 9 Q111 11 115 20 H104 Z" fill="#B91C1C" /><circle cx="100" cy="7" r="3" fill="#FACC15" />
      <path d="M94 117 v-10 q6 -7 12 0 v10 Z" fill="#7A4E2D" />
      <path d="M22 58 h38 q8 0 8 8 v12 q0 8 -8 8 h-5 l9 11 l-20 -11 h-22 q-8 0 -8 -8 v-12 q0 -8 8 -8 Z" fill="#FFF" stroke="#BAE6FD" strokeWidth="2" />
      {dial(28, 72, 8.5, 102.5, 150, '#38BDF8')}
      <path d="M42 68 h18 M42 76 h12" stroke="#38BDF8" strokeWidth="3.4" strokeLinecap="round" />
      {palm(162, 118, 0.95)}
      {house(44, 126, 0.75, '#FFF', '#38BDF8', '#0284C7')}
      <g transform="translate(140 134)"><path d="M-16 -4 h32 q-3 10 -10 10 h-12 q-7 0 -10 -10 Z" fill="#D98A3D" /><path d="M-16 -4 h32 l-1 4 h-30 Z" fill="#F2AE5C" /><path d="M-4 -8 l16 14" stroke="#8A5A34" strokeWidth="2.6" strokeLinecap="round" /></g>
      <g fill="none" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round"><path d="M130 62 q5 -5 8 0 q4 -5 8 0 M150 50 q4 -4 6 0 q3 -4 6 0" /></g>
    </>
  )),
  // Zvezdarna
  16: island({ top: '#6D7BC9', light: '#8F9BE0', side: '#4D4A8F', dark: '#383570' }, (
    <>
      <circle cx="100" cy="58" r="56" fill="#312E81" /><circle cx="100" cy="58" r="56" fill="none" stroke="#818CF8" strokeWidth="3" opacity="0.7" />
      <path d="M128 18 a16 16 0 1 0 13 25 a13.5 13.5 0 0 1 -13 -25 Z" fill="#FEF3C7" />
      <g fill="#FFF"><circle cx="70" cy="22" r="2" /><circle cx="94" cy="13" r="1.6" /><circle cx="56" cy="46" r="1.6" /><circle cx="110" cy="32" r="1.5" /><circle cx="146" cy="66" r="1.8" /></g>
      <path d="M62 34 L74 40 L84 30 L96 36" fill="none" stroke="#A5B4FC" strokeWidth="1.4" /><g fill="#FDE047"><circle cx="62" cy="34" r="2.4" /><circle cx="74" cy="40" r="2.4" /><circle cx="84" cy="30" r="2.4" /><circle cx="96" cy="36" r="2.4" /></g>
      <ellipse cx="102" cy="123" rx="46" ry="7" fill="#1E1B4B" opacity="0.3" />
      <path d="M62 122 V88 H138 V122 Q100 130 62 122 Z" fill="#F1F5F9" /><path d="M114 88 H138 V122 q-10 3 -24 4 Z" fill="#A5B4CC" opacity="0.7" />
      <path d="M58 90 a42 40 0 0 1 84 0 Z" fill="#CBD5E1" /><path d="M112 52 a42 40 0 0 1 30 38 h-24 q2 -22 -6 -38 Z" fill="#94A3B8" /><path d="M70 82 a32 30 0 0 1 12 -20" fill="none" stroke="#FFF" strokeWidth="4" strokeLinecap="round" />
      <path d="M84 90 L74 58 q8 -7 17 -8 L104 90 Z" fill="#312E81" />
      <g transform="translate(88 76) rotate(-24)"><rect x="-8" y="-44" width="16" height="46" rx="3" fill="#6C63FF" /><rect x="2" y="-44" width="6" height="46" rx="3" fill="#4338CA" /><rect x="-10" y="-50" width="20" height="9" rx="3" fill="#FACC15" /><rect x="-9" y="-16" width="18" height="5" fill="#FACC15" /></g>
      <rect x="56" y="87" width="88" height="7" rx="3.5" fill="#6C63FF" />
      {dial(100, 107, 10, 300, 0, '#FACC15')}
      <path d="M118 124 v-15 q6 -7 12 0 v14 Z" fill="#4338CA" /><rect x="70" y="102" width="10" height="10" rx="2" fill="#FDE68A" />
      {pine(34, 118, 0.85, '#2B5C7E', '#3F7C9E')}{pine(166, 116, 0.95, '#2B5C7E', '#3F7C9E')}{pine(48, 128, 0.6, '#2B5C7E', '#3F7C9E')}
    </>
  )),
  // Zrcalna jama: the mirror shows the clock from the other side
  17: island(STONE, (
    <>
      <path d="M18 116 C14 80 34 58 48 48 C56 26 82 16 104 20 C134 16 152 36 160 54 C182 68 188 96 182 116 Q100 142 18 116 Z" fill="#8493AB" />
      <path d="M118 20 C142 22 154 40 160 54 C182 68 188 96 182 116 Q160 125 138 128 C156 92 144 48 118 20 Z" fill="#67768F" /><path d="M36 82 C38 66 50 56 58 52 C62 38 76 30 90 28" fill="none" stroke="#C3CEDF" strokeWidth="6" strokeLinecap="round" />
      <path d="M44 122 C36 84 62 48 100 48 C138 48 164 84 156 122 Q100 138 44 122 Z" fill="#3B2F7A" /><path d="M58 124 C54 92 72 64 100 64 C128 64 146 92 142 124 Q100 134 58 124 Z" fill="#55459E" />
      <g strokeLinejoin="round"><path d="M46 122 L38 98 L48 86 L56 98 L58 125 Z" fill="#67E8F9" /><path d="M48 86 L56 98 L58 125 L50 123 Z" fill="#22B8D6" /><path d="M58 126 L58 110 L66 102 L72 111 L70 128 Z" fill="#F0ABFC" /><path d="M66 102 L72 111 L70 128 L65 127 Z" fill="#C967E0" /><path d="M154 122 L164 94 L153 82 L144 95 L142 125 Z" fill="#C4B5FD" /><path d="M153 82 L164 94 L154 122 L150 123 Z" fill="#8B6FE8" /><path d="M142 126 L143 112 L135 105 L129 113 L130 128 Z" fill="#86EFAC" /><path d="M135 105 L143 112 L142 126 L136 127 Z" fill="#3DBE72" /></g>
      <ellipse cx="101" cy="128" rx="24" ry="5" fill="#1E1B4B" opacity="0.35" />
      <path d="M88 126 h24 l5 5 h-34 Z" fill="#B45309" /><ellipse cx="100" cy="93" rx="27" ry="34" fill="#F59E0B" /><path d="M108 60.5 a27 34 0 0 1 0 65 a30 40 0 0 0 0 -65 Z" fill="#B45309" /><ellipse cx="100" cy="93" rx="21" ry="28" fill="#D8F3FF" />
      <path d="M86 82 L98 68 M85 92 L104 70" stroke="#FFF" strokeWidth="3.4" strokeLinecap="round" />
      <g transform="translate(200 0) scale(-1 1)">{dial(100, 95, 14, 90, 0, '#6C63FF')}</g>
      <circle cx="100" cy="58" r="5" fill="#EF4444" stroke="#FDE68A" strokeWidth="2" />
      <g fill="#FFF"><path d="M74 76 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 Z M130 84 l1.5 -5 l1.5 5 l5 1.5 l-5 1.5 l-1.5 5 l-1.5 -5 l-5 -1.5 Z" /></g>
      {pine(20, 122, 0.55)}{pine(180, 122, 0.6)}
    </>
  )),
  // Dolina zmedenih ur
  18: island({ ...GRASS, top: '#74C98B', light: '#9ADFA2' }, (
    <>
      {tree(28, 104, 0.9)}{pine(174, 104, 0.95)}
      <ellipse cx="102" cy="117" rx="34" ry="6" fill="#0F3D2E" opacity="0.2" />
      <g transform="rotate(-5 100 116)">
        <path d="M74 116 V60 L100 34 L126 60 V116 Z" fill="#B87443" /><path d="M112 116 V46 L126 60 V116 Z" fill="#8A5330" /><path d="M74 72 h52 M74 100 h52" stroke="#8A5330" strokeWidth="2" opacity="0.6" />
        <path d="M62 62 L100 22 L138 62 L131 68 L100 36 L69 68 Z" fill="#3FA85F" /><path d="M100 22 L138 62 L131 68 L100 36 Z" fill="#23805A" />
        <path d="M92 52 q8 -9 16 0 v8 h-16 Z" fill="#4A2A18" /><path d="M96 58 q1 -8 8 -6 q3 0 4 3 l5 1 l-5 2 q-3 5 -12 0 Z" fill="#38BDF8" /><circle cx="105" cy="54.5" r="1.2" fill="#1E1B4B" />
      </g>
      {dial(100, 86, 15, 315, 180, '#FACC15')}
      <path d="M92 118 v16 M108 118 v11" stroke="#64748B" strokeWidth="2" /><path d="M88 132 h8 l2 9 h-12 Z M104 128 h8 l2 9 h-12 Z" fill="#A16207" />
      <g transform="rotate(12 52 126)"><path d="M49 126 V92 h6 V126 Z" fill="#8A5A34" /></g>{dial(58, 86, 12, 65, 120, '#F472B6')}
      <g transform="rotate(-10 150 128)"><path d="M147 128 V98 h6 V128 Z" fill="#8A5A34" /></g>{dial(145, 92, 11, 220, 240, '#38BDF8')}
      <g transform="translate(38 134)"><path d="M-12 8 L6 -6" stroke="#64748B" strokeWidth="5" strokeLinecap="round" /><path d="M4 -10 q2 -6 9 -5 l-4 5 l3 4 l6 -2 q-1 7 -8 6 q-7 -1 -6 -8 Z" fill="#94A3B8" /></g>
      <g fill="#7C3AED" fontFamily="'Baloo 2', sans-serif" fontWeight="800" fontSize="22" textAnchor="middle"><text x="50" y="66" transform="rotate(-14 50 66)">?</text><text x="154" y="72" transform="rotate(14 154 72)">?</text></g>
      {[flower(70, 130, '#F472B6'), flower(128, 132, '#FACC15'), flower(166, 122, '#FFF'), flower(24, 116, '#FACC15')]}
    </>
  )),
  // Gusarski zaliv
  19: island(SAND, (
    <>
      <path d="M58 84 C92 92 74 112 104 120 C128 126 132 140 128 156 Q160 154 176 140 Q190 128 187 112 C186 92 150 78 100 78 Q74 78 58 84 Z" fill="#3FB1E5" /><path d="M96 94 q8 4 16 0 M150 128 q8 4 16 0 M120 112 q6 3 12 0" fill="none" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      {palm(32, 112, 1.1)}
      <ellipse cx="126" cy="116" rx="46" ry="6" fill="#0B4F78" opacity="0.25" />
      <path d="M126 88 V14 M98 90 V34 M154 88 V34" stroke="#7A4E2D" strokeWidth="4" strokeLinecap="round" />
      <path d="M106 28 Q126 36 146 28 L149 62 Q126 72 103 62 Z" fill="#FFF7E6" /><path d="M134 32 Q141 31 146 28 L149 62 Q142 66 134 67 Z" fill="#E7D3AE" />
      <path d="M86 44 Q96 48 104 44 V74 Q94 80 84 74 Z" fill="#FF8FA3" /><path d="M148 44 Q158 48 166 44 L168 74 Q158 80 148 74 Z" fill="#FF8FA3" />
      {dial(126, 48, 11.5, 52.5, 270, '#1F2937')}
      <path d="M126 14 q9 -6 18 0 v11 q-9 -5 -18 0 Z" fill="#1F2937" /><circle cx="135" cy="17" r="2.8" fill="#FFF" /><path d="M132 22.5 h6" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M74 80 L88 88 H164 L182 74 C182 98 172 118 156 118 H102 C86 118 76 102 74 80 Z" fill="#A65F2E" /><path d="M74 80 L88 88 H164 L182 74 L181 86 L165 97 H86 L75 90 Z" fill="#D98A3D" /><path d="M150 118 C168 116 178 98 181 86 L165 97 C164 108 158 114 150 118 Z" fill="#7C4320" />
      <g fill="#3B2413" stroke="#FACC15" strokeWidth="2"><circle cx="102" cy="106" r="4.5" /><circle cx="122" cy="106" r="4.5" /><circle cx="142" cy="106" r="4.5" /></g>
      <path d="M72 119 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 v6 h-100 Z" fill="#9BDDF7" />
      <g transform="translate(54 132)"><ellipse cx="2" cy="7" rx="23" ry="4" fill="#7C5A16" opacity="0.25" /><path d="M-18 -8 h36 v15 h-36 Z" fill="#A65F2E" /><path d="M-18 -10 q0 -12 18 -12 q18 0 18 12 Z" fill="#C97B3C" /><path d="M-14 -9 q3 -6 8 -3 q5 -6 9 0 q6 -3 9 3 Z" fill="#FDE047" /><path d="M-18 -8 h36 v4 h-36 Z M-3 -9 h6 v9 h-6 Z" fill="#FACC15" /><g fill="#FACC15"><circle cx="24" cy="6" r="3" /><circle cx="-23" cy="5" r="3" /></g></g>
      <path d="M22 122 l8 8 M30 122 l-8 8" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
    </>
  )),
  // Palača časa
  20: island(GRASS, (
    <>
      <g opacity="0.55"><path d="M100 70 L40 2 H66 Z M100 70 L88 -4 H112 Z M100 70 L134 2 H160 Z M100 70 L6 34 L14 14 Z M100 70 L194 34 L186 14 Z" fill="#FFF3A6" /></g>
      {bush(28, 118, 0.9)}{bush(172, 118, 0.9)}
      <ellipse cx="102" cy="122" rx="68" ry="7" fill="#0F3D2E" opacity="0.2" />
      {[36, 146].map(x => (
        <g key={x}>
          <rect x={x} y="62" width="20" height="58" fill="#FFF7E0" /><rect x={x + 13} y="62" width="7" height="58" fill="#F0CF8A" />
          <path d={`M${x - 4} 63 C${x - 6} 48 ${x + 6} 46 ${x + 10} 32 C${x + 14} 46 ${x + 26} 48 ${x + 24} 63 Z`} fill="#8B5CF6" /><path d={`M${x + 10} 32 C${x + 14} 46 ${x + 26} 48 ${x + 24} 63 H${x + 13} Q${x + 17} 48 ${x + 10} 32 Z`} fill="#6D28D9" />
          <circle cx={x + 10} cy="31" r="3" fill="#FACC15" /><path d={`M${x + 6} 88 v-9 q4 -6 8 0 v9 Z`} fill="#38BDF8" /><rect x={x - 2} y="62" width="24" height="5" rx="2.5" fill="#FACC15" />
        </g>
      ))}
      <path d="M56 120 V82 H144 V120 Z" fill="#FFF7E0" /><path d="M120 82 H144 V120 H120 Z" fill="#F0CF8A" opacity="0.6" />
      <path d="M70 82 V56 H130 V82 Z" fill="#FFF1C9" /><path d="M116 56 h14 V82 h-14 Z" fill="#F0CF8A" />
      <path d="M64 58 C60 34 88 32 100 8 C112 32 140 34 136 58 Z" fill="#A78BFA" /><path d="M100 8 C112 32 140 34 136 58 H116 C122 40 108 26 100 8 Z" fill="#7C3AED" /><path d="M76 50 q2 -10 12 -16" fill="none" stroke="#FFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d="M93 7 l1 -9 l4 4 l2 -6 l2 6 l4 -4 l1 9 Z" fill="#FACC15" stroke="#D97706" strokeWidth="1" />
      <rect x="62" y="55" width="76" height="6" rx="3" fill="#FACC15" /><rect x="52" y="80" width="96" height="6" rx="3" fill="#FACC15" />
      {dial(100, 72, 19, 305, 60, '#F59E0B')}
      <g fill="#38BDF8"><path d="M64 110 v-12 q5 -7 10 0 v12 Z M126 110 v-12 q5 -7 10 0 v12 Z" /></g>
      <path d="M88 120 V104 Q100 92 112 104 V120 Z" fill="#7A4E2D" /><path d="M100 98 V120" stroke="#5F3B20" strokeWidth="2" /><circle cx="97" cy="111" r="1.5" fill="#FACC15" /><circle cx="103" cy="111" r="1.5" fill="#FACC15" />
      <path d="M88 120 h24 l12 22 q-24 5 -48 0 Z" fill="#EF4444" /><path d="M91 120 h18 l9 23 q-18 3 -36 0 Z" fill="#F87171" />
      <g><path d="M44 134 q12 -9 24 0 q-12 8 -24 0 Z" fill="#7DD3FC" stroke="#FFF" strokeWidth="2.5" /><path d="M56 133 v-11 q-7 -4 -9 4 M56 122 q7 -4 9 4" fill="none" stroke="#BAE6FD" strokeWidth="2.6" strokeLinecap="round" /></g>
      {[flower(136, 130, '#F472B6'), flower(148, 126, '#FACC15'), flower(158, 130, '#FFF'), flower(34, 126, '#F472B6')]}
    </>
  )),
};
