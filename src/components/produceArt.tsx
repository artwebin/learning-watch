import type { ReactNode } from 'react';
import type { ProduceId } from '../engine/home';

/** Each fruit on its own, drawn on 100 x 100. */
export const PRODUCE_ART: Record<ProduceId, ReactNode> = {
  radish: <><path d="M50 36 q-26 -8 -22 -32 q20 4 22 26 q0 -20 10 -28 q14 12 -4 34 Z" fill="#5DB56F" stroke="#479E70" strokeWidth="3" strokeLinejoin="round" /><path d="M50 32 q32 0 30 28 q-4 22 -24 26 l-6 12 l-6 -12 q-20 -4 -24 -26 q-2 -28 30 -28 Z" fill="#E8457A" /><path d="M36 82 q14 8 28 0 q-6 4 -8 4 l-6 12 l-6 -12 Z" fill="#FFF" /><path d="M32 52 q4 -9 12 -11" fill="none" stroke="#FFB3CC" strokeWidth="5" strokeLinecap="round" /></>,
  lettuce: <><path d="M50 92 C22 96 4 76 12 58 C2 42 18 24 32 28 C38 10 62 10 68 28 C82 24 98 42 88 58 C96 76 78 96 50 92 Z" fill="#6CC56F" /><path d="M50 88 C32 90 20 76 26 62 C20 48 32 38 42 42 C46 32 56 32 60 42 C70 38 80 48 74 62 C80 76 68 90 50 88 Z" fill="#A5E08F" /><path d="M50 84 V54 M50 74 L36 60 M50 74 L64 60" fill="none" stroke="#E4F8D2" strokeWidth="5" strokeLinecap="round" /></>,
  strawberry: <><path d="M50 94 C26 82 12 58 18 40 C24 24 40 28 50 32 C60 28 76 24 82 40 C88 58 74 82 50 94 Z" fill="#F2384F" /><path d="M50 40 L30 44 L36 30 L22 24 L42 22 L50 8 L58 22 L78 24 L64 30 L70 44 Z" fill="#479E70" stroke="#479E70" strokeWidth="3" strokeLinejoin="round" /><g fill="#FFE38A">{[[32, 54], [50, 56], [68, 54], [40, 70], [60, 70], [50, 82]].map(([x, y]) => <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="2.6" ry="3.8" />)}</g></>,
  carrot: <><path d="M50 32 q-24 -6 -24 -28 q18 4 24 22 q-2 -18 2 -26 q10 10 2 26 q8 -16 24 -18 q-2 22 -28 24 Z" fill="#5DB56F" stroke="#479E70" strokeWidth="3" strokeLinejoin="round" /><path d="M50 28 q24 -2 22 16 Q66 78 50 98 Q34 78 28 44 q-2 -18 22 -16 Z" fill="#FF8A2B" /><path d="M31 48 h14 M56 60 h11 M38 72 h10" stroke="#DB6A12" strokeWidth="4" strokeLinecap="round" /></>,
  tomato: <><path d="M50 26 C80 14 94 38 90 58 C86 82 68 92 50 92 C32 92 14 82 10 58 C6 38 20 14 50 26 Z" fill="#EF4136" /><path d="M50 36 L34 42 L38 30 L24 22 L44 22 L50 8 L56 22 L76 22 L62 30 L66 42 Z" fill="#479E70" stroke="#479E70" strokeWidth="3" strokeLinejoin="round" /><path d="M22 54 q0 -10 6 -14" fill="none" stroke="#FFA79E" strokeWidth="6" strokeLinecap="round" /></>,
  blueberry: <><path d="M50 34 q6 -26 36 -26 q-4 26 -36 26 Z" fill="#5DB56F" stroke="#479E70" strokeWidth="3" />{[[31, 48], [69, 48], [50, 73]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="21" fill="#4C63D2" /><path d={`M${x - 8} ${y - 7} l5 3 l3 -6 l3 6 l5 -3 l-2 8 h-12 Z`} fill="#2B3A94" /><path d={`M${x - 14} ${y + 4} q2 8 8 10`} fill="none" stroke="#A9B8FF" strokeWidth="4" strokeLinecap="round" /></g>)}</>,
  corn: <><path d="M50 4 C70 14 74 50 66 90 H34 C26 50 30 14 50 4 Z" fill="#FFD23F" /><path d="M42 12 Q38 50 42 88 M50 6 V88 M58 12 Q62 50 58 88 M33 28 H67 M31 42 H69 M31 56 H69 M32 70 H68" fill="none" stroke="#EDA91A" strokeWidth="3" /><path d="M50 98 C20 92 14 66 20 40 C34 52 44 72 50 98 C56 72 66 52 80 40 C86 66 80 92 50 98 Z" fill="#6CC56F" stroke="#479E70" strokeWidth="3" strokeLinejoin="round" /></>,
  watermelon: <><path d="M4 34 A46 46 0 0 0 96 34 Z" fill="#2F9E5B" /><path d="M11 34 A39 39 0 0 0 89 34 Z" fill="#E9F8DC" /><path d="M17 34 A33 33 0 0 0 83 34 Z" fill="#FF5A6E" /><g fill="#3B2320">{[[34, 42], [50, 44], [66, 42], [42, 54], [58, 54]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.6" ry="4.2" />)}</g></>,
  pumpkin: <><path d="M46 30 q-2 -16 8 -24 l9 5 q-8 6 -7 19 Z" fill="#479E70" /><ellipse cx="26" cy="60" rx="21" ry="30" fill="#F07F1E" /><ellipse cx="74" cy="60" rx="21" ry="30" fill="#F07F1E" /><ellipse cx="38" cy="60" rx="19" ry="33" fill="#FF9A3C" /><ellipse cx="62" cy="60" rx="19" ry="33" fill="#FF9A3C" /><ellipse cx="50" cy="60" rx="14" ry="34" fill="#FFB05E" /></>,
  bean: <><path d="M16 22 C10 62 38 94 84 86 C92 84 92 74 84 72 C54 72 38 52 36 22 C34 10 18 10 16 22 Z" fill="#7ED08A" stroke="#479E70" strokeWidth="4" /><g stroke="#FFF" strokeWidth="2.5"><circle cx="28" cy="38" r="9" fill="#FF6B81" /><circle cx="39" cy="60" r="9" fill="#FFD75E" /><circle cx="59" cy="75" r="9" fill="#59BFEF" /></g><path d="M72 14 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z" fill="#FFD75E" /></>,
};

const put = (id: ProduceId, x: number, y: number, size: number) => (
  <g key={`${x} ${y}`} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`}>{PRODUCE_ART[id]}</g>
);

const LEAF = { fill: '#5DB56F', stroke: '#479E70', strokeWidth: 4, strokeLinejoin: 'round' } as const;

/** A round bush, for fruit that hangs on it. */
const bush = <path d="M50 114 C14 116 0 94 12 78 C6 58 24 44 36 50 C42 34 62 34 66 50 C80 44 96 60 88 78 C100 96 84 116 50 114 Z" {...LEAF} />;
/** A tall plant tied to a stick. */
const climber = <><path d="M50 114 V4" stroke="#B87A42" strokeWidth="5" strokeLinecap="round" /><path d="M50 108 q-32 2 -36 -22 q26 -2 36 22 q8 -24 36 -22 q-4 24 -36 22 M50 74 q-30 2 -34 -20 q26 -2 34 20 q8 -22 34 -20 q-4 22 -34 20 M50 40 q-24 0 -26 -18 q20 0 26 18 q6 -18 26 -18 q-2 18 -26 18" {...LEAF} /></>;
/** Leaves creeping over the ground. */
const vine = <path d="M6 110 q-6 -30 20 -28 q6 -22 26 -14 q22 -10 26 14 q24 0 16 28 Z" {...LEAF} />;
/** Leaves of what grows under the ground. */
const tops = <path d="M50 92 q-36 -4 -38 -44 q28 6 38 38 q-10 -36 2 -54 q14 20 0 54 q10 -32 38 -38 q-2 40 -40 44 Z" {...LEAF} />;

/** Ripe in its bed, drawn on 100 x 120 with the ground at 112, like the flowers. */
export const CROP_ART: Record<ProduceId, ReactNode> = {
  radish: <>{tops}<path d="M28 112 q-2 -26 22 -26 t22 26 Z" fill="#E8457A" /><path d="M36 102 q2 -7 8 -9" fill="none" stroke="#FFB3CC" strokeWidth="4" strokeLinecap="round" /></>,
  lettuce: put('lettuce', 50, 70, 92),
  strawberry: <>{bush}{put('strawberry', 28, 74, 36)}{put('strawberry', 70, 70, 36)}{put('strawberry', 50, 96, 36)}</>,
  carrot: <>{tops}<path d="M33 112 q-6 -24 17 -24 t17 24 Z" fill="#FF8A2B" /><path d="M37 101 h11 M54 107 h9" stroke="#DB6A12" strokeWidth="4" strokeLinecap="round" /></>,
  tomato: <>{climber}{put('tomato', 28, 50, 34)}{put('tomato', 71, 68, 36)}{put('tomato', 32, 92, 36)}</>,
  blueberry: <>{bush}{put('blueberry', 29, 72, 38)}{put('blueberry', 70, 66, 38)}{put('blueberry', 54, 95, 38)}</>,
  corn: <><path d="M50 114 V22" stroke="#479E70" strokeWidth="8" strokeLinecap="round" /><path d="M50 24 L38 2 M50 24 V0 M50 24 L62 2" stroke="#E0B24A" strokeWidth="5" strokeLinecap="round" /><path d="M50 112 Q14 98 6 58 Q38 72 50 112 Q62 72 94 58 Q86 98 50 112 M50 58 Q22 52 14 26 Q42 32 50 58 Q58 32 86 26 Q78 52 50 58" {...LEAF} />{put('corn', 34, 72, 44)}{put('corn', 67, 66, 44)}</>,
  watermelon: <>{vine}<ellipse cx="50" cy="90" rx="38" ry="26" fill="#3FAE66" /><path d="M24 72 q-12 18 0 36 M40 65 q-8 25 0 50 M60 65 q8 25 0 50 M76 72 q12 18 0 36" fill="none" stroke="#1F7A46" strokeWidth="6" /></>,
  pumpkin: <>{vine}{put('pumpkin', 50, 82, 72)}</>,
  bean: <><path d="M50 114 C10 96 92 80 50 58 C16 40 84 28 54 2" fill="none" stroke="#479E70" strokeWidth="8" strokeLinecap="round" /><path d="M34 96 q-24 2 -28 -16 q22 -4 28 16 M66 76 q24 2 28 -16 q-22 -4 -28 16 M38 46 q-24 0 -26 -18 q20 -2 26 18" {...LEAF} />{put('bean', 74, 98, 36)}{put('bean', 26, 66, 36)}{put('bean', 74, 32, 38)}</>,
};
