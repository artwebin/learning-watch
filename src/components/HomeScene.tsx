import type { ReactNode } from 'react';
import { FLOWER_IDS, HOME_ITEMS, type Doing, type FlowerId, type Growth, type Light, type Room, type TikaNow } from '../engine/home';
import type { HomeState } from '../engine/progress';
import { hourHandAngle, minuteHandAngle, type Time } from '../engine/clockMath';
import type { Outfit } from '../engine/outfit';
import { FLOWER_ART, HOME_ART, PILLOW } from './homeArt';
import { Tika } from './Tika';

/** A thing from the shop on its own. */
export const ItemPicture = ({ id }: { id: string }) => {
  const { box, art, front, glow } = HOME_ART[id];
  return <svg className="item-picture" viewBox={box} aria-hidden="true">{art}{front}{glow}</svg>;
};

export const Flower = ({ flower, growth = 'bloom' }: { flower: FlowerId; growth?: Growth }) => (
  <svg className={`flower ${growth}`} viewBox="0 0 100 120" aria-hidden="true">
    {growth === 'sprout' ? (
      <path d="M50 112 V88 M50 92 q-20 0 -22 -18 q20 0 22 18 q2 -18 22 -20 q0 20 -22 20" fill="#5DB56F" stroke="#479E70" strokeWidth="5" strokeLinejoin="round" />
    ) : (
      <>
        <path d="M50 112 V50 M50 98 q-22 0 -26 -18 q22 -2 26 18 q4 -18 26 -18 q-2 18 -26 18" fill="#5DB56F" stroke="#479E70" strokeWidth="5" strokeLinejoin="round" />
        {growth === 'bloom' ? FLOWER_ART[flower] : <path d="M50 20 q20 22 0 40 q-20 -18 0 -40 Z M36 48 q4 16 14 16 t14 -16" fill="#8FD694" stroke="#479E70" strokeWidth="4" />}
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
  const kinds = FLOWER_IDS.filter(f => picked[f]).slice(-3);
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

const Garden = ({ light }: { light: Light }) => (
  <>
    <Sky light={light} id="garden-sky" />
    <rect width="800" height="560" fill="url(#garden-sky)" />
    {light === 'night'
      ? <><path d="M560 34 a34 34 0 1 0 32 50 a28 28 0 0 1 -32 -50 Z" fill="#FFF1B8" /><g fill="#FFF">{[[250, 50], [330, 96], [440, 40], [650, 60], [740, 40], [490, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g></>
      : <circle cx="540" cy="72" r="34" fill={light === 'evening' ? '#FF9A6B' : '#FFE066'} />}
    <path d="M0 290 Q200 210 420 270 T800 250 V400 H0 Z" fill="#A9DFA8" /><path d="M0 326 Q300 296 800 326 V560 H0 Z" fill="#7FCB86" />
    <path d="M30 334 V190 H184 V334 Z" fill="#FFE3B8" /><path d="M14 198 L107 104 L200 198" fill="#E0647C" stroke="#E0647C" strokeWidth="16" strokeLinejoin="round" />
    <path d="M78 334 V262 a28 28 0 0 1 56 0 V334 Z" fill="#94582F" /><circle cx="122" cy="296" r="4" fill="#FFD75E" /><circle cx="107" cy="172" r="21" fill="#FFF" /><circle cx="107" cy="172" r="15" fill={light === 'night' ? '#FFE99A' : '#BDE8FF'} />
  </>
);

/** What stands in every room from the beginning. */
const base = (room: Room, light: Light): ReactNode => {
  switch (room) {
    case 'living': return <Walls colour="#FFE9CC" floor="#D9A066" plank="#C48A50" />;
    case 'bedroom': return <Walls colour="#D5E6FF" floor="#C9A27A" plank="#B58D64" />;
    case 'garden': return <Garden light={light} />;
  }
};

/** What Tika has beside her. */
const Held = ({ doing }: { doing: Doing }) => {
  if (doing === 'eat') return <><ellipse cx="520" cy="528" rx="50" ry="10" fill="#1E1B4B" opacity="0.12" /><path d="M480 494 h80 q-4 36 -40 36 t-40 -36 Z" fill="#59BFEF" /><ellipse cx="520" cy="494" rx="40" ry="9" fill="#FFF1D6" /><g fill="#F2566B"><circle cx="508" cy="493" r="5" /><circle cx="526" cy="496" r="5" /><circle cx="538" cy="491" r="4" /></g></>;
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
  outfit: Outfit;
  /** Buttons over the picture. */
  children?: ReactNode;
}

/** One room as it is right now: its things, the real time on the clocks, and Tika if she is there. */
export const HomeScene = ({ room, home, preview, now, light, tika, outfit, children }: Props) => {
  const spotOf = (id: string) => HOME_ITEMS.find(i => i.id === id)!.spot;
  const isShown = (id: string) => (preview && spotOf(preview) === spotOf(id) ? id === preview : home.shown.includes(id));
  const things = Object.keys(HOME_ART).filter(id => spotOf(id).startsWith(room) && isShown(id));
  const isWall = (id: string) => spotOf(id).endsWith('-wall');
  const drawn = things.filter(id => !isWall(id));
  const bed = room !== 'bedroom' ? null : HOME_ART[things.find(id => id.startsWith('bed-')) ?? ''] ?? PILLOW;
  const time: Time = { hour: now.getHours(), minute: now.getMinutes() };
  const isAsleep = tika.doing === 'sleep';
  const isDark = room === 'garden' ? light === 'night' : isAsleep;
  const isHere = tika.room === room;

  return (
    <div className={`home-scene scene-${room}`}>
      <svg viewBox="0 0 800 560" aria-hidden="true">
        {base(room, light)}
        {things.filter(isWall).map(id => <g key={id}>{HOME_ART[id].art}</g>)}
        {room !== 'garden' && <rect y="392" width="800" height="12" fill="#FFF" opacity="0.8" />}
        {room === 'living' && <><Window x={110} light={light} /><SmallClock x={404} y={112} r={72} time={time} frame="#4F46E5" /></>}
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
            mood={isAsleep ? 'sleep' : 'idle'}
          />
        </div>
      )}
      <svg viewBox="0 0 800 560" aria-hidden="true">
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
