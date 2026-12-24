import { useState } from 'react';
import { CHORE_EMOJI, MAX_CHORE_LABEL, MAX_CHORES, USUAL_CHORES, type Chore, type ChoreTime } from '../engine/chores';

const LISTS: { when: ChoreTime; title: string }[] = [
  { when: 'morning', title: '🌅 Zjutraj' },
  { when: 'evening', title: '🌙 Zvečer' },
];

/** The parents decide what is on the two lists; null brings the usual ones back. */
export const ChoreEditor = ({ chores, onChange }: { chores: Chore[] | null; onChange: (chores: Chore[] | null) => void }) => {
  const list = chores ?? [...USUAL_CHORES];
  return (
    <>
      <p>
        Otrok opravila odkljuka v »Moj dan«. Za vsak opravljen seznam dobi zvezdico, največ dve na dan. Večerni seznam
        se odpre ob 15. uri. Spremembe se shranijo sproti.
      </p>
      {LISTS.map(({ when, title }) => {
        const items = list.filter(c => c.when === when);
        return (
          <section key={when}>
            <h3>{title}</h3>
            <ul className="routine-list">
              {items.map(chore => (
                <li key={chore.id}>
                  <span className="routine-name"><span aria-hidden="true">{chore.emoji}</span> {chore.label}</span>
                  <button type="button" className="panel-close" onClick={() => onChange(list.filter(c => c !== chore))} aria-label={`Odstrani: ${chore.label}`}>✖️</button>
                </li>
              ))}
            </ul>
            {items.length < MAX_CHORES && (
              <NewChore onAdd={(emoji, label) => onChange([...list, { id: `own-${Date.now().toString(36)}`, emoji, label, when }])} />
            )}
          </section>
        );
      })}
      {chores && <button type="button" className="usual-btn" onClick={() => onChange(null)}>Vrni običajni seznam</button>}
    </>
  );
};

const NewChore = ({ onAdd }: { onAdd: (emoji: string, label: string) => void }) => {
  const [emoji, setEmoji] = useState(CHORE_EMOJI[0]);
  const [label, setLabel] = useState('');
  return (
    <form
      className="new-chore"
      onSubmit={e => {
        e.preventDefault();
        if (!label.trim()) return;
        onAdd(emoji, label.trim());
        setLabel('');
      }}
    >
      <select value={emoji} onChange={e => setEmoji(e.target.value)} aria-label="Sličica">
        {CHORE_EMOJI.map(e => <option key={e}>{e}</option>)}
      </select>
      <input type="text" value={label} onChange={e => setLabel(e.target.value)} maxLength={MAX_CHORE_LABEL} placeholder="Novo opravilo ..." aria-label="Novo opravilo" autoComplete="off" />
      <button type="submit" disabled={!label.trim()}>Dodaj</button>
    </form>
  );
};
