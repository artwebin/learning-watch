import type { ReactNode } from 'react';
import { HOME_ITEMS, isProduce, plantsIn, type Doing, type FlowerId, type Growth, type PlantId, type Light, type Room, type TikaNow } from '../engine/home';
import { inStock } from '../engine/kitchen';
import type { HomeState } from '../engine/progress';
import { hourHandAngle, minuteHandAngle, type Time } from '../engine/clockMath';
import type { Outfit } from '../engine/outfit';
import { HEART } from './dishArt';
import { FLOWER_ART, HOME_ART, PILLOW } from './homeArt';
import { CROP_ART, PRODUCE_ART } from './produceArt';
import { Tika } from './Tika';

/** A thing from the shop on its own. */
export const ItemPicture = ({ id }: { id: string }) => {
  const { box, art, front, glow } = HOME_ART[id];
  return <svg className="item-picture" viewBox={box} aria-hidden="true">{art}{front}{glow}</svg>;
};

/** What the child picks: the flower with its stem, or the fruit alone. */
export const SeedPicture = ({ id }: { id: PlantId }) =>
  isProduce(id) ? <svg viewBox="0 0 100 100" aria-hidden="true">{PRODUCE_ART[id]}</svg> : <Flower flower={id} />;

export const Flower = ({ flower, growth = 'bloom' }: { flower: PlantId; growth?: Growth }) => (
  <svg className={`flower ${growth}`} viewBox="0 0 100 120" aria-hidden="true">
    {growth === 'sprout' ? (
      <path d="M50 112 V88 M50 92 q-20 0 -22 -18 q20 0 22 18 q2 -18 22 -20 q0 20 -22 20" fill="#5DB56F" stroke="#479E70" strokeWidth="5" strokeLinejoin="round" />
    ) : growth === 'bloom' && isProduce(flower) ? CROP_ART[flower] : (
      <>
        <path d="M50 112 V50 M50 98 q-22 0 -26 -18 q22 -2 26 18 q4 -18 26 -18 q-2 18 -26 18" fill="#5DB56F" stroke="#479E70" strokeWidth="5" strokeLinejoin="round" />
        {growth === 'bloom' && !isProduce(flower) ? FLOWER_ART[flower] : <path d="M50 20 q20 22 0 40 q-20 -18 0 -40 Z M36 48 q4 16 14 16 t14 -16" fill="#8FD694" stroke="#479E70" strokeWidth="4" />}
      </>
    )}
  </svg>
);

const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** A small clock that shows a real time. */
const SmallClock = ({ x, y, r, time, frame }: { x: number; y: number; r: number; time: Time; frame: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 50})`}>
    <circle r="50" fill={frame} /><circle r="42" fill="#FFF" />
    <g fill="#312E81" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="13" textAnchor="middle">
      {Array.from({ length: 12 }, (_, i) => <text key={i} x={32.5 * Math.sin(rad((i + 1) * 30))} y={-32.5 * Math.cos(rad((i + 1) * 30))} dominantBaseline="central">{i + 1}</text>)}
    </g>
    <path d="M0 5 V-31" stroke="var(--minute-hand)" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${minuteHandAngle(time)})`} />
    <path d="M0 5 V-19" stroke="var(--hour-hand)" strokeWidth="6" strokeLinecap="round" transform={`rotate(${hourHandAngle(time)})`} />
    <circle r="4.5" fill="#312E81" />
  </g>
);

const SKY: Record<Light, [top: string, bottom: string]> = {
  morning: ['#FFD9A0', '#FFF1D6'], day: ['#7CCBFF', '#DDF5FF'], evening: ['#9C7BE0', '#FFC2A8'], night: ['#252259', '#4B4A9C'],
};

const Sky = ({ light, id }: { light: Light; id: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY[light][0]} /><stop offset="1" stopColor={SKY[light][1]} /></linearGradient>
);

