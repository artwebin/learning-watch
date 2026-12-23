import { formatDigital } from '../engine/gameEngine';
import { DAY_EVENTS, eventTime, isTimeOfDay, type EventId, type Routine } from '../engine/routine';

export const RoutineEditor = ({ routine, onChange }: { routine: Routine; onChange: (routine: Routine) => void }) => {
  const setTime = (id: EventId, value: string) => {
    const [hour, minute] = value.split(':').map(Number);
    if (isTimeOfDay({ hour, minute })) onChange({ ...routine, [id]: { hour, minute } }); // empty while typing
  };

  const toggle = (id: EventId, on: boolean) => {
    const next = { ...routine };
    if (on) delete next[id];
    else next[id] = null;
    onChange(next);
  };

  return (
    <>
      <p>
        Nekatere naloge so iz otrokovega dneva, na primer »Čas je za zajtrk!«. Vpiši prave ure, da bo otrok vadil
        na svojem dnevu. Česar ne potrebuješ, izklopi.
      </p>
      <ul className="routine-list">
        {DAY_EVENTS.map(({ id, emoji, label }) => {
          const time = eventTime(routine, id);
          return (
            <li key={id}>
              <label className="routine-name">
                <input type="checkbox" checked={time !== null} onChange={e => toggle(id, e.target.checked)} />
                <span aria-hidden="true">{emoji}</span> {label}
              </label>
              {time && (
                <input
                  type="time"
                  // Not controlled: a half-typed time must not jump back
                  defaultValue={formatDigital(time)}
                  onChange={e => setTime(id, e.target.value)}
                  aria-label={`Ura: ${label}`}
                />
              )}
            </li>
          );
        })}
      </ul>
      <p>Naloga se pojavi na stopnji, ki ustreza uri: 8:00 pri polnih urah, 7:15 pri četrtinkah. Spremembe se shranijo sproti.</p>
    </>
  );
};
