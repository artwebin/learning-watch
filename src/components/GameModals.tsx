import { BADGES, daysCounted, PLACES, starsText } from '../content';
import { MISSION_STARS } from '../engine/mission';
import { stageNumber } from '../engine/gameEngine';
import { wear, type Gear, type Outfit } from '../engine/outfit';
import { currentStreak, DAILY_GOAL, dayKey, isPhaseFinished } from '../engine/progress';
import {
  ALBUM, ALBUM_SIZE, albumStickers, STARS_PER_STICKER, STREAK_STICKERS, type Reward, type Sticker,
} from '../engine/rewards';
import type { Profile } from '../lib/profiles';
import { Icon } from './art/icons';
import { IslandArt } from './art/IslandArt';
import { Scenery } from './art/Scenery';
import { TikaScene } from './Tika';
import { BigButton, HubScreen, Modal, Panel } from './ui';

interface CloseProps {
  onClose: () => void;
}

/** Everything won with one answer, together in one window. */
export const RewardModal = ({ reward, outfit, onOutfitChange, onClose }: CloseProps & {
  reward: Reward; outfit: Outfit; onOutfitChange: (outfit: Outfit) => void;
}) => (
  <Modal label="Nagrada" onTop>
    <h1 className="task-title">ČESTITKE! 🎉</h1>
    {reward.phase && (
      <p>
        Odklenjena je nova stopnja:
        <span className="modal-highlight">{stageNumber(reward.phase)}. {PLACES[reward.phase].name}</span>
        <IslandArt phase={reward.phase} className="reward-island" />
      </p>
    )}
    {reward.stickers.length > 0 && (
      <div className="new-stickers">
        {reward.stickers.map(sticker => (
          <figure key={sticker.name}>
            <span className="new-sticker" aria-hidden="true">{sticker.emoji}</span>
            <figcaption>Nova sličica: <strong>{sticker.name}</strong></figcaption>
          </figure>
        ))}
      </div>
    )}
    {reward.gear.length > 0 && <NewGear gear={reward.gear} outfit={outfit} onOutfitChange={onOutfitChange} />}
    {reward.home && <p>🏡 Prvih 13 stopenj je opravljenih! Odprta je <strong>Tikina hišica</strong>, ki jo lahko opremiš s svojimi zvezdicami.</p>}
    {reward.mission && <p>🦉 Tikina naloga dneva je opravljena! Zanjo dobiš še <strong>{starsText(MISSION_STARS)}</strong>.</p>}
    {reward.streak && (
      <p>
        🔥 Današnji cilj je dosežen!
        {reward.streak > 1 && <><br />Vadiš že <strong>{daysCounted(reward.streak)} zapored</strong>.</>}
      </p>
    )}
    <BigButton variant="success" onClick={onClose}>Nadaljuj</BigButton>
  </Modal>
);

/** Tika already wears the new things in the picture; one tap and she really does. */
const NewGear = ({ gear, outfit, onOutfitChange }: {
  gear: Gear[]; outfit: Outfit; onOutfitChange: (outfit: Outfit) => void;
}) => {
  const dressed = gear.reduce(wear, outfit);
  const isWorn = gear.every(g => dressed[g.slot] === outfit[g.slot]);
  return (
    <figure className="new-gear">
      <TikaScene outfit={dressed} mood="happy" />
      <figcaption>Novo za Tiko: <strong>{gear.map(g => g.name).join(', ')}</strong>!</figcaption>
      <button type="button" className="help-btn" disabled={isWorn} onClick={() => onOutfitChange(dressed)}>
        {isWorn ? 'Tika že nosi ✅' : 'Tika naj to nosi! 👒'}
      </button>
    </figure>
  );
};

const StickerSlot = ({ sticker, owned, hint }: { sticker: Sticker; owned: boolean; hint?: string }) => (
  <li className={`sticker ${owned ? 'owned' : ''}`} title={owned ? sticker.name : hint}>
    <span className="sticker-picture" aria-hidden="true">{owned ? sticker.emoji : '?'}</span>
    <span className="sticker-name">{owned ? sticker.name : hint ?? <span className="visually-hidden">še zaprta</span>}</span>
  </li>
);

