import { useRef, useState } from 'react';
import { audio } from '../engine/audioEngine';
import { FIRST_JOURNEY, formatTime } from '../engine/gameEngine';
import {
  buyItem, growth, HOME_ITEMS, isAlarmSet, isHomeOpen, isProduce, itemsIn, lightAt, pickFlower, PLANTS, plantsIn, PLOT_BEDS, plotOf, ROOMS, SEED_PRICE, sowSeed,
  stagesDone, tikaNow, timeOf, toggleItem, wallet, willBloom, type PlantId, type HomeItem, type Room,
} from '../engine/home';
import { dayKey, type Progress } from '../engine/progress';
import { durationText, spokenTime } from '../engine/slovenianTime';
import { useNow } from '../hooks/useNow';
import type { Profile } from '../lib/profiles';
import { Icon } from './art/icons';
import { Scenery } from './art/Scenery';
import { TikaSays } from './GuidePanel';
import { Flower, HomeScene, ItemPicture, SeedPicture } from './HomeScene';
import { AlarmScreen, BloomScreen } from './HomeTasks';
import { BigButton, HubScreen } from './ui';

type Update = (progress: Progress) => Progress;

interface Props {
  profile: Profile;
  onSay: (text: string) => void;
  /** Saves something that wins nothing. */
  onChange: (update: Update) => void;
  /** Saves a solved task; the celebration waits for onRoundEnd. */
  onPlay: (update: Update) => void;
  onRoundEnd: () => void;
  onMap: () => void;
}

const ROOM_NAMES: Record<Room, string> = { living: 'Dnevna soba', bedroom: 'Spalnica', garden: 'Vrt', field: 'Njiva' };

/** The child is setting the alarm, or working out when the flower in this bed blooms. */
type OpenTask = 'alarm' | number | null;

/** Tika's house: the child furnishes it with stars, and everything in it follows the real time. */
export const Home = (props: Props) =>
  isHomeOpen(props.profile.progress) ? <OpenHome {...props} /> : <ClosedHome {...props} />;

const ClosedHome = ({ profile, onMap }: Props) => {
  const done = stagesDone(profile.progress);
  return (
    <>
      <Scenery theme="meadow" />
      <HubScreen title="Tikina hišica" className="home-closed">
        <TikaSays outfit={profile.outfit} text="To je moja hišica! Ko opraviš prvih 13 stopenj, jo bova skupaj opremila s tvojimi zvezdicami." />
        <div className="closed-picture">
          <HomeScene
            room="garden" light="day" now={new Date()} outfit={profile.outfit} tika={{ room: 'living', doing: 'read', text: '' }}
            home={{ ...profile.progress.home, shown: ['tree', 'fence', 'path', 'swing'] }}
          />
          <Icon name="lock" />
        </div>
        <div className="closed-count">
          <span className="track" aria-hidden="true"><span style={{ width: `${(done / FIRST_JOURNEY.length) * 100}%` }} /></span>
          <strong>{done} / {FIRST_JOURNEY.length} stopenj</strong>
        </div>
        <BigButton onClick={onMap}>Na zemljevid</BigButton>
      </HubScreen>
    </>
  );
};