const Window = ({ x, light }: { x: number; light: Light }) => (
  <g transform={`translate(${x} 72)`}>
    <Sky light={light} id={`sky-${x}`} />
    <rect x="-10" y="-10" width="180" height="170" rx="12" fill="#FFF" /><rect width="160" height="150" rx="5" fill={`url(#sky-${x})`} />
    {light === 'night' ? (
      <><path d="M112 22 a24 24 0 1 0 22 36 a20 20 0 0 1 -22 -36 Z" fill="#FFF1B8" /><g fill="#FFF"><circle cx="30" cy="34" r="3" /><circle cx="60" cy="62" r="2.5" /><circle cx="36" cy="92" r="2.5" /><circle cx="140" cy="100" r="3" /></g></>
    ) : <circle cx={light === 'morning' ? 34 : 118} cy={light === 'day' ? 40 : 92} r="20" fill={light === 'evening' ? '#FF9A6B' : '#FFE066'} />}
    <path d="M0 150 V122 Q44 96 90 118 T160 112 V150 Z" fill={light === 'night' ? '#2F6B5B' : '#8FD694'} />
    <path d="M80 0 V150 M0 75 H160" stroke="#FFF" strokeWidth="7" /><rect x="-18" y="152" width="196" height="14" rx="7" fill="#F1E4D3" />
  </g>
);

const Walls = ({ colour, floor, plank }: { colour: string; floor: string; plank: string }) => (
  <><rect width="800" height="560" fill={colour} /><rect y="400" width="800" height="160" fill={floor} /><path d="M0 440 H800 M0 494 H800 M120 400 v40 M420 400 v40 M690 400 v40 M250 440 v54 M560 440 v54 M80 494 v66 M400 494 v66 M720 494 v66" stroke={plank} strokeWidth="4" /></>
);

/** Flowers picked in the garden, on the window sill of the living room. */
const Vase = ({ picked }: { picked: HomeState['picked'] }) => {
  const kinds = plantsIn('garden').filter((f): f is FlowerId => !isProduce(f) && !!picked[f]).slice(-3);
  if (kinds.length === 0) return null;
  return (
    <g>
      {kinds.map((flower, i) => (
        <g key={flower} transform={`rotate(${(i - (kinds.length - 1) / 2) * 24} 190 214) translate(163 126) scale(0.54)`}>
          <path d="M50 50 V160" stroke="#479E70" strokeWidth="6" />{FLOWER_ART[flower]}
        </g>
      ))}
      <path d="M174 196 h32 q-4 10 4 22 q0 12 -20 12 t-20 -12 q8 -12 4 -22 Z" fill="#6C63FF" /><path d="M172 216 h36" stroke="#C9C3FF" strokeWidth="4" />
    </g>
  );
};