export const Rewards = ({ profile }: { profile: Profile }) => {
  const { progress } = profile;
  const today = dayKey(new Date());
  const doneToday = progress.days[today] ?? 0;
  const owned = new Set(albumStickers(profile.id, progress.score));
  const toNext = progress.score % STARS_PER_STICKER;

  return (
    <>
      <Scenery theme="castle" />
      <HubScreen title="Moje nagrade" className="rewards">
        <section className="reward-card">
          <h2><Icon name="flame" />Dnevi zapored</h2>
          <dl className="stat-row">
            <div><dt>Danes</dt><dd>{doneToday >= DAILY_GOAL ? <Icon name="check" /> : `${doneToday} / ${DAILY_GOAL}`}</dd></div>
            <div><dt>Zdaj zapored</dt><dd>{daysCounted(currentStreak(progress.days, today))}</dd></div>
            <div><dt>Moj rekord</dt><dd>{daysCounted(progress.bestStreak)}</dd></div>
          </dl>
          <p>Dan šteje, ko zbereš {DAILY_GOAL} pravilnih odgovorov. Za več dni zapored dobiš posebne sličice:</p>
          <ul className="sticker-grid">
            {STREAK_STICKERS.map(s => (
              <StickerSlot key={s.days} sticker={s} owned={progress.bestStreak >= s.days} hint={daysCounted(s.days)} />
            ))}
          </ul>
        </section>

        <section className="reward-card album">
          <h2><Icon name="star" />Album: {owned.size} / {ALBUM_SIZE}</h2>
          {owned.size === ALBUM_SIZE ? <p>Album je poln. Neverjetno! 🎉</p> : (
            <>
              <p>Vsakih {STARS_PER_STICKER} zvezdic dobiš novo sličico. Do naslednje: {toNext} / {STARS_PER_STICKER} ⭐</p>
              <span className="track" aria-hidden="true"><span style={{ width: `${(toNext / STARS_PER_STICKER) * 100}%` }} /></span>
            </>
          )}
          {ALBUM.map(({ title, stickers }) => (
            <section key={title}>
              <h3>{title}</h3>
              <ul className="sticker-grid">
                {stickers.map(s => <StickerSlot key={s.name} sticker={s} owned={owned.has(s)} />)}
              </ul>
            </section>
          ))}
        </section>

        <section className="reward-card">
          <h2><Icon name="rewards" />Značke</h2>
          <p>⚡ Rekord na Dirkališču: <strong>{progress.speedrunHighscore}</strong></p>
          <ul className="medals">
            {BADGES.map(({ phase, title }) => {
              const earned = isPhaseFinished(progress, phase);
              return (
                <li key={phase} className={earned ? 'earned' : ''}>
                  <span className="medal"><IslandArt phase={phase} />{!earned && <Icon name="lock" />}</span>
                  <strong>{title}</strong>
                  <span>Stopnja {stageNumber(phase)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </HubScreen>
    </>
  );
};

export const LegendPanel = ({ onClose }: CloseProps) => (
  <Panel title="❓ Navodila" onClose={onClose}>
    <h3>Zlata pravila ure</h3>
    <ul>
      <li><strong className="legend-hour">Rdeči kazalec</strong> vedno kaže <strong>ure</strong>.</li>
      <li><strong className="legend-minute">Zeleni kazalec</strong> vedno kaže <strong>minute</strong>.</li>
      <li>Za popoldanske ure prištej 12: 3 popoldne je 15:00. Vidiš jih na rdečem krogu, ki ga vklopi gumb »24h«.</li>
      <li>Ko premikaš zeleni kazalec, se počasi premika tudi rdeči, tako kot na pravi uri.</li>
    </ul>

    <h3>Ikone</h3>
    <ul className="plain-list">
      <li>🦉 <strong>Pomoč:</strong> Tika te vodi korak za korakom do odgovora. Naloga se pozneje vrne, da jo poskusiš še brez pomoči.</li>
      <li><Icon name="map" className="inline-icon" /> <strong>Zemljevid:</strong> Izberi otok, igraj ali ponovi lekcijo.</li>
      <li><Icon name="wardrobe" className="inline-icon" /> <strong>Tikina omara:</strong> Nova oblačila dobiš z zvezdicami, za opravljene stopnje, dneve zapored, igre, opravila in koledar.</li>
      <li><Icon name="day" className="inline-icon" /> <strong>Moj dan:</strong> Prava ura, odštevalnik, opravila in koledar.</li>
      <li><Icon name="playground" className="inline-icon" /> <strong>Igrišče:</strong> Igre z uro. Kjer je zvezdica, jo dobiš za vsako nalogo, rešeno v prvem poskusu. Vsak dan te čaka še Tikina naloga dneva.</li>
      <li><Icon name="star" className="inline-icon" /> <strong>Zvezdice:</strong> Dobiš jih za naloge na zemljevidu, igre na Igrišču in opravila. Več kot vadiš, več jih imaš!</li>
      <li><Icon name="rewards" className="inline-icon" /> <strong>Nagrade:</strong> Tu so tvoje sličice in značke. Sličico dobiš za vsakih 10 zvezdic, značko za vsako opravljeno stopnjo.</li>
      <li><Icon name="flame" className="inline-icon" /> <strong>Dnevi zapored:</strong> Vsak dan zberi 5 pravilnih odgovorov.</li>
      <li><Icon name="read" className="inline-icon" /> <strong>Branje:</strong> Naloge ti lahko preberemo na glas. Vklopiš ga zgoraj v meniju.</li>
      <li><Icon name="sound" className="inline-icon" /> <strong>Zvok:</strong> S tem gumbom utišaš vse, tudi branje.</li>
      <li>🔁 <strong>Ponovimo:</strong> Naloga, ki prej ni uspela. Ko jo rešiš v prvem poskusu, se ne vrne več.</li>
      <li>
        <Icon name="swap" className="inline-icon" />{' '}
        <strong>Zamenjaj igralca:</strong> Na zemljevidu tapni svoje ime. Tvoj napredek ostane shranjen na tej napravi.
      </li>
    </ul>

    <h3>Kako napredovati?</h3>
    <p>
      Za naslednjo stopnjo zbiraj <strong>pravilne odgovore</strong> na svoji najvišji stopnji. Koliko jih
      še potrebuješ, kaže vrstica na vrhu naloge. Napačen odgovor ti ne vzame ničesar. Če se zmotiš dvakrat, ti Tika pomaga do odgovora.
    </p>

    <h3>Vadba nižjih stopenj 🔁</h3>
    <p>
      Kadar koli se lahko vrneš na nižjo stopnjo: izberi jo na <strong>zemljevidu</strong>.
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
