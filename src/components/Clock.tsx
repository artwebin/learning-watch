import { useEffect, useRef, useState } from 'react';
import {
  dragHourHand, dragMinuteHand, hourHandAngle, minuteHandAngle, pointerAngle, ROMAN, type Hand, type Time,
} from '../engine/clockMath';

interface ClockProps {
  time: Time;
  /** Makes the hands draggable; called on every step of a drag. */
  onChange?: (time: Time) => void;
  snapMinutes?: number;
  /** Called when a hand that was moved is let go. */
  onRelease?: (time: Time) => void;
  /** Only this hand can be moved; without it both can. */
  movable?: Hand;
  /** Makes the numbers on the face tappable. */
  onPick?: (number: number) => void;
  /** Shows 5, 10, 15 ... 60 around the face. */
  minuteRing?: boolean;
  /** Shows the afternoon hours 13, 14 ... 24 around the face. */
  hourRing?: boolean;
  /** The other hand fades. */
  focus?: Hand;
  /** Paints this many minutes, clockwise from the given one. Every full hour is a whole circle. */
  arc?: { from: number; minutes: number };
  /** Shows where a hand belongs. */
  ghost?: { hand: Hand; time: Time };
  /** This hand has fallen off. */
  hidden?: Hand;
  /** Number that lights up. */
  glow?: number;
  /** Roman numerals on the face. */
  roman?: boolean;
  /** Shown as in a mirror; only for reading, the hands can't be moved. */
  mirrored?: boolean;
}

const pointAt = (radius: number, degrees: number) => {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return { x: 150 + radius * Math.cos(radians), y: 150 + radius * Math.sin(radians) };
};

const TICKS = Array.from({ length: 60 }, (_, i) => {
  const isHour = i % 5 === 0;
  const from = pointAt(isHour ? 130 : 138, i * 6);
  const to = pointAt(142, i * 6);
  return (
    <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={isHour ? '#4338CA' : '#94A3B8'} strokeWidth={isHour ? 4 : 1.5} strokeLinecap="round" />
  );
});

/** Pointed hand, wider towards the tip, with a short tail behind the middle. */
const handShape = (length: number, width: number) => {
  const tip = 150 - length;
  const neck = tip + width * 2.2;
  return `M${150 - width * 0.45} 164 L${150 - width * 0.55} ${neck} L${150 - width * 1.25} ${neck} L150 ${tip - 2} L${150 + width * 1.25} ${neck} L${150 + width * 0.55} ${neck} L${150 + width * 0.45} 164 Z`;
};

const RING_WIDTH = 30;

/** A coloured ring with a number beside each hour. The first ring touches the face, the next goes around it. */
const Ring = ({ name, position, label }: { name: string; position: number; label: (hour: number) => number }) => (
  <g className={`ring ${name}`}>
    <circle cx="150" cy="150" r={148 + (position + 1) * RING_WIDTH} />
    {Array.from({ length: 12 }, (_, i) => {
      const { x, y } = pointAt(164 + position * RING_WIDTH, (i + 1) * 30);
      return (
        <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central">{label(i + 1)}</text>
      );
    })}
  </g>
);

const Numbers = ({ onPick, glow, roman }: Pick<ClockProps, 'onPick' | 'glow' | 'roman'>) =>
  Array.from({ length: 12 }, (_, i) => {
    const number = i + 1;
    const { x, y } = pointAt(110, number * 30);
    const pick = onPick && (() => onPick(number));
    return (
      <g
        key={number}
        className={`clock-number ${roman ? 'roman' : ''} ${pick ? 'pickable' : ''} ${glow === number ? 'glow' : ''}`}
        {...(pick && {
          role: 'button',
          tabIndex: 0,
          'aria-label': `Številka ${number}`,
          onClick: pick,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pick();
            }
          },
        })}
      >
        <circle cx={x} cy={y} r="25" />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central">{roman ? ROMAN[i] : number}</text>
      </g>
    );
  });

/** Painted slice of the face. Time beyond an hour lies over the whole circle and looks darker. */
const Arc = ({ from, minutes }: { from: number; minutes: number }) => {
  const circles = Math.floor(minutes / 60);
  const slice = minutes % 60;
  const a = pointAt(140, from * 6);
  const b = pointAt(140, (from + slice) * 6);
  return (
    <>
      {Array.from({ length: circles }, (_, i) => <circle key={i} className="clock-arc" cx="150" cy="150" r="140" />)}
      {slice > 0 && (
        <path className="clock-arc" d={`M150 150 L${a.x} ${a.y} A140 140 0 ${slice > 30 ? 1 : 0} 1 ${b.x} ${b.y} Z`} />
      )}
    </>
  );
};

