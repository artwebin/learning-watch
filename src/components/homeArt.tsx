import type { ReactNode } from 'react';
import type { FlowerId } from '../engine/home';

/** Pictures of the things in Tika's house. Each is drawn where it stands, in a room of 800 x 560. */
export interface HomePicture {
  /** The part of the room to show in the shop: x, y, width, height. */
  box: string;
  art: ReactNode;
  /** What stands in front of Tika, such as the blanket. */
  front?: ReactNode;
  /** Shines through the dark. */
  glow?: ReactNode;
}

const star = (x: number, y: number, r: number, fill = '#FFD75E') => (
  <path
    key={`${x} ${y}`}
    d={Array.from({ length: 10 }, (_, i) => {
      const a = (i * 36 - 90) * (Math.PI / 180);
      const d = i % 2 ? r * 0.48 : r;
      return `${i ? 'L' : 'M'}${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
    }).join(' ') + ' Z'}
    fill={fill} stroke={fill} strokeWidth={r * 0.25} strokeLinejoin="round"
  />
);

const halo = (x: number, y: number, r: number, fill = '#FFE9A8') => (
  <g key={`${x} ${y}`} fill={fill}><circle cx={x} cy={y} r={r} opacity="0.16" /><circle cx={x} cy={y} r={r * 0.66} opacity="0.2" /><circle cx={x} cy={y} r={r * 0.36} opacity="0.3" /></g>
);

const RAINBOW = ['#FF6B81', '#FFA94D', '#FFD75E', '#7ED08A', '#59BFEF', '#A78BFA'];

const COLOURS = ['#FF6B81', '#FFD75E', '#59BFEF', '#7ED08A', '#F9A8D4'];
/** Places on the hanging strings, already on the curve. */
const BULBS = [[60, 62], [150, 84], [240, 92], [330, 82], [420, 56], [510, 80], [600, 92], [690, 84], [770, 62]];
const LANTERNS = [[270, 142], [360, 160], [450, 160], [540, 142]];

const roofedFence = Array.from({ length: 17 }, (_, i) => `M${i * 50 - 6} 340 V276 l16 -16 l16 16 V340 Z`).join(' ');

/** In the order of drawing: what comes later stands in front. */
export const HOME_ART: Record<string, HomePicture> = {
  /* --- Living room --- */
  'wall-stripes': {
    box: '560 60 240 170',
    art: <path d={Array.from({ length: 10 }, (_, i) => `M${i * 80} 0 h40 V400 h-40 Z`).join(' ')} fill="#9FDCCB" opacity="0.75" />,
  },
  'wall-stars': {
    box: '560 40 240 170',
    art: <><path d="M0 0 H800 V400 H0 Z" fill="#6D64C9" />{Array.from({ length: 28 }, (_, i) => star(40 + (i % 7) * 118 + (Math.floor(i / 7) % 2) * 55, 45 + Math.floor(i / 7) * 95, i % 3 ? 9 : 14, i % 3 ? '#C9C3FF' : '#FFD75E'))}</>,
  },
  'picture-sea': {
    box: '560 70 160 120',
    art: <><rect x="572" y="80" width="136" height="100" rx="8" fill="#C98B4B" /><path d="M582 90 h116 v80 h-116 Z" fill="#BDE8FF" /><circle cx="674" cy="110" r="11" fill="#FFD75E" /><path d="M582 136 q10 -8 19 0 t19 0 t20 0 t19 0 t20 0 t19 0 V170 H582 Z" fill="#38BDF8" /><path d="M628 104 v28 h-22 Z M633 98 v34 h22 Z" fill="#FFF" /><path d="M606 136 h50 l-9 13 h-32 Z" fill="#FF6B81" /></>,
  },
  'picture-tika': {
    box: '570 55 140 140',
    art: <><rect x="584" y="62" width="112" height="126" rx="56" fill="#F5B82E" /><rect x="594" y="72" width="92" height="106" rx="46" fill="#C7F0E4" /><path d="M612 178 V128 q-6 -26 4 -30 l12 10 h24 l12 -10 q10 4 4 30 V178 Z" fill="#8B5E3C" /><ellipse cx="640" cy="162" rx="17" ry="18" fill="#F6DDB5" /><g fill="#FFF"><circle cx="628" cy="126" r="12" /><circle cx="652" cy="126" r="12" /></g><g fill="#1E1B4B"><circle cx="630" cy="127" r="6" /><circle cx="650" cy="127" r="6" /></g><path d="M640 131 l6 6 l-6 8 l-6 -8 Z" fill="#F59E0B" /><path d="M618 98 l8 -20 l8 10 l6 -14 l6 14 l8 -10 l8 20 Z" fill="#FFD75E" /></>,
  },
  curtains: {
    box: '66 40 248 230',
    art: <><path d="M78 62 H302" stroke="#94582F" strokeWidth="10" strokeLinecap="round" /><path d="M86 64 h62 q2 80 -30 116 q8 34 -2 62 H86 Z M294 64 h-62 q-2 80 30 116 q-8 34 2 62 h30 Z" fill="#FF8FA3" /><path d="M104 64 q4 90 -4 116 M124 64 q2 70 -14 108 M276 64 q-4 90 4 116 M256 64 q-2 70 14 108" fill="none" stroke="#E0647C" strokeWidth="5" /><path d="M84 178 h32 v11 h-32 Z M264 178 h32 v11 h-32 Z" fill="#FFD75E" /></>,
  },
  fireplace: {
    box: '316 200 176 220',
    art: <><rect x="324" y="222" width="160" height="190" rx="8" fill="#D9775F" /><path d="M324 262 h160 M324 300 h160 M324 338 h160 M324 376 h160 M364 222 v40 M424 222 v40 M344 262 v38 M464 262 v38 M334 338 v38 M474 338 v38" stroke="#F0A48F" strokeWidth="4" /><rect x="312" y="208" width="184" height="22" rx="8" fill="#94582F" /><path d="M352 412 V318 a52 46 0 0 1 104 0 V412 Z" fill="#3B2320" /><path d="M368 402 h72" stroke="#8A5A33" strokeWidth="15" strokeLinecap="round" /></>,
    glow: <>{halo(404, 372, 130, '#FFB95E')}<g className="fire"><path d="M404 316 C410 342 440 352 434 380 C430 398 418 402 404 402 C388 402 374 396 374 378 C374 360 388 356 390 340 C398 344 400 330 404 316 Z" fill="#FF7A2F" /><path d="M405 354 C409 370 422 374 418 388 C416 398 410 402 403 402 C394 402 388 396 389 386 C391 374 402 372 405 354 Z" fill="#FFD23F" /></g></>,
  },
  bookshelf: {
    box: '660 190 140 230',
    art: <><rect x="672" y="198" width="120" height="216" rx="8" fill="#B87A42" /><path d="M682 208 h100 v56 h-100 Z M682 276 h100 v56 h-100 Z M682 344 h100 v58 h-100 Z" fill="#7A4E2A" /><g><path d="M686 220 h13 v44 h-13 Z" fill="#FF6B81" /><path d="M701 212 h11 v52 h-11 Z" fill="#59BFEF" /><path d="M714 224 h15 v40 h-15 Z" fill="#FFD75E" /><path d="M735 264 l10 -46 l13 3 l-10 43 Z" fill="#7ED08A" /><path d="M686 284 h15 v48 h-15 Z" fill="#A78BFA" /><path d="M703 292 h11 v40 h-11 Z" fill="#FFA94D" /><path d="M754 288 h12 v44 h-12 Z M768 282 h11 v50 h-11 Z" fill="#F472B6" /><circle cx="733" cy="315" r="16" fill="#38BDF8" /><path d="M722 310 q8 -8 12 0 t10 6" fill="none" stroke="#7ED08A" strokeWidth="6" /><path d="M690 366 h52 v36 h-52 Z" fill="#FFD75E" /><path d="M690 378 h52" stroke="#EFA913" strokeWidth="6" /><path d="M752 354 h13 v48 h-13 Z" fill="#59BFEF" /><path d="M767 360 h11 v42 h-11 Z" fill="#FF6B81" /></g></>,
  },
  plant: {
    box: '574 280 110 150',
    art: <><path d="M628 380 C600 360 584 330 592 306 C616 316 628 340 628 370 C622 330 626 300 640 286 C654 306 648 340 634 372 C642 346 656 330 672 328 C674 352 654 372 634 384 Z" fill="#479E70" /><path d="M596 314 Q618 340 628 376 M640 296 Q638 340 631 376 M668 334 Q646 352 634 378" fill="none" stroke="#7ED08A" strokeWidth="3" /><path d="M604 376 h54 l-7 46 h-40 Z" fill="#F08A5D" /><path d="M599 370 h64 v14 h-64 Z" fill="#D9703F" /></>,
  },
  'rug-round': {
    box: '180 420 440 130',
    art: <><ellipse cx="400" cy="484" rx="210" ry="56" fill="#7C9CF0" /><ellipse cx="400" cy="484" rx="170" ry="43" fill="#A9BFFA" /><ellipse cx="400" cy="484" rx="120" ry="29" fill="#7C9CF0" /><ellipse cx="400" cy="484" rx="66" ry="15" fill="#DCE5FF" /></>,
  },
  'rug-rainbow': {
    box: '170 410 460 150',
    art: <>{RAINBOW.map((c, i) => <ellipse key={c} cx="400" cy="484" rx={224 - i * 32} ry={64 - i * 9.5} fill={c} />)}<ellipse cx="400" cy="484" rx="34" ry="8" fill="#FFF" /></>,
  },
  lamp: {
    box: '6 170 100 250',
    art: <><path d="M56 250 V402" stroke="#7A5B3B" strokeWidth="8" /><ellipse cx="56" cy="406" rx="32" ry="9" fill="#7A5B3B" /><path d="M36 188 h40 l20 66 h-80 Z" fill="#FFC93C" /><path d="M64 188 h12 l20 66 h-20 Z" fill="#EFA913" /></>,
    glow: <>{halo(56, 236, 120)}<path d="M36 188 h40 l20 66 h-80 Z" fill="#FFE99A" /></>,
  },
  'sofa-red': {
    box: '84 276 230 170',
    art: <><path d="M114 428 v14 M284 428 v14" stroke="#7A4E2A" strokeWidth="12" strokeLinecap="round" /><rect x="106" y="286" width="186" height="110" rx="26" fill="#F2566B" /><path d="M199 292 V370" stroke="#D13C52" strokeWidth="4" /><rect x="112" y="362" width="174" height="66" rx="16" fill="#FF7A8C" /><path d="M199 364 v62" stroke="#E0455E" strokeWidth="4" /><rect x="88" y="334" width="36" height="98" rx="18" fill="#E0455E" /><rect x="274" y="334" width="36" height="98" rx="18" fill="#E0455E" /><rect x="136" y="322" width="46" height="44" rx="10" fill="#FFD75E" transform="rotate(-10 159 344)" /></>,
  },
  'sofa-cloud': {
    box: '76 262 246 186',
    art: <><path d="M118 428 v14 M280 428 v14" stroke="#A78BFA" strokeWidth="12" strokeLinecap="round" /><path d="M106 400 C82 380 88 330 116 326 C112 288 158 268 180 292 C200 264 246 270 254 302 C290 296 308 330 294 354 C316 372 306 402 288 408 Z" fill="#E3EDFF" /><path d="M92 416 C76 396 90 368 116 372 C130 356 154 360 162 372 C180 356 208 358 218 372 C234 356 262 358 274 372 C304 366 322 394 304 420 C294 436 106 438 92 416 Z" fill="#FFF" /><path d="M112 418 q88 14 176 0" fill="none" stroke="#C6D6F5" strokeWidth="6" strokeLinecap="round" />{star(150, 330, 15)}{star(248, 336, 11, '#F9A8D4')}</>,
  },
  cat: {
    box: '216 424 120 112',
    art: <><path d="M312 512 q28 -6 16 -36" fill="none" stroke="#F59E4B" strokeWidth="11" strokeLinecap="round" /><path d="M242 522 C234 478 262 462 286 468 C314 474 322 500 316 522 Z" fill="#FFB061" /><path d="M296 478 l14 6 M302 492 l16 3" stroke="#E07F2B" strokeWidth="5" strokeLinecap="round" /><path d="M230 440 l14 12 h20 l14 -12 q8 22 2 38 q-10 18 -26 18 t-26 -18 q-6 -16 2 -38 Z" fill="#FFB061" /><path d="M254 452 v9 M245 453 v6 M263 453 v6" stroke="#E07F2B" strokeWidth="4" strokeLinecap="round" /><path d="M238 472 q5 -6 10 0 M260 472 q5 -6 10 0" fill="none" stroke="#4A2C14" strokeWidth="3.5" strokeLinecap="round" /><path d="M250 479 h8 l-4 5 Z" fill="#F2566B" /><path d="M246 487 q4 4 8 0 q4 4 8 0" fill="none" stroke="#4A2C14" strokeWidth="2.5" strokeLinecap="round" /><path d="M246 522 h18 M282 522 h18" stroke="#FFE0B8" strokeWidth="11" strokeLinecap="round" /></>,
  },
  table: {
    box: '620 408 170 130',
    art: <><path d="M656 450 l-8 78 M752 450 l8 78" stroke="#94582F" strokeWidth="12" strokeLinecap="round" /><ellipse cx="704" cy="450" rx="78" ry="19" fill="#94582F" /><ellipse cx="704" cy="444" rx="78" ry="19" fill="#C98B4B" /><path d="M668 424 h28 v12 q0 10 -14 10 t-14 -10 Z" fill="#59BFEF" /><path d="M696 427 q10 2 0 11" fill="none" stroke="#59BFEF" strokeWidth="4" /><ellipse cx="734" cy="444" rx="24" ry="6" fill="#FFF" /><circle cx="726" cy="436" r="8" fill="#EBA54A" /><circle cx="742" cy="437" r="8" fill="#C67A25" /></>,
  },

  /* --- Bedroom --- */
  'wall-pink': {
    box: '0 40 240 170',
    art: <><path d="M0 0 H800 V400 H0 Z" fill="#FFD3E1" /><g fill="#FFF" opacity="0.7">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={30 + (i % 8) * 104 + (Math.floor(i / 8) % 2) * 50} cy={40 + Math.floor(i / 8) * 76} r="11" />)}</g></>,
  },
  'wall-moons': {
    box: '0 40 240 170',
    art: <><path d="M0 0 H800 V400 H0 Z" fill="#4B4A9C" />{Array.from({ length: 28 }, (_, i) => {
      const x = 40 + (i % 7) * 118 + (Math.floor(i / 7) % 2) * 55;
      const y = 48 + Math.floor(i / 7) * 95;
      return i % 2 ? star(x, y, 8, '#B9B6F5') : <path key={i} d={`M${x} ${y - 20} a20 20 0 1 0 18 30 a17 17 0 0 1 -18 -30 Z`} fill="#FFE9A8" />;
    })}</>,
  },
  poster: {
    box: '76 88 130 130',
    art: <><rect x="86" y="96" width="110" height="112" rx="8" fill="#312E81" /><circle cx="141" cy="152" r="26" fill="#FFA94D" /><path d="M117 144 q24 10 48 2 M118 160 q24 8 46 1" stroke="#F08A5D" strokeWidth="5" fill="none" /><ellipse cx="141" cy="152" rx="44" ry="11" fill="none" stroke="#FFE9A8" strokeWidth="6" transform="rotate(-18 141 152)" /><path d="M122 134 a26 26 0 0 1 40 4 l-42 12 Z" fill="#FFA94D" />{star(106, 116, 5)}{star(178, 190, 6)}{star(174, 114, 4)}</>,
  },
  garland: {
    box: '20 30 340 100',
    art: <><path d="M0 40 Q200 130 420 44 Q620 130 800 44" fill="none" stroke="#7A5B3B" strokeWidth="4" />{BULBS.map(([x, y], i) => <path key={x} d={`M${x - 9} ${y} h18 q4 24 -9 28 q-13 -4 -9 -28 Z`} fill={COLOURS[i % 5]} />)}</>,
    glow: <>{BULBS.map(([x, y], i) => halo(x, y + 14, 34, COLOURS[i % 5]))}</>,
  },
  mobile: {
    box: '216 0 150 230',
    art: <><path d="M290 0 V70 M236 78 V138 M290 70 V176 M344 78 V122" stroke="#94A3B8" strokeWidth="3" /><path d="M230 76 Q290 56 350 76" fill="none" stroke="#C98B4B" strokeWidth="8" strokeLinecap="round" />{star(236, 152, 17)}{star(344, 138, 17, '#F9A8D4')}<path d="M294 176 a22 22 0 1 0 20 32 a18 18 0 0 1 -20 -32 Z" fill="#FFE9A8" /></>,
  },
  nightlight: {
    box: '440 120 110 130',
    art: <><rect x="484" y="206" width="24" height="26" rx="6" fill="#FFF" /><path d="M500 134 a38 38 0 1 0 34 58 a32 32 0 0 1 -34 -58 Z" fill="#FFE38A" stroke="#F0C24A" strokeWidth="4" /></>,
    glow: <>{halo(492, 176, 110)}<path d="M500 134 a38 38 0 1 0 34 58 a32 32 0 0 1 -34 -58 Z" fill="#FFF1B8" /></>,
  },
  'rug-fluffy': {
    box: '330 440 340 116',
    art: <><path d="M356 498 q-14 -18 10 -24 q6 -20 36 -14 q18 -16 46 -6 q28 -14 54 0 q30 -10 48 6 q30 -4 36 14 q24 8 10 24 q12 18 -12 24 q-8 18 -38 12 q-18 14 -46 6 q-26 12 -52 0 q-28 8 -46 -6 q-30 4 -36 -12 q-24 -8 -10 -24 Z" fill="#C9B6FF" /><path d="M396 496 q0 -26 82 -26 t82 26 q0 24 -82 24 t-82 -24 Z" fill="#E6DCFF" /></>,
  },
  telescope: {
    box: '650 236 150 220',
    art: <><path d="M728 330 L690 444 M728 330 V446 M728 330 L768 444" stroke="#7A5B3B" strokeWidth="9" strokeLinecap="round" /><g transform="rotate(-32 728 320)"><rect x="672" y="300" width="106" height="36" rx="8" fill="#6C63FF" /><rect x="772" y="293" width="22" height="50" rx="6" fill="#FFD75E" /><rect x="650" y="306" width="26" height="24" rx="5" fill="#4338CA" /><path d="M706 300 v36" stroke="#FFD75E" strokeWidth="7" /></g><circle cx="728" cy="330" r="10" fill="#FFD75E" /></>,
  },
  chest: {
    box: '474 336 166 120',
    art: <><path d="M508 380 q-8 -26 14 -28 q16 0 14 28 Z" fill="#7ED08A" /><circle cx="558" cy="368" r="20" fill="#FF6B81" /><path d="M540 362 q18 10 36 0" stroke="#FFF" strokeWidth="5" fill="none" /><path d="M590 384 l8 -34 l16 6 l-6 30 Z" fill="#59BFEF" /><rect x="486" y="376" width="142" height="70" rx="10" fill="#FFC93C" /><path d="M486 398 h142" stroke="#EFA913" strokeWidth="7" />{star(557, 420, 14, '#FFF')}</>,
  },
  'bed-wood': {
    box: '30 270 336 190',
    art: <><rect x="40" y="284" width="26" height="170" rx="10" fill="#94582F" /><rect x="336" y="344" width="24" height="110" rx="10" fill="#94582F" /><rect x="52" y="390" width="296" height="42" rx="8" fill="#B87A42" /><rect x="62" y="360" width="280" height="38" rx="14" fill="#FFF" /><rect x="68" y="330" width="86" height="46" rx="20" fill="#E3EDFF" /></>,
    front: <><path d="M150 376 q0 -24 26 -24 H318 q24 0 24 24 V424 H150 Z" fill="#59BFEF" /><path d="M150 376 q0 -24 26 -24 h14 V424 h-40 Z" fill="#BDE8FF" /><g fill="#FFF" opacity="0.75"><circle cx="220" cy="378" r="7" /><circle cx="262" cy="400" r="7" /><circle cx="302" cy="376" r="7" /></g></>,
  },
  'bed-boat': {
    box: '14 190 370 270',
    art: <><path d="M326 372 V206" stroke="#94582F" strokeWidth="10" strokeLinecap="round" /><path d="M318 220 V336 H236 Q300 300 318 220 Z" fill="#FFF" /><path d="M334 212 l40 14 l-40 16 Z" fill="#FFD75E" /><rect x="62" y="346" width="280" height="50" rx="14" fill="#FFF" /><rect x="70" y="326" width="86" height="46" rx="20" fill="#E3EDFF" /></>,
    front: <><path d="M152 372 q0 -22 26 -22 H300 q22 0 22 22 V400 H152 Z" fill="#FFD75E" /><path d="M20 366 Q60 390 200 390 T380 356 Q374 452 318 452 H84 Q30 446 20 366 Z" fill="#F2566B" /><path d="M26 396 Q80 414 200 414 T376 388" fill="none" stroke="#FFF" strokeWidth="9" /><g fill="#BDE8FF" stroke="#FFF" strokeWidth="5"><circle cx="130" cy="432" r="10" /><circle cx="200" cy="434" r="10" /><circle cx="270" cy="432" r="10" /></g></>,
  },
  teddy: {
    box: '640 440 110 116',
    art: <><g fill="#B87A42"><circle cx="672" cy="462" r="12" /><circle cx="714" cy="462" r="12" /><ellipse cx="693" cy="524" rx="29" ry="25" /><circle cx="693" cy="478" r="27" /><ellipse cx="662" cy="518" rx="10" ry="16" transform="rotate(25 662 518)" /><ellipse cx="724" cy="518" rx="10" ry="16" transform="rotate(-25 724 518)" /><circle cx="672" cy="544" r="12" /><circle cx="714" cy="544" r="12" /></g><ellipse cx="693" cy="487" rx="13" ry="10" fill="#F6DDB5" /><ellipse cx="693" cy="526" rx="16" ry="15" fill="#F6DDB5" /><g fill="#3B2320"><circle cx="683" cy="473" r="3.5" /><circle cx="703" cy="473" r="3.5" /><ellipse cx="693" cy="483" rx="5" ry="3.5" /></g><path d="M681 504 l12 6 l12 -6 v12 l-12 -6 l-12 6 Z" fill="#F2566B" /></>,
  },
  rocket: {
    box: '66 446 100 112',
    art: <><path d="M92 528 l-16 24 h26 Z M138 528 l16 24 h-26 Z" fill="#F2566B" /><path d="M115 450 q32 34 22 96 h-44 q-10 -62 22 -96 Z" fill="#F1F5F9" /><path d="M115 450 q15 15 21 34 h-42 q6 -19 21 -34 Z" fill="#F2566B" /><circle cx="115" cy="504" r="11" fill="#59BFEF" stroke="#94A3B8" strokeWidth="4" /></>,
  },

  /* --- Garden --- */
  fence: {
    box: '150 250 250 96',
    art: <><path d="M0 290 H800 M0 322 H800" stroke="#E8D7BF" strokeWidth="10" /><path d={roofedFence} fill="#FFF7EA" stroke="#E8D7BF" strokeWidth="2" /></>,
  },
  path: {
    box: '60 320 200 120',
    art: <g fill="#D8CDBB" stroke="#BFB29B" strokeWidth="3">{[[106, 338, 20], [116, 360, 24], [138, 384, 26], [170, 406, 28], [212, 420, 28], [258, 424, 27], [304, 422, 27]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.4} />)}</g>,
  },
  tree: {
    box: '590 70 210 280',
    art: <><path d="M684 344 q10 -60 4 -120 h28 q-4 60 10 120 Z" fill="#94582F" /><path d="M620 210 C588 190 600 140 634 140 C636 96 700 74 726 104 C770 92 800 130 784 162 C806 196 776 236 740 224 C716 246 684 242 672 226 C654 236 630 230 620 210 Z" fill="#5DB56F" /><path d="M640 152 q10 -28 38 -30" fill="none" stroke="#8FD694" strokeWidth="9" strokeLinecap="round" /><g fill="#F2566B">{[[648, 190], [690, 160], [734, 136], [758, 186], [708, 206]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="12" />)}</g></>,
  },
  lanterns: {
    box: '230 100 350 110',
    art: <><path d="M190 116 Q400 200 640 116" fill="none" stroke="#7A5B3B" strokeWidth="4" />{LANTERNS.map(([x, y], i) => <g key={x}><rect x={x - 17} y={y + 6} width="34" height="38" rx="15" fill={COLOURS[i]} /><path d={`M${x - 9} ${y + 6} h18 M${x - 9} ${y + 44} h18`} stroke="#7A5B3B" strokeWidth="5" /></g>)}</>,
    glow: <>{LANTERNS.map(([x, y]) => halo(x, y + 25, 52))}</>,
  },
  birdhouse: {
    box: '340 180 100 170',
    art: <><path d="M390 250 V346" stroke="#94582F" strokeWidth="10" /><path d="M362 210 h56 v46 h-56 Z" fill="#59BFEF" /><path d="M352 214 L390 184 L428 214 Z" fill="#F2566B" stroke="#F2566B" strokeWidth="6" strokeLinejoin="round" /><circle cx="390" cy="230" r="10" fill="#312E81" /><path d="M390 246 v8" stroke="#7A4E2A" strokeWidth="5" strokeLinecap="round" /></>,
  },
  swing: {
    box: '440 176 170 180',
    art: <><path d="M462 346 L484 190 M590 346 L568 190 M474 190 H578" fill="none" stroke="#C98B4B" strokeWidth="11" strokeLinecap="round" /><path d="M506 192 V306 M546 192 V306" stroke="#7A5B3B" strokeWidth="4" /><rect x="496" y="302" width="60" height="12" rx="6" fill="#F2566B" /></>,
  },
  bench: {
    box: '210 256 150 100',
    art: <><path d="M236 316 V348 M334 316 V348" stroke="#7A4E2A" strokeWidth="10" strokeLinecap="round" /><path d="M224 272 h122 M224 290 h122" stroke="#D9964F" strokeWidth="12" strokeLinecap="round" /><path d="M218 316 h134" stroke="#B87A42" strokeWidth="14" strokeLinecap="round" /><path d="M236 268 v48 M334 268 v48" stroke="#94582F" strokeWidth="7" /></>,
  },
  sandbox: {
    box: '340 344 160 80',
    art: <><path d="M352 384 l22 -20 h96 l22 20 v22 h-140 Z" fill="#C98B4B" /><path d="M366 384 l16 -13 h80 l16 13 Z" fill="#FCD980" /><path d="M392 380 q12 -26 26 0 Z" fill="#EFC25C" /><path d="M436 360 h22 l-4 20 h-14 Z" fill="#59BFEF" /><path d="M437 360 q10 -15 20 0" fill="none" stroke="#2E9BD6" strokeWidth="4" /></>,
  },
  pond: {
    box: '590 340 200 90',
    art: <><ellipse cx="690" cy="386" rx="92" ry="34" fill="#C9BFA9" /><ellipse cx="690" cy="384" rx="80" ry="27" fill="#59BFEF" /><path d="M632 378 h34 M700 398 h40" stroke="#D6F1FF" strokeWidth="4" strokeLinecap="round" /><ellipse cx="736" cy="374" rx="18" ry="7" fill="#479E70" /><path d="M676 380 q-4 -22 14 -22 q14 0 12 12 h16 q2 16 -20 18 q-18 0 -22 -8 Z" fill="#FFD75E" /><circle cx="688" cy="366" r="2.6" fill="#3B2320" /><path d="M677 367 l-10 4 l10 3 Z" fill="#F08A2C" /></>,
  },
  gnome: {
    box: '186 340 74 84',
    art: <><path d="M204 416 q-2 -34 20 -34 t20 34 Z" fill="#59BFEF" /><circle cx="224" cy="382" r="13" fill="#FFD9B8" /><path d="M210 385 q14 34 28 0 q-6 6 -14 4 q-8 2 -14 -4 Z" fill="#FFF" /><path d="M207 378 L227 342 L241 378 Q224 370 207 378 Z" fill="#F2566B" /><g fill="#3B2320"><circle cx="219" cy="381" r="2.2" /><circle cx="229" cy="381" r="2.2" /></g></>,
  },
  pinwheel: {
    box: '556 346 76 84',
    art: <><path d="M592 382 V424" stroke="#94582F" strokeWidth="5" strokeLinecap="round" /><g className="pinwheel"><path d="M592 380 V350 q24 6 0 30 Z" fill="#FF6B81" /><path d="M592 380 H622 q-6 24 -30 0 Z" fill="#FFD75E" /><path d="M592 380 V410 q-24 -6 0 -30 Z" fill="#59BFEF" /><path d="M592 380 H562 q6 -24 30 0 Z" fill="#7ED08A" /></g><circle cx="592" cy="380" r="5" fill="#FFF" /></>,
  },
  bunny: {
    box: '500 356 78 78',
    art: <><path d="M524 388 q-8 -28 2 -30 q9 2 7 29 Z M540 387 q0 -28 10 -28 q9 4 -1 30 Z" fill="#FFF" /><path d="M527 384 q-4 -18 0 -20 M545 384 q1 -18 4 -19" stroke="#F9A8D4" strokeWidth="3" fill="none" /><ellipse cx="550" cy="412" rx="22" ry="17" fill="#FFF" /><circle cx="572" cy="412" r="7" fill="#E3EDFF" /><circle cx="535" cy="398" r="16" fill="#FFF" /><g fill="#3B2320"><circle cx="529" cy="395" r="2.6" /><circle cx="541" cy="395" r="2.6" /></g><path d="M532 401 h6 l-3 4 Z" fill="#F472B6" /></>,
  },
};

/** Until the child buys a bed, Tika sleeps on a pillow. */
export const PILLOW: HomePicture = {
  box: '60 330 280 120',
  art: <path d="M70 420 Q58 370 110 372 Q200 350 290 372 Q340 370 330 420 Q320 446 200 446 T70 420 Z" fill="#F9A8D4" />,
  front: <path d="M66 410 Q200 380 334 410 Q336 448 200 448 T66 410 Z" fill="#FBC4DF" />,
};

/** Drawn on 100 x 120, the ground at 112. */
export const FLOWER_ART: Record<FlowerId, ReactNode> = {
  snowdrop: <><path d="M50 52 Q50 8 66 10 Q78 12 76 26" fill="none" stroke="#479E70" strokeWidth="5" strokeLinecap="round" /><path d="M76 28 q-26 12 -22 38 q12 2 22 -12 q10 14 22 12 q4 -26 -22 -38 Z" fill="#FFF" stroke="#C9D6EE" strokeWidth="2.5" strokeLinejoin="round" /><path d="M76 28 q-10 20 0 40 q10 -20 0 -40 Z" fill="#FFF" stroke="#C9D6EE" strokeWidth="2.5" /><circle cx="76" cy="28" r="7" fill="#5DB56F" /><path d="M72 58 l4 5 l4 -5" fill="none" stroke="#5DB56F" strokeWidth="3" strokeLinecap="round" /></>,
  pansy: <><g fill="#7C4DDB"><circle cx="36" cy="22" r="18" /><circle cx="64" cy="22" r="18" /></g><g fill="#B794F6"><circle cx="30" cy="42" r="17" /><circle cx="70" cy="42" r="17" /></g><path d="M50 36 q26 6 20 24 q-8 12 -20 6 q-12 6 -20 -6 q-6 -18 20 -24 Z" fill="#FFD75E" /><path d="M50 44 l-14 -8 M50 44 l14 -8 M50 46 v12 M46 46 l-6 9 M54 46 l6 9" stroke="#3B1D7A" strokeWidth="3.5" strokeLinecap="round" /><circle cx="50" cy="42" r="5" fill="#FFF" /></>,
  poppy: <><path d="M50 40 C20 52 10 26 26 12 C36 2 48 6 50 12 C52 6 64 2 74 12 C90 26 80 52 50 40 Z" fill="#D92B2B" /><path d="M50 30 C70 20 88 36 76 54 C66 66 56 64 50 58 C44 64 34 66 24 54 C12 36 30 20 50 30 Z" fill="#F9483F" /><circle cx="50" cy="40" r="11" fill="#2B2233" /><g fill="#FFD75E">{Array.from({ length: 8 }, (_, i) => <circle key={i} cx="50" cy="25" r="2.4" transform={`rotate(${i * 45} 50 40)`} />)}</g></>,
  lavender: <>{[-24, 0, 24].map(turn => <g key={turn} transform={`rotate(${turn} 50 96)`}><path d="M50 96 V40" stroke="#479E70" strokeWidth="4" /><g fill="#9B7BEA">{[56, 46, 36, 26, 16].map((y, i) => <g key={y}><ellipse cx={43 + i * 0.8} cy={y} rx="7" ry="6" /><ellipse cx={57 - i * 0.8} cy={y} rx="7" ry="6" /></g>)}</g><g fill="#C9B6FF">{[51, 41, 31, 21, 9].map(y => <ellipse key={y} cx="50" cy={y} rx="5" ry="6" />)}</g></g>)}</>,
  starflower: <>{star(50, 38, 35, '#5B4BD6')}{star(50, 38, 24, '#FFD75E')}<circle cx="50" cy="38" r="8" fill="#FFF" />{star(12, 12, 6)}{star(90, 16, 7, '#F9A8D4')}{star(88, 68, 5, '#59BFEF')}</>,
  daisy: <><g fill="#FFF" stroke="#E3E8F5" strokeWidth="1.5">{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx="50" cy="20" rx="8" ry="16" transform={`rotate(${i * 40} 50 38)`} />)}</g><circle cx="50" cy="38" r="12" fill="#FFC928" /></>,
  tulip: <path d="M26 22 q10 4 13 12 q3 -14 11 -20 q8 6 11 20 q3 -8 13 -12 q6 40 -24 42 q-30 -2 -24 -42 Z" fill="#F2566B" />,
  sunflower: <><g fill="#FFC928">{Array.from({ length: 14 }, (_, i) => <path key={i} d="M50 4 q8 12 0 22 q-8 -10 0 -22 Z" transform={`rotate(${(i * 360) / 14} 50 38)`} />)}</g><circle cx="50" cy="38" r="18" fill="#7A4E2A" /><g fill="#B87A42"><circle cx="44" cy="33" r="2.5" /><circle cx="55" cy="34" r="2.5" /><circle cx="49" cy="43" r="2.5" /></g></>,
  rose: <><circle cx="50" cy="38" r="26" fill="#E0457F" /><path d="M28 34 q22 -26 44 0 q0 26 -22 28 q-20 -2 -22 -28 Z" fill="#F472B6" /><path d="M50 26 q14 2 10 14 q-6 10 -16 4 q-6 -8 2 -12 q8 0 6 6" fill="none" stroke="#BE2C66" strokeWidth="4" strokeLinecap="round" /></>,
  rainbow: <>{RAINBOW.map((c, i) => <ellipse key={c} cx="50" cy="19" rx="13" ry="18" fill={c} transform={`rotate(${i * 60} 50 38)`} />)}<circle cx="50" cy="38" r="11" fill="#FFF" /></>,
};