const OpenHome = ({ profile, onSay, onChange, onPlay, onRoundEnd }: Props) => {
  const { progress, outfit } = profile;
  const { home } = progress;
  const now = useNow(5000);
  const today = dayKey(now);
  const tika = tikaNow(now, profile.routine, progress, today);
  const stars = wallet(progress);

  const [room, setRoom] = useState<Room>(tika.room);
  /** From the shop, seen in the room before it is bought. */
  const [tried, setTried] = useState<HomeItem | null>(null);
  /** The empty bed that waits for a seed. */
  const [bed, setBed] = useState<number | null>(null);
  const [task, setTask] = useState<OpenTask>(null);
  const [message, setMessage] = useState('');

  /** On low screens the picture may have scrolled away while the child looked through the shop. */
  const stage = useRef<HTMLDivElement>(null);
  const showRoom = () => stage.current?.scrollIntoView({ block: 'nearest' });

  const tell = (text: string) => {
    setMessage(text);
    onSay(text);
  };
  const clear = () => {
    setTried(null);
    setBed(null);
    setMessage('');
  };

  const closeTask = (solved: boolean) => {
    onRoundEnd();
    setTask(null);
    if (solved && task === 'alarm') setMessage('Hvala! Zdaj lahko mirno spim.');
  };
  const plant = typeof task === 'number' ? home.beds[task] : null;
  const taskProps = { profile, onSay, onPlay, onClose: closeTask };
  if (task === 'alarm') return <AlarmScreen {...taskProps} />;
  if (typeof task === 'number' && plant) return <BloomScreen {...taskProps} plant={plant} bed={task} />;

  const choose = (item: HomeItem) => {
    setBed(null);
    setMessage('');
    audio.playStep();
    showRoom();
    if (home.owned.includes(item.id)) {
      setTried(null);
      onChange(p => toggleItem(p, item));
    } else {
      setTried(item);
      onSay(item.name);
    }
  };

  const buy = (item: HomeItem) => {
    onChange(p => buyItem(p, item));
    audio.playSuccess();
    setTried(null);
    tell(`Juhu, novo v hišici: ${item.name}!`);
  };

  const sow = (flower: PlantId) => {
    if (bed === null) return;
    const moment = new Date().getTime();
    onChange(p => sowSeed(p, bed, flower, moment));
    audio.playStep();
    clear();
    setTask(bed);
  };

  const touchBed = (index: number) => {
    const plant = home.beds[index];
    clear();
    if (!plant) {
      setBed(index);
      onSay(plotOf(index) === 'field' ? 'Kaj posejemo?' : 'Katero rožo posejemo?');
      return;
    }
    const { name } = PLANTS[plant.flower];
    if (growth(plant, now.getTime()) === 'bloom') {
      onChange(p => pickFlower(p, index, now.getTime()));
      audio.playSuccess();
      tell(isProduce(plant.flower) ? `Njam, ${name}! Zdaj je v Tikinem zaboju.` : `Tvoj šopek ima novo rožo: ${name}. V dnevni sobi je že v vazi!`);
    } else if (!plant.solved) {
      setTask(index);
    } else {
      const left = Math.max(1, Math.ceil((plant.bloomsAt - now.getTime()) / 60_000));
      tell(`${willBloom(plant.flower)} ob ${formatTime(timeOf(plant.bloomsAt))}. Do takrat: ${durationText(left)}.`);
    }
  };

  const time = { hour: now.getHours(), minute: now.getMinutes() };
  const alarmDone = isAlarmSet(progress, today);
  const touchAlarm = () => {
    clear();
    if (alarmDone && home.alarm) tell(`Budilka bo zvonila ob ${formatTime(home.alarm)}. Jutri jo lahko nastaviš znova.`);
    else setTask('alarm');
  };
  const plot = room === 'garden' || room === 'field' ? room : null;
  const timesPicked = (id: PlantId) => home.picked[id] ?? 0;
  const missing = tried ? tried.price - stars : 0;

  return (
    <>
      <Scenery theme={lightAt(now.getHours()) === 'night' ? 'evening' : 'meadow'} />
      <HubScreen title="Tikina hišica" className="home">
        <div className="home-stage" ref={stage}>
          <div className="room-tabs" role="group" aria-label="Prostor">
            {ROOMS.map(r => (
              <button type="button" key={r} className={r === room ? 'selected' : ''} aria-pressed={r === room} onClick={() => { clear(); setRoom(r); }}>
                {ROOM_NAMES[r]}
              </button>
            ))}
          </div>

          <HomeScene room={room} home={home} preview={tried?.id} now={now} light={lightAt(now.getHours())} tika={tika} outfit={outfit}>
            {room === 'living' && (
              <button type="button" className="spot-btn wall-clock" aria-label="Koliko je ura?" onClick={() => { clear(); tell(`Ura je ${formatTime(time)}. Rečemo: ${spokenTime(time)}.`); }} />
            )}
            {room === 'bedroom' && <button type="button" className="spot-btn night-clock" aria-label="Tikina budilka" onClick={touchAlarm} />}
            {plot && (
              <div className="beds">
                {home.beds.map((plant, i) => {
                  if (plotOf(i) !== plot) return null;
                  const stage = plant && growth(plant, now.getTime());
                  const name = plant && PLANTS[plant.flower].name;
                  return (
                    <button
                      type="button"
                      key={i}
                      className={`bed ${i === bed ? 'selected' : ''}`}
                      aria-label={!plant ? `Gredica ${i % PLOT_BEDS + 1}: prazna` : `Gredica ${i % PLOT_BEDS + 1}: ${name}${stage === 'bloom' ? (isProduce(plant.flower) ? ', zrelo' : ', cveti') : ', raste'}`}
                      onClick={() => touchBed(i)}
                    >
                      {plant && stage ? <Flower flower={plant.flower} growth={stage} /> : <span className="bed-plus" aria-hidden="true">+</span>}
                      {plant && stage !== 'bloom' && <span className="bed-sign">{plant.solved ? formatTime(timeOf(plant.bloomsAt)) : '?'}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </HomeScene>

          {tried ? (
            <div className="home-offer" role="status">
              <strong>{tried.name}</strong>
              <button type="button" className="offer-buy" disabled={missing > 0} onClick={() => buy(tried)}>
                {missing > 0 ? 'Manjka še' : 'Kupi za'} {missing > 0 ? missing : tried.price} <Icon name="star" />
              </button>
              <button type="button" onClick={clear}>Ne zdaj</button>
            </div>
          ) : (
            <div className="home-say">
              <p role="status">{message || tika.text}</p>
              {room === 'bedroom' && !alarmDone && <button type="button" className="home-task" onClick={touchAlarm}>Nastavi budilko <Icon name="star" /></button>}
            </div>
          )}
        </div>

        <div className="home-shelf">
          <div className="shelf-head">
            <h2>{bed !== null ? 'Izberi seme' : room === 'field' ? 'Tikin zaboj' : 'Trgovina'}</h2>
            <span className="wallet">Za nakupe: <strong>{stars}</strong> <Icon name="star" /></span>
          </div>
          {room === 'garden' && bed === null && <p className="shelf-note">Tapni prazno gredico in posej rožo!</p>}
          {room === 'field' && bed === null && <p className="shelf-note">Tapni prazno gredico in posej zelenjavo ali sadje!</p>}
          {plot && bed !== null ? (
            <div className="home-goods">
              {plantsIn(plot).map(id => (
                <button type="button" key={id} className="good" disabled={stars < SEED_PRICE} onClick={() => sow(id)}>
                  <SeedPicture id={id} />
                  <strong>{PLANTS[id].name}</strong>
                  <span>raste {durationText(PLANTS[id].minutes).replace('1 ura', '1 uro')}</span>
                  <span className="price">{SEED_PRICE} <Icon name="star" /></span>
                  {timesPicked(id) > 0 && <span className="good-count" aria-label={`Pobrano: ${timesPicked(id)}`}>{timesPicked(id)}×</span>}
                </button>
              ))}
              <button type="button" className="good good-back" onClick={clear}>← Nazaj</button>
            </div>
          ) : room === 'field' ? (
            <ul className="home-goods">
              {plantsIn('field').map(id => (
                <li key={id} className={`good crop ${timesPicked(id) ? '' : 'missing'}`}>
                  <SeedPicture id={id} />
                  <strong>{PLANTS[id].name}</strong>
                  <span>{timesPicked(id) ? `pobrano: ${timesPicked(id)}` : 'še ne'}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div key={room} className="home-goods">
              {itemsIn(room).map(item => {
                const isOwned = home.owned.includes(item.id);
                const isShown = home.shown.includes(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={`good ${isShown ? 'placed' : ''} ${tried === item ? 'tried' : ''} ${!isOwned && item.price > stars ? 'dear' : ''}`}
                    aria-pressed={isOwned ? isShown : undefined}
                    onClick={() => choose(item)}
                  >
                    <ItemPicture id={item.id} />
                    <strong>{item.name}</strong>
                    {isOwned ? <span>{isShown ? 'Postavljeno' : 'Pospravljeno'}</span> : <span className="price">{item.price} <Icon name="star" /></span>}
                    {isShown && <Icon name="check" className="good-mark" />}
                  </button>
                );
              })}
            </div>
          )}
          <p className="shelf-count">
            {plot && (bed !== null || room === 'field')
              ? `Pobrane vrste: ${plantsIn(plot).filter(timesPicked).length} / ${plantsIn(plot).length}`
              : `V hišici: ${home.owned.length} / ${HOME_ITEMS.length} stvari`}
          </p>
        </div>
      </HubScreen>
    </>
  );
};