export const Clock = ({
  time, onChange, snapMinutes = 5, onRelease, movable, onPick, minuteRing = false, hourRing = false, focus, arc, ghost, hidden, glow, roman, mirrored,
}: ClockProps) => {
  const [activeHand, setActiveHand] = useState<Hand | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<Hand | null>(null);
  const movedRef = useRef(false);
  const latest = useRef({ time, onChange, onRelease, snapMinutes });

  useEffect(() => {
    latest.current = { time, onChange, onRelease, snapMinutes };
  });

  useEffect(() => {
    const moveTo = (clientX: number, clientY: number) => {
      const { time, onChange, snapMinutes } = latest.current;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!handRef.current || !onChange || !rect) return;

      const angle = pointerAngle(
        clientX - (rect.left + rect.width / 2),
        clientY - (rect.top + rect.height / 2),
      );
      const next = handRef.current === 'minute'
        ? dragMinuteHand(time, angle, snapMinutes)
        : dragHourHand(time, angle);

      if (next.hour !== time.hour || next.minute !== time.minute) {
        latest.current.time = next; // several moves can arrive before the next render
        movedRef.current = true;
        onChange(next);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!handRef.current) return;
      e.preventDefault();
      moveTo(e.clientX, e.clientY);
    };

    // Separate touch events, because iOS Safari can swallow pointer events on SVG
    const handleTouchMove = (e: TouchEvent) => {
      if (!handRef.current || e.touches.length === 0) return;
      e.preventDefault();
      moveTo(e.touches[0].clientX, e.touches[0].clientY);
    };

    const release = () => {
      if (!handRef.current) return;
      handRef.current = null;
      if (movedRef.current) latest.current.onRelease?.(latest.current.time);
      setActiveHand(null);
    };

    const releaseEvents = ['pointerup', 'pointercancel', 'touchend', 'touchcancel'];
    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    releaseEvents.forEach(name => window.addEventListener(name, release));

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      releaseEvents.forEach(name => window.removeEventListener(name, release));
    };
  }, []);

  const canMove = (hand: Hand) => !mirrored && onChange !== undefined && (movable ?? hand) === hand;

  const grab = (hand: Hand) => (e: React.PointerEvent | React.TouchEvent) => {
    if (!canMove(hand)) return;
    if (e.type !== 'touchstart') e.preventDefault(); // no text selection while dragging
    if (handRef.current !== hand) movedRef.current = false; // a touch also arrives as a pointer
    handRef.current = hand;
    setActiveHand(hand);
  };

  const renderHand = (hand: Hand, angle: number, color: string, length: number, width: number) => (
    <g
      data-hand={hand}
      className={focus && focus !== hand ? 'hand-faded' : undefined}
      transform={`rotate(${angle} 150 150)`}
      onPointerDown={grab(hand)}
      onTouchStart={grab(hand)}
      style={{
        cursor: activeHand === hand ? 'grabbing' : 'grab',
        pointerEvents: canMove(hand) ? undefined : 'none',
      }}
    >
      {/* A white edge keeps the hands apart from each other and from the numbers */}
      <path className="hand" d={handShape(length, width)} fill={color} stroke="#FFF" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="150" cy="150" r={width * 1.3} fill={color} />
      {/* Invisible, larger area that is easier to grab */}
      <polygon
        points={`135,160 165,160 165,${130 - length} 135,${130 - length}`}
        fill="transparent"
      />
    </g>
  );

  const margin = (Number(minuteRing) + Number(hourRing)) * RING_WIDTH;
  const ghostAngle = ghost && (ghost.hand === 'minute' ? minuteHandAngle : hourHandAngle)(ghost.time);

  return (
    <div ref={containerRef} className={`clock ${mirrored ? 'mirrored' : ''}`}>
      <svg viewBox={`${-margin} ${-margin} ${300 + 2 * margin} ${300 + 2 * margin}`} width="100%" height="100%">
        {hourRing && <Ring name="hour-ring" position={minuteRing ? 1 : 0} label={hour => hour + 12} />}
        {minuteRing && <Ring name="minute-ring" position={0} label={hour => hour * 5} />}
        <circle cx="150" cy="150" r="145" fill="var(--clock-face)" stroke="var(--clock-border)" strokeWidth="10" />
        <circle cx="150" cy="150" r="149" fill="none" stroke="#1E1B4B" strokeOpacity="0.12" strokeWidth="2" />
        <circle cx="150" cy="150" r="88" fill="#EEF2FF" />
        {arc && arc.minutes > 0 && <Arc {...arc} />}
        {TICKS}
        <Numbers onPick={onPick} glow={glow} roman={roman} />
        {ghost && (
          <line
            className="hand-ghost"
            x1="150" y1="150" x2="150" y2={ghost.hand === 'minute' ? 54 : 88}
            stroke={`var(--${ghost.hand}-hand)`}
            transform={`rotate(${ghostAngle} 150 150)`}
          />
        )}
        {hidden !== 'minute' && renderHand('minute', minuteHandAngle(time), 'var(--minute-hand)', 98, 8)}
        {hidden !== 'hour' && renderHand('hour', hourHandAngle(time), 'var(--hour-hand)', 64, 10)}
        <circle cx="150" cy="150" r="7" fill="#312E81" /><circle cx="148" cy="148" r="2.2" fill="#FFF" opacity="0.7" />
      </svg>
    </div>
  );
};