/** The sky with the hills and the lawn, shared by the garden and the field. */
const Outdoors = ({ light }: { light: Light }) => (
  <>
    <Sky light={light} id="garden-sky" />
    <rect width="800" height="560" fill="url(#garden-sky)" />
    {light === 'night'
      ? <><path d="M560 34 a34 34 0 1 0 32 50 a28 28 0 0 1 -32 -50 Z" fill="#FFF1B8" /><g fill="#FFF">{[[250, 50], [330, 96], [440, 40], [650, 60], [740, 40], [490, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g></>
      : <circle cx="540" cy="72" r="34" fill={light === 'evening' ? '#FF9A6B' : '#FFE066'} />}
    <path d="M0 290 Q200 210 420 270 T800 250 V400 H0 Z" fill="#A9DFA8" /><path d="M0 326 Q300 296 800 326 V560 H0 Z" fill="#7FCB86" />
  </>
);

const Garden = ({ light }: { light: Light }) => (
  <>
    <Outdoors light={light} />
    <path d="M30 334 V190 H184 V334 Z" fill="#FFE3B8" /><path d="M14 198 L107 104 L200 198" fill="#E0647C" stroke="#E0647C" strokeWidth="16" strokeLinejoin="round" />
    <path d="M78 334 V262 a28 28 0 0 1 56 0 V334 Z" fill="#94582F" /><circle cx="122" cy="296" r="4" fill="#FFD75E" /><circle cx="107" cy="172" r="21" fill="#FFF" /><circle cx="107" cy="172" r="15" fill={light === 'night' ? '#FFE99A' : '#BDE8FF'} />
  </>
);

/** Places in the crate, from the back to the front. */
const CRATE = [[604, 318], [646, 308], [690, 312], [730, 320], [624, 338], [668, 334], [712, 338]];

/** With what the child has picked and Tika has not eaten yet. */
const Crate = ({ home }: { home: HomeState }) => (
  <>
    <path d="M582 338 H752 V350 H582 Z" fill="#7A4E2A" />
    {plantsIn('field').filter(isProduce).filter(id => inStock(home, id) > 0).slice(-CRATE.length).map((id, i) => <g key={id} transform={`translate(${CRATE[i][0] - 28} ${CRATE[i][1] - 28}) scale(0.56)`}>{PRODUCE_ART[id]}</g>)}
    <path d="M576 348 H758 L748 406 H586 Z" fill="#C98B4B" /><path d="M579 367 H755 M583 387 H751" stroke="#94582F" strokeWidth="4" /><path d="M592 348 V406 M742 348 V406" stroke="#B87A42" strokeWidth="12" />
  </>
);

/** Behind the vegetable beds: a greenhouse, a scarecrow and the crate with what the child has picked. */
const Field = ({ light, home }: { light: Light; home: HomeState }) => (
  <>
    <Outdoors light={light} />
    <path d="M0 420 Q400 396 800 420 V560 H0 Z" fill="#B98556" /><path d="M0 452 Q400 430 800 452 M0 500 Q400 480 800 500" fill="none" stroke="#A06F43" strokeWidth="7" />
    <path d="M30 350 V226 L122 164 L214 226 V350 Z" fill={light === 'night' ? '#FFE99A' : '#D9F4FF'} stroke="#FFF" strokeWidth="9" strokeLinejoin="round" />
    <path d="M52 346 q-10 -36 14 -50 q22 14 12 50 Z M164 346 q-12 -44 14 -62 q26 18 14 62 Z" fill="#7ED08A" /><path d="M30 226 H214 M76 196 V350 M168 196 V350 M122 164 V226" stroke="#FFF" strokeWidth="6" /><path d="M96 350 V256 h52 V350 Z" fill="#BDE8FF" stroke="#FFF" strokeWidth="7" /><circle cx="137" cy="306" r="4" fill="#94582F" />
    <path d="M490 220 V392 M424 268 H556" stroke="#94582F" strokeWidth="9" strokeLinecap="round" /><path d="M426 268 l-14 -9 M426 268 l-16 4 M426 268 l-10 14 M554 268 l14 -9 M554 268 l16 4 M554 268 l10 14" stroke="#F0C24A" strokeWidth="5" strokeLinecap="round" />
    <path d="M436 254 H544 V282 H524 V346 H456 V282 H436 Z" fill="#59BFEF" stroke="#59BFEF" strokeWidth="6" strokeLinejoin="round" /><path d="M470 306 h22 v22 h-22 Z" fill="#FFD75E" /><path d="M474 254 l16 14 l16 -14" fill="#F2566B" stroke="#F2566B" strokeWidth="6" strokeLinejoin="round" />
    <circle cx="490" cy="222" r="27" fill="#FCE0A8" /><path d="M448 204 H532 Q524 192 514 192 L506 160 H474 L466 192 Q456 192 448 204 Z" fill="#C98B4B" /><path d="M468 190 H512" stroke="#F2566B" strokeWidth="7" /><g fill="#3B2320"><circle cx="480" cy="219" r="3.4" /><circle cx="500" cy="219" r="3.4" /></g><path d="M487 226 h7 l-3.5 6 Z" fill="#F08A2C" /><path d="M478 235 q12 8 24 0" fill="none" stroke="#3B2320" strokeWidth="3" strokeLinecap="round" />
    <Crate home={home} />
  </>
);

/** A fridge and a stove with places for two pots, which are buttons over the picture. */
const Kitchen = ({ home }: { home: HomeState }) => (
  <>
    <Walls colour="#D3F2E7" floor="#E3B27A" plank="#CE995E" />
    <path d="M0 262 H800 V400 H0 Z" fill="#F3FBF8" /><path d={`M0 308 H800 M0 354 H800 ${Array.from({ length: 13 }, (_, i) => `M${i * 64 + 16} 262 V400`).join(' ')}`} stroke="#CBE7DE" strokeWidth="4" />
    <rect y="392" width="800" height="12" fill="#FFF" opacity="0.8" />
    <path d="M412 60 H652 V74 H412 Z" fill="#B87A42" /><path d="M432 74 v16 M632 74 v16" stroke="#94582F" strokeWidth="8" />
    <path d="M428 60 V26 h30 V60 Z" fill="#F2566B" /><path d="M424 18 h38 v12 h-38 Z" fill="#FFF" /><path d="M474 60 V34 h26 V60 Z" fill="#FFD75E" /><path d="M471 26 h32 v11 h-32 Z" fill="#94582F" />
    <path d="M524 36 h48 q-2 24 -14 24 h-20 q-12 0 -14 -24 Z" fill="#59BFEF" /><path d="M596 60 V40 h34 V60 Z" fill="#F08A5D" /><path d="M613 40 q-22 -4 -20 -24 q18 4 20 20 q4 -20 22 -20 q0 20 -22 24" fill="#5DB56F" />
    <path d="M672 128 h112 q10 0 10 10 V436 H662 V138 q0 -10 10 -10 Z" fill="#8FD3F5" /><path d="M662 232 H794" stroke="#5FB4E0" strokeWidth="6" /><path d="M680 172 v36 M680 256 v52" stroke="#FFF" strokeWidth="9" strokeLinecap="round" /><path d="M716 160 h36 v34 h-36 Z" fill="#FFF" /><path d="M724 184 l10 -14 l12 14 Z" fill="#7ED08A" /><circle cx="744" cy="168" r="4" fill="#FFC928" /><path d="M676 436 v8 M780 436 v8" stroke="#4B5E78" strokeWidth="12" />
    <rect x="392" y="296" width="262" height="140" rx="6" fill="#FFF7EA" /><path d="M380 280 H662 V300 H380 Z" fill="#C98B4B" />
    <rect x="410" y="334" width="226" height="86" rx="10" fill="#4B5E78" /><rect x="426" y="348" width="194" height="58" rx="8" fill="#2C3950" /><path d="M446 396 l34 -38 M468 396 l34 -38" stroke="#5E7391" strokeWidth="6" strokeLinecap="round" /><g fill="#F2566B"><circle cx="440" cy="317" r="8" /><circle cx="476" cy="317" r="8" /><circle cx="570" cy="317" r="8" /><circle cx="606" cy="317" r="8" /></g>
    <path d="M420 278 h88 M534 278 h88" stroke="#4B5E78" strokeWidth="9" strokeLinecap="round" />
    <g transform="translate(-18 142)"><Crate home={home} /></g>
  </>
);

/** Tika sits behind it; on it is what she eats. */
const Table = ({ meal, isMealtime }: { meal?: ReactNode; isMealtime: boolean }) => (
  <>
    <path d="M70 490 L58 556 M330 490 L342 556" stroke="#94582F" strokeWidth="14" strokeLinecap="round" /><ellipse cx="200" cy="482" rx="172" ry="34" fill="#94582F" /><ellipse cx="200" cy="474" rx="172" ry="34" fill="#C98B4B" />
    <ellipse cx="200" cy="474" rx="66" ry="15" fill="#FFF" /><ellipse cx="200" cy="474" rx="46" ry="9" fill="#E3EDFF" /><path d="M292 464 v18 M286 456 v8 q6 6 12 0 v-8" fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
    {meal ? (
      <>
        <g className="meal"><g transform="translate(162 398) scale(0.76)">{meal}</g></g>
        <g className="love" fill="#F2566B">{[[96, 330, 0.3], [276, 316, 0.38], [300, 372, 0.24]].map(([x, y, size]) => <g key={x} transform={`translate(${x} ${y}) scale(${size})`}><path d={HEART} /></g>)}</g>
      </>
    ) : isMealtime && <><path d="M160 446 h80 q-4 34 -40 34 t-40 -34 Z" fill="#59BFEF" /><ellipse cx="200" cy="446" rx="40" ry="9" fill="#FFF1D6" /><g fill="#F2566B"><circle cx="188" cy="445" r="5" /><circle cx="206" cy="448" r="5" /><circle cx="218" cy="443" r="4" /></g></>}
  </>
);

/** What stands in every room from the beginning. */
const base = (room: Room, light: Light, home: HomeState): ReactNode => {
  switch (room) {
    case 'living': return <Walls colour="#FFE9CC" floor="#D9A066" plank="#C48A50" />;
    case 'bedroom': return <Walls colour="#D5E6FF" floor="#C9A27A" plank="#B58D64" />;
    case 'garden': return <Garden light={light} />;
    case 'field': return <Field light={light} home={home} />;
    case 'kitchen': return <Kitchen home={home} />;
  }
};

/** What Tika has beside her. */
const Held = ({ doing }: { doing: Doing }) => {
  if (doing === 'garden') return <><path d="M322 380 h46 v36 h-46 Z" fill="#6C63FF" /><path d="M368 404 l26 -24" stroke="#6C63FF" strokeWidth="9" strokeLinecap="round" /><path d="M326 380 q18 -28 38 0" fill="none" stroke="#4338CA" strokeWidth="6" /><path className="water" d="M398 384 l4 9 M408 380 l5 12 M392 390 l2 8" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" /></>;
  return null;
};

interface Props {
  room: Room;
  home: HomeState;
  /** A thing from the shop the child is trying out. */
  preview?: string;
  now: Date;
  light: Light;
  tika: TikaNow;
  /** What Tika is eating in the kitchen at this moment. */
  meal?: ReactNode;
  outfit: Outfit;
  /** Buttons over the picture. */
  children?: ReactNode;
}

/** One room as it is right now: its things, the real time on the clocks, and Tika if she is there. */
export const HomeScene = ({ room, home, preview, now, light, tika, meal, outfit, children }: Props) => {
  const spotOf = (id: string) => HOME_ITEMS.find(i => i.id === id)!.spot;
  const isShown = (id: string) => (preview && spotOf(preview) === spotOf(id) ? id === preview : home.shown.includes(id));
  const things = Object.keys(HOME_ART).filter(id => spotOf(id).startsWith(room) && isShown(id));
  const isWall = (id: string) => spotOf(id).endsWith('-wall');
  const drawn = things.filter(id => !isWall(id));
  const bed = room !== 'bedroom' ? null : HOME_ART[things.find(id => id.startsWith('bed-')) ?? ''] ?? PILLOW;
  const time: Time = { hour: now.getHours(), minute: now.getMinutes() };
  const isAsleep = tika.doing === 'sleep';
  const isOutdoors = room === 'garden' || room === 'field';
  const isDark = isOutdoors ? light === 'night' : isAsleep;
  const isHere = tika.room === room;

  return (
    <div className={`home-scene scene-${room}`}>
      <svg viewBox="0 0 800 560" aria-hidden="true">
        {base(room, light, home)}
        {things.filter(isWall).map(id => <g key={id}>{HOME_ART[id].art}</g>)}
        {!isOutdoors && room !== 'kitchen' && <rect y="392" width="800" height="12" fill="#FFF" opacity="0.8" />}
        {room === 'living' && <><Window x={110} light={light} /><SmallClock x={404} y={112} r={72} time={time} frame="#4F46E5" /></>}
        {room === 'kitchen' && <><Window x={30} light={light} /><SmallClock x={302} y={122} r={62} time={time} frame="#F08A5D" /></>}
        {room === 'bedroom' && <><Window x={564} light={light} />{bed === PILLOW && PILLOW.art}</>}
        {drawn.map(id => <g key={id} className={id === preview ? 'trying' : ''}>{HOME_ART[id].art}</g>)}
        {room === 'living' && <Vase picked={home.picked} />}
        {room === 'bedroom' && (
          <>
            <path d="M386 370 h80 v80 h-80 Z" fill="#B87A42" /><path d="M380 362 h92 v14 h-92 Z" fill="#94582F" /><circle cx="426" cy="412" r="6" fill="#FFD75E" />
            <path d="M396 276 q-16 -16 4 -24 q10 -2 14 10 Z M456 276 q16 -16 -4 -24 q-10 -2 -14 10 Z M402 352 l-8 12 M450 352 l8 12" fill="#F2566B" stroke="#F2566B" strokeWidth="5" />
            <SmallClock x={426} y={312} r={50} time={time} frame="#F2566B" />
          </>
        )}
      </svg>
      {isHere && (
        <div className={`home-tika tika-${room} ${isAsleep ? 'asleep' : ''}`}>
          <Tika
            outfit={isAsleep ? { color: outfit.color, head: 'nightcap' } : tika.doing === 'read' ? { ...outfit, hold: 'book' } : { ...outfit, scene: undefined }}
            mood={isAsleep ? 'sleep' : meal ? 'happy' : 'idle'}
          />
        </div>
      )}
      <svg viewBox="0 0 800 560" aria-hidden="true">
        {room === 'kitchen' && <Table meal={meal} isMealtime={isHere && tika.doing === 'eat'} />}
        {isHere && !isAsleep && <Held doing={tika.doing} />}
        {bed?.front}
        {isDark && <rect width="800" height="560" fill="#1B1950" opacity="0.32" />}
        {/* In daylight a lamp only shines while it is being tried out */}
        {drawn.map(id => HOME_ART[id].glow && (isDark || light === 'evening' || light === 'night' || id === 'fireplace' || id === preview) && <g key={id}>{HOME_ART[id].glow}</g>)}
        {isHere && isAsleep && <g className="zzz" fill="#FFF" fontFamily="'Baloo 2', sans-serif" fontWeight="700"><text x="196" y="262" fontSize="30">z</text><text x="216" y="236" fontSize="40">z</text><text x="244" y="206" fontSize="52">Z</text></g>}
      </svg>
      {children}
    </div>
  );
};
