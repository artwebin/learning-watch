import type { ReactNode } from 'react';
import type { DishId } from '../engine/kitchen';

const bowl = (fill: string, stripe: string) => (
  <><path d="M8 50 H92 Q90 90 60 92 H40 Q10 90 8 50 Z" fill={fill} /><path d="M12 64 Q50 78 88 64" fill="none" stroke={stripe} strokeWidth="5" /></>
);
const soup = (liquid: string) => <><ellipse cx="50" cy="50" rx="42" ry="13" fill="#FFF" /><ellipse cx="50" cy="51" rx="36" ry="9.5" fill={liquid} /></>;
const plate = <><ellipse cx="50" cy="80" rx="46" ry="13" fill="#D7E0F2" /><ellipse cx="50" cy="77" rx="46" ry="13" fill="#FFF" /><ellipse cx="50" cy="77" rx="33" ry="8" fill="#EEF2FB" /></>;

/** Ready dishes, drawn on 100 x 100. */
export const DISH_ART: Record<DishId, ReactNode> = {
  smoothie: <><path d="M58 40 L70 4 L84 8" fill="none" stroke="#59BFEF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 22 H78 L70 94 H30 Z" fill="#E6F3FF" /><path d="M25 34 Q38 28 50 34 T75 34 L69 89 H31 Z" fill="#D66BB0" /><path d="M34 46 l3 32" stroke="#F3B4DC" strokeWidth="5" strokeLinecap="round" /><circle cx="24" cy="24" r="12" fill="#F2384F" /><path d="M14 16 h20 l-10 9 Z" fill="#479E70" /></>,
  salad: <><circle cx="28" cy="40" r="17" fill="#6CC56F" /><circle cx="50" cy="32" r="19" fill="#A5E08F" /><circle cx="73" cy="40" r="17" fill="#6CC56F" /><circle cx="40" cy="42" r="10" fill="#EF4136" /><circle cx="64" cy="40" r="10" fill="#EF4136" /><circle cx="52" cy="26" r="8" fill="#FFF" stroke="#E8457A" strokeWidth="4" />{bowl('#C98B4B', '#94582F')}</>,
  'corn-cob': <>{plate}<g transform="rotate(-14 50 62)"><rect x="14" y="46" width="72" height="28" rx="14" fill="#FFD23F" /><path d="M20 55 H80 M20 65 H80 M30 47 V73 M40 46 V74 M50 46 V74 M60 46 V74 M70 47 V73" stroke="#EDA91A" strokeWidth="3" /><path d="M4 60 H16 M84 60 H96" stroke="#B87A42" strokeWidth="6" strokeLinecap="round" /><path d="M42 40 h16 v10 q-4 6 -7 0 q-4 4 -9 0 Z" fill="#FFF3B0" /></g></>,
  'veggie-soup': <>{bowl('#59BFEF', '#BDE8FF')}{soup('#F2703A')}<g><circle cx="34" cy="50" r="5" fill="#FFB05E" /><circle cx="52" cy="54" r="5" fill="#FFB05E" /><circle cx="66" cy="49" r="5" fill="#FFB05E" /><path d="M42 47 l6 -3 M60 56 l6 -2" stroke="#5DB56F" strokeWidth="4" strokeLinecap="round" /></g></>,
  'pumpkin-soup': <>{bowl('#7C4DDB', '#C9B6FF')}{soup('#FFA63D')}<path d="M34 52 q8 -8 16 0 t16 -1" fill="none" stroke="#FFF3DC" strokeWidth="4" strokeLinecap="round" /><path d="M50 46 q6 -8 14 -4 q-4 8 -14 4 Z" fill="#5DB56F" /></>,
  'ice-cream': <><path d="M30 52 H70 L50 98 Z" fill="#E9A85B" /><path d="M36 64 L58 80 M64 64 L42 80" stroke="#C67A25" strokeWidth="3" /><circle cx="50" cy="32" r="25" fill="#FF5A6E" /><path d="M24 40 q0 16 10 14 q6 8 14 1 q8 7 14 -1 q12 2 14 -14 Z" fill="#7ED08A" /><g fill="#3B2320"><ellipse cx="40" cy="26" rx="2.6" ry="4" /><ellipse cx="56" cy="20" rx="2.6" ry="4" /><ellipse cx="60" cy="33" rx="2.6" ry="4" /></g></>,
  pie: <>{plate}<path d="M12 56 H88 L80 80 H20 Z" fill="#D9964F" /><ellipse cx="50" cy="55" rx="40" ry="17" fill="#EBB066" /><ellipse cx="50" cy="54" rx="32" ry="12" fill="#4C63D2" /><path d="M24 48 L62 66 M40 43 L78 60 M76 48 L38 66 M60 43 L22 60" stroke="#EBB066" strokeWidth="5" /><path d="M20 66 l2 10 M36 71 l1 8 M50 72 v8 M64 71 l-1 8 M80 66 l-2 10" stroke="#B87A42" strokeWidth="3" strokeLinecap="round" /></>,
  stew: <><path d="M4 58 h12 M84 58 h12" stroke="#A62B45" strokeWidth="9" strokeLinecap="round" />{bowl('#F2566B', '#FFB3CC')}{soup('#C4623A')}<circle cx="34" cy="50" r="6" fill="#59BFEF" /><circle cx="50" cy="54" r="6" fill="#FFD75E" /><circle cx="65" cy="49" r="6" fill="#7ED08A" /><path d="M74 6 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z M28 14 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" fill="#FFD75E" /></>,
};

/** While a dish is being made. */
export const POT_ART = <><path d="M6 56 h14 M80 56 h14" stroke="#4338CA" strokeWidth="9" strokeLinecap="round" /><path d="M16 42 H84 V78 Q84 92 70 92 H30 Q16 92 16 78 Z" fill="#6C63FF" /><path d="M26 54 v20" stroke="#A9A3FF" strokeWidth="6" strokeLinecap="round" /><path d="M12 42 Q50 12 88 42 Z" fill="#8F88FF" /><path d="M10 42 H90" stroke="#4338CA" strokeWidth="7" strokeLinecap="round" /><circle cx="50" cy="21" r="7" fill="#FFD75E" /></>;

export const HEART = 'M50 88 C10 60 6 38 14 24 C24 8 44 12 50 28 C56 12 76 8 86 24 C94 38 90 60 50 88 Z';
