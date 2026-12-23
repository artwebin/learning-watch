import { BADGES, PHASE_HINTS } from '../content';
import { EXACT_PHASE, formatDigital, formatTime, stageNumber, type Phase, type Task } from '../engine/gameEngine';
import { isPhaseFinished, type Progress } from '../engine/progress';
import { spokenTime } from '../engine/slovenianTime';
import { Clock } from './Clock';
import { BigButton, Modal, Panel, SwitchPlayerIcon } from './ui';

interface CloseProps {
  onClose: () => void;
}

export const LevelUpModal = ({ phase, onClose }: CloseProps & { phase: Phase }) => (
  <Modal label="Nova stopnja">
    <h1 className="task-title">ČESTITKE! 🎉</h1>
    <p>
      Odlično ti gre! Odklenjena je nova stopnja:
      <span className="modal-highlight">Stopnja {stageNumber(phase)}</span>
    </p>
    <BigButton variant="success" onClick={onClose}>Nadaljuj</BigButton>
  </Modal>
);

export const PhaseIntroModal = ({ phase, onClose }: CloseProps & { phase: Phase }) => (
  <Modal label={`Stopnja ${stageNumber(phase)}`}>
    <div className="modal-emoji">🎓</div>
    <h1 className="task-title">Stopnja {stageNumber(phase)}</h1>
    <p>{PHASE_HINTS[phase]}</p>
    <BigButton onClick={onClose}>Razumem, gremo!</BigButton>
  </Modal>
);

export const HintModal = ({ task, showSolution, onClose }: CloseProps & { task: Task; showSolution: boolean }) => (
  <Modal label="Namig" accent="var(--btn-idle)">
    <h1 className="task-title">{showSolution ? 'Joj, ni čisto prav! 🕒' : 'Potrebuješ pomoč? 💡'}</h1>
    {showSolution && (
      <>
        <div className="solution-time">
          {task.kind === 6 ? formatDigital(task.target) : formatTime(task.target)}
          <span className="solution-words">{spokenTime(task.target)}</span>
        </div>
        <div className="solution-clock"><Clock time={task.target} minuteRing={task.kind === EXACT_PHASE} /></div>
      </>
    )}
    <p>{PHASE_HINTS[task.kind]}</p>
    <BigButton onClick={onClose}>Razumem!</BigButton>
  </Modal>
);

export const BadgesPanel = ({ progress, onClose }: CloseProps & { progress: Progress }) => (
  <Panel wide title="🏆 Moje značke" note="🏅 Za vsako opravljeno stopnjo dobiš novo značko!" onClose={onClose}>
    <div className="record">⚡ Speedrun rekord: <strong>{progress.speedrunHighscore} točk</strong></div>
    <div className="badges-grid">
      {BADGES.map(badge => {
        const earned = isPhaseFinished(progress, badge.phase);
        return (
          <div key={badge.phase} className={`badge-card ${earned ? 'earned' : ''}`}>
            <div className="badge-emoji">{earned ? badge.emoji : '🔒'}</div>
            <div className="badge-title">{badge.title}</div>
            <div className="badge-phase">Stopnja {stageNumber(badge.phase)}</div>
          </div>
        );
      })}
    </div>
  </Panel>
);

