import { useEffect, useRef, useState } from 'react';
import {
  dragHourHand, dragMinuteHand, hourHandAngle, minuteHandAngle, pointerAngle, type Time,
} from '../engine/clockMath';

type Hand = 'hour' | 'minute';

interface ClockProps {
  time: Time;
  /** Makes the hands draggable; called on every step of a drag. */
  onChange?: (time: Time) => void;
  snapMinutes?: number;
  /** Shows 5, 10, 15 ... 60 around the face. */
  minuteRing?: boolean;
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
    <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#333" strokeWidth={isHour ? 3 : 1} />
  );
});

const NUMBERS = Array.from({ length: 12 }, (_, i) => {
  const { x, y } = pointAt(110, (i + 1) * 30);
  return (
    <text key={i} x={x} y={y} className="clock-number" textAnchor="middle" dominantBaseline="central">
      {i + 1}
    </text>
  );
});

const MINUTE_RING = (
  <g className="minute-ring">
    <circle cx="150" cy="150" r="178" />
    {Array.from({ length: 12 }, (_, i) => {
      const { x, y } = pointAt(164, (i + 1) * 30);
      return (
        <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central">{(i + 1) * 5}</text>
      );
    })}
  </g>
);

export const Clock = ({ time, onChange, snapMinutes = 5, minuteRing = false }: ClockProps) => {
  const [activeHand, setActiveHand] = useState<Hand | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<Hand | null>(null);
  const latest = useRef({ time, onChange, snapMinutes });

  useEffect(() => {
    latest.current = { time, onChange, snapMinutes };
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
      handRef.current = null;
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

  const grab = (hand: Hand) => (e: React.PointerEvent | React.TouchEvent) => {
    if (!onChange) return;
    if (e.type !== 'touchstart') e.preventDefault(); // no text selection while dragging
    handRef.current = hand;
    setActiveHand(hand);
  };

  const renderHand = (hand: Hand, angle: number, color: string, length: number, width: number) => (
    <g
      data-hand={hand}
      transform={`rotate(${angle} 150 150)`}
      onPointerDown={grab(hand)}
      onTouchStart={grab(hand)}
      style={{ cursor: onChange ? (activeHand === hand ? 'grabbing' : 'grab') : 'default' }}
    >
      <line x1="150" y1="150" x2="150" y2={150 - length} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <circle cx="150" cy="150" r={width * 1.5} fill={color} />
      {/* Invisible, larger area that is easier to grab */}
      <polygon
        points={`135,160 165,160 165,${130 - length} 135,${130 - length}`}
        fill="transparent"
      />
    </g>
  );

  return (
    <div ref={containerRef} className="clock">
      <svg viewBox={minuteRing ? '-30 -30 360 360' : '0 0 300 300'} width="100%" height="100%">
        {minuteRing && MINUTE_RING}
        <circle cx="150" cy="150" r="145" fill="var(--clock-face)" stroke="var(--clock-border)" strokeWidth="10" />
        {TICKS}
        {NUMBERS}
        {renderHand('minute', minuteHandAngle(time), 'var(--minute-hand)', 110, 6)}
        {renderHand('hour', hourHandAngle(time), 'var(--hour-hand)', 70, 8)}
        <circle cx="150" cy="150" r="8" fill="#333" />
      </svg>
    </div>
  );
};
