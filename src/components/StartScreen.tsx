import { useRef, useState } from 'react';
import {
  AVATARS, exportStore, importProfiles, MAX_NAME_LENGTH, nameTaken, type Profile, type ProfileStore,
} from '../lib/profiles';
import { daysCounted } from '../content';
import { stageNumber } from '../engine/gameEngine';
import { currentStreak, dayKey } from '../engine/progress';
import type { Chore } from '../engine/chores';
import type { Routine } from '../engine/routine';
import { promptInstall, useInstalled } from '../lib/install';
import { Icon } from './art/icons';
import { Scenery } from './art/Scenery';
import { InstallPanel } from './InstallPanel';
import { ParentPanel } from './ParentPanel';
import { Tika } from './Tika';
import { BigButton, Modal } from './ui';

interface Props {
  store: ProfileStore;
  onSelect: (id: string) => void;
  onCreate: (name: string, avatar: string) => void;
  onRemove: (id: string) => void;
  onImport: (store: ProfileStore) => void;
  onRoutineChange: (id: string, routine: Routine) => void;
  onChoresChange: (id: string, chores: Chore[] | null) => void;
}

const downloadBackup = (store: ProfileStore) => {
  const url = URL.createObjectURL(new Blob([exportStore(store)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ucenje-ure-${new Date().toLocaleDateString('sv')}.json`; // 2026-01-31
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const NewProfileForm = ({ store, onCreate, onCancel }: {
  store: ProfileStore; onCreate: Props['onCreate']; onCancel?: () => void;
}) => {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(() => {
    const used = store.profiles.map(p => p.avatar);
    return AVATARS.find(a => !used.includes(a)) ?? AVATARS[0];
  });
  const taken = nameTaken(store, name);

  return (
    <form
      className="profile-form"
      onSubmit={e => {
        e.preventDefault();
        if (name.trim() && !taken) onCreate(name, avatar);
      }}
    >
      <p id="avatar-label">Izberi svojo sličico in vpiši ime:</p>
      <div className="avatar-grid" role="group" aria-labelledby="avatar-label">
        {AVATARS.map(a => (
          <button
            type="button"
            key={a}
            className={`avatar-btn ${a === avatar ? 'selected' : ''}`}
            aria-pressed={a === avatar}
            onClick={() => setAvatar(a)}
          >
            {a}
          </button>
        ))}
      </div>
      <input
        type="text"
        className="name-input"
        value={name}
        onChange={e => setName(e.target.value)}
        maxLength={MAX_NAME_LENGTH}
        placeholder="Tvoje ime ..."
        aria-label="Ime"
        autoComplete="off"
        autoFocus
      />
      {taken && <p className="form-error" role="alert">To ime že obstaja. Izberi drugo ali dodaj še eno črko.</p>}
      <BigButton type="submit" variant="success" disabled={!name.trim() || taken}>Začni</BigButton>
      {onCancel && <button type="button" className="text-btn" onClick={onCancel}>← Nazaj</button>}
    </form>
  );
};

export const StartScreen = ({ store, onSelect, onCreate, onRemove, onImport, onRoutineChange, onChoresChange }: Props) => {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [toRemove, setToRemove] = useState<Profile | null>(null);
  const [message, setMessage] = useState('');
  const [panel, setPanel] = useState<'report' | 'install' | null>(null);
  const installed = useInstalled();
  const fileInput = useRef<HTMLInputElement>(null);

  const today = dayKey(new Date());
  const hasProfiles = store.profiles.length > 0;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text().catch(() => '');
    input.value = ''; // the same file can be chosen again
    const next = importProfiles(store, text);
    if (next) onImport(next);
    setMessage(next ? 'Kopija je naložena. ✅' : 'Ta datoteka ni kopija napredka. ⚠️');
  };

  if (toRemove) {
    return (
      <Modal label="Izbriši igralca" accent="var(--btn-fail)">
        <div className="modal-emoji">{toRemove.avatar}</div>
        <h1 className="task-title">Izbrišem: {toRemove.name}?</h1>
        <p>Izgubi se ves napredek (⭐ {toRemove.progress.score}). Tega ni mogoče razveljaviti.</p>
        <div className="button-row">
          <BigButton onClick={() => setToRemove(null)}>Prekliči</BigButton>
          <BigButton
            variant="fail"
            onClick={() => {
              onRemove(toRemove.id);
              setToRemove(null);
              setEditing(false);
            }}
          >
            Izbriši
          </BigButton>
        </div>
      </Modal>
    );
  }

  return (
    <div className="start-screen-overlay start">
      <Scenery theme="meadow" />
      <div className="start-content">
        <header className="start-hero">
          <Tika mood="happy" />
          <h1>Učenje ure</h1>
        </header>
        <div className="info-column start-profiles">

        {!hasProfiles || adding ? (
          <NewProfileForm store={store} onCreate={onCreate} onCancel={hasProfiles ? () => setAdding(false) : undefined} />
        ) : (
          <>
            <h2>{editing ? 'Koga želiš izbrisati?' : 'Kdo se bo učil?'}</h2>
            <div className="profile-grid">
              {store.profiles.map(p => (
                <button
                  type="button"
                  key={p.id}
                  className={`profile-card ${editing ? 'removable' : ''}`}
                  onClick={() => (editing ? setToRemove(p) : onSelect(p.id))}
                >
                  <span className="profile-avatar"><span>{p.avatar}</span><Tika outfit={p.outfit} /></span>
                  <span className="profile-name">{p.name}</span>
                  <span className="profile-score">
                    {editing ? '🗑️ Izbriši' : <><Icon name="star" /> {p.progress.score} · Stopnja {stageNumber(p.progress.maxUnlockedPhase)}</>}
                  </span>
                  {!editing && currentStreak(p.progress.days, today) > 1 && (
                    <span className="profile-score"><Icon name="flame" /> {daysCounted(currentStreak(p.progress.days, today))} zapored</span>
                  )}
                </button>
              ))}
              {!editing && (
                <button type="button" className="profile-card profile-add" onClick={() => setAdding(true)}>
                  <span className="profile-avatar profile-plus">+</span>
                  <span className="profile-name">Nov igralec</span>
                </button>
              )}
            </div>
          </>
        )}

        {!adding && (
          <div className="parent-tools">
            <span>Za starše:</span>
            {hasProfiles && <button type="button" className="text-btn" onClick={() => setPanel('report')}>Napredek, dan in opravila</button>}
            {hasProfiles && <button type="button" className="text-btn" onClick={() => downloadBackup(store)}>Shrani kopijo</button>}
            <button type="button" className="text-btn" onClick={() => fileInput.current?.click()}>Naloži kopijo</button>
            {hasProfiles && (
              <button type="button" className="text-btn" onClick={() => setEditing(!editing)}>
                {editing ? 'Končaj' : 'Izbriši igralca'}
              </button>
            )}
            {!installed && (
              <button type="button" className="text-btn" onClick={() => promptInstall() || setPanel('install')}>
                Namesti aplikacijo
              </button>
            )}
            <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={handleFile} />
          </div>
        )}
        {message && <p className="form-message" role="status">{message}</p>}
        </div>
      </div>

      {panel === 'report' && <ParentPanel profiles={store.profiles} onRoutineChange={onRoutineChange} onChoresChange={onChoresChange} onClose={() => setPanel(null)} />}
      {panel === 'install' && <InstallPanel onClose={() => setPanel(null)} />}
    </div>
  );
};