export const LegendPanel = ({ onClose }: CloseProps) => (
  <Panel title="❓ Navodila" onClose={onClose}>
    <h3>Zlata pravila ure</h3>
    <ul>
      <li><strong className="legend-hour">Rdeči kazalec</strong> vedno kaže <strong>ure</strong>.</li>
      <li><strong className="legend-minute">Zeleni kazalec</strong> vedno kaže <strong>minute</strong>.</li>
      <li>Ko premikaš zeleni kazalec, se počasi premika tudi rdeči, tako kot na pravi uri.</li>
    </ul>

    <h3>Ikone</h3>
    <ul className="plain-list">
      <li>⭐ <strong>Zvezdice:</strong> Število vseh pravilnih odgovorov. Več kot rešiš, več jih imaš!</li>
      <li>🏆 <strong>Značke:</strong> Za vsako opravljeno stopnjo dobiš novo zlato značko.</li>
      <li>🗣️ <strong>Branje:</strong> Naloge ti lahko preberemo na glas. Vklopiš ga zgoraj v meniju.</li>
      <li>🔊 <strong>Zvok:</strong> S tem gumbom utišaš vse, tudi branje.</li>
      <li>🔁 <strong>Ponovimo:</strong> Naloga, ki prej ni uspela. Ko jo rešiš v prvem poskusu, se ne vrne več.</li>
      <li>
        <span className="inline-icon"><SwitchPlayerIcon size={16} /></span>{' '}
        <strong>Zamenjaj igralca:</strong> Tvoj napredek ostane shranjen na tej napravi.
      </li>
    </ul>

    <h3>Kako napredovati?</h3>
    <p>
      Za naslednjo stopnjo zbiraj <strong>pravilne odgovore</strong> na svoji najvišji stopnji. Koliko jih
      potrebuješ, piše pod gumbom Preveri. Napačen odgovor ti ne vzame ničesar. Če se zmotiš 3-krat zapored, ti pokažemo rešitev in dobiš novo nalogo.
    </p>

    <h3>Vadba nižjih stopenj 🔁</h3>
    <p>
      Kadar koli se lahko vrneš na nižjo stopnjo: izberi jo v <strong>spustnem meniju s stopnjo</strong>.
      Tvoj napredek se ne bo izgubil.
    </p>
    <BigButton onClick={onClose}>Razumem</BigButton>
  </Panel>
);

export const SpeedrunStartModal = ({ highscore, onStart, onExit }: {
  highscore: number; onStart: () => void; onExit: () => void;
}) => (
  <Modal label="Speedrun izziv">
    <div className="modal-emoji">⚡</div>
    <h1 className="task-title">SPEEDRUN IZZIV</h1>
    <p>
      Imaš točno 60 sekund časa!<br />
      Reši čim več mešanih nalog in podri svoj rekord.<br /><br />
      Trenutni rekord: <strong>{highscore}</strong>
    </p>
    <div className="button-row">
      <BigButton onClick={onExit}>Nazaj</BigButton>
      <BigButton variant="success" onClick={onStart}>Start!</BigButton>
    </div>
  </Modal>
);

export const SpeedrunEndModal = ({ score, isRecord, onRepeat, onExit }: {
  score: number; isRecord: boolean; onRepeat: () => void; onExit: () => void;
}) => (
  <Modal label="Konec časa" accent="var(--btn-success)">
    <div className="modal-emoji">⏰</div>
    <h1 className="task-title">Konec časa!</h1>
    <p>Pravilni odgovori: <span className="modal-highlight">{score}</span></p>
    {isRecord && <div className="new-record">🎉 NOV REKORD! 🎉</div>}
    <div className="button-row">
      <BigButton onClick={onExit}>Konec</BigButton>
      <BigButton variant="success" onClick={onRepeat}>Ponovi</BigButton>
    </div>
  </Modal>
);

export const VoiceHelpPanel = ({ onClose }: CloseProps) => (
  <Panel title="🗣️ Glasno branje" note="Ta naprava še nima slovenskega glasu." onClose={onClose}>
    <p>Za starše: glas je del naprave ali brskalnika, zato ga je treba enkrat dodati.</p>
    <ul>
      <li><strong>Windows:</strong> najlažje je odpreti aplikacijo v brskalniku Edge, ki ima slovenski glas. Sicer ga poišči v nastavitvah pod »Čas in jezik« → »Govor«.</li>
      <li><strong>Android:</strong> v nastavitvah poišči »Pretvorba besedila v govor« in prenesi slovenščino.</li>
      <li><strong>iPhone in iPad:</strong> v nastavitvah pod »Dostopnost« poišči glasove za branje vsebine in dodaj slovenščino.</li>
    </ul>
    <p>Nato aplikacijo znova odpri.</p>
    <BigButton onClick={onClose}>Razumem</BigButton>
  </Panel>
);
