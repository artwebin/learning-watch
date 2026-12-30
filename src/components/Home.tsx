import { useEffect, useRef, useState, type ReactNode } from 'react';
import { audio } from '../engine/audioEngine';
import { FIRST_JOURNEY, formatTime } from '../engine/gameEngine';
import {
  buyItem, growth, HOME_ITEMS, inKitchen, isAlarmSet, isHomeOpen, isProduce, itemsIn, lightAt, pickFlower, PLANTS, plantsIn, PLOT_BEDS, plotOf, ROOMS, SEED_PRICE, sowSeed,
  stagesDone, tikaNow, timeOf, toggleItem, wallet, willBloom, type PlantId, type HomeItem, type ProduceId, type Room,
} from '../engine/home';
import { capital, cook, DISH_IDS, DISHES, feed, freePot, FULL_HEARTS, FULL_STARS, heartsOn, isReady, missingFor, serve, type DishId } from '../engine/kitchen';
import { dayKey, type Progress } from '../engine/progress';
import { durationText, spokenTime } from '../engine/slovenianTime';
import { useNow } from '../hooks/useNow';
import type { Profile } from '../lib/profiles';
import { Icon } from './art/icons';
import { Scenery } from './art/Scenery';
import { DISH_ART, POT_ART } from './dishArt';
import { TikaSays } from './GuidePanel';
import { Flower, HomeScene, ItemPicture, SeedPicture } from './HomeScene';
import { AlarmScreen, BloomScreen, DishScreen } from './HomeTasks';
import { Hearts, KitchenShelf } from './KitchenShelf';
import { PRODUCE_ART } from './produceArt';
import { BigButton, HubScreen } from './ui';

type Update = (progress: Progress) => Progress;

interface Props {
  profile: Profile;
  onSay: (text: string) => void;
  /** Saves something that wins nothing. */
  onChange: (update: Update) => void;
  /** Saves what wins stars, and shows at once what they bring. */
  onEarn: (update: Update) => void;
  /** Saves a solved task; the celebration waits for onRoundEnd. */
  onPlay: (update: Update) => void;
  onRoundEnd: () => void;
  onMap: () => void;
}

const ROOM_NAMES: Record<Room, string> = { living: 'Dnevna soba', kitchen: 'Kuhinja', bedroom: 'Spalnica', garden: 'Vrt', field: 'Njiva' };

/** The child is setting the alarm, or working out when the plant in this bed or the dish in this pot is ready. */
type OpenTask = 'alarm' | { bed: number } | { pot: number } | null;

const MEAL_MS = 2800;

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

const OpenHome = ({ profile, onSay, onChange, onEarn, onPlay, onRoundEnd }: Props) => {
  const { progress, outfit } = profile;
  const { home } = progress;
  const now = useNow(5000);
  const today = dayKey(now);
  const tikaByClock = tikaNow(now, profile.routine, progress, today);
  const stars = wallet(progress);

  const [room, setRoom] = useState<Room>(tikaByClock.room);
  const tika = room === 'kitchen' ? inKitchen(tikaByClock) : tikaByClock;
  /** From the shop, seen in the room before it is bought. */
  const [tried, setTried] = useState<HomeItem | null>(null);
  /** The empty bed that waits for a seed. */
  const [bed, setBed] = useState<number | null>(null);
  const [task, setTask] = useState<OpenTask>(null);
  const [message, setMessage] = useState('');
  /** What Tika is eating at this moment. */
  const [meal, setMeal] = useState<{ art: ReactNode } | null>(null);
  useEffect(() => {
    if (!meal) return;
    const timer = setTimeout(() => setMeal(null), MEAL_MS);
    return () => clearTimeout(timer);
  }, [meal]);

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
  const taskProps = { profile, onSay, onPlay, onClose: closeTask };
  if (task === 'alarm') return <AlarmScreen {...taskProps} />;
  if (task && 'bed' in task) {
    const plant = home.beds[task.bed];
    if (plant) return <BloomScreen {...taskProps} plant={plant} bed={task.bed} />;
  }
  if (task && 'pot' in task) {
    const cooking = home.pots[task.pot];
    if (cooking) return <DishScreen {...taskProps} cooking={cooking} pot={task.pot} />;
  }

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
    setTask({ bed });
  };

  const timeLeft = (moment: number) => `Do takrat: ${durationText(Math.max(1, Math.ceil((moment - now.getTime()) / 60_000)))}.`;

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
      tell(isProduce(plant.flower) ? `Njam, ${name}! V kuhinji čaka na Tiko.` : `Tvoj šopek ima novo rožo: ${name}. V dnevni sobi je že v vazi!`);
    } else if (!plant.solved) {
      setTask({ bed: index });
    } else {
      tell(`${willBloom(plant.flower)} ob ${formatTime(timeOf(plant.bloomsAt))}. ${timeLeft(plant.bloomsAt)}`);
    }
  };

  const isAsleep = tika.doing === 'sleep';
  /** Tika eats: shows it, and thanks the child. */
  const eat = (art: ReactNode, name: string, update: Update) => {
    const before = heartsOn(home, today);
    const after = heartsOn(update(progress).home, today);
    const becomesFull = before < FULL_HEARTS && after === FULL_HEARTS;
    clear();
    if (becomesFull) onEarn(update);
    else onChange(update);
    setMeal({ art });
    showRoom();
    if (becomesFull) audio.playLevelUp();
    else audio.playSuccess();
    tell(`Njam, ${name}! ${
      becomesFull ? `Trebušček je poln srčkov! Za to dobiš ${FULL_STARS} zvezdici.` : before === after && after < FULL_HEARTS ? 'Za več srčkov mi kaj skuhaj!' : 'Hvala!'
    }`);
  };

  const feedTika = (id: ProduceId) => {
    if (isAsleep) tell(tika.text);
    else eat(PRODUCE_ART[id], PLANTS[id].name, p => feed(p, id, today));
  };

  const cookDish = (dish: DishId) => {
    const { name, needs } = DISHES[dish];
    const missing = missingFor(home, dish);
    const pot = freePot(home);
    clear();
    showRoom();
    if (missing.length > 0) {
      tell(`${capital(name)}: ${needs.map(n => PLANTS[n].name).join(', ')}. Na njivi pridelaj še: ${missing.map(n => PLANTS[n].name).join(', ')}.`);
    } else if (pot < 0) {
      tell('Oba lonca sta polna. Počakaj, da bo kaj pripravljeno!');
    } else {
      const moment = new Date().getTime();
      onChange(p => cook(p, pot, dish, moment));
      audio.playStep();
      setTask({ pot });
    }
  };

  const touchPot = (index: number) => {
    const cooking = home.pots[index];
    clear();
    if (!cooking) {
      tell('Ta lonec je prazen. Izberi jed za Tiko!');
      return;
    }
    const { name } = DISHES[cooking.dish];
    if (!cooking.solved) {
      setTask({ pot: index });
    } else if (isReady(cooking, now.getTime())) {
      if (isAsleep) tell(tika.text);
      else eat(DISH_ART[cooking.dish], name, p => serve(p, index, now.getTime(), today));
    } else {
      tell(`${capital(name)}: pripravljeno ob ${formatTime(timeOf(cooking.readyAt))}. ${timeLeft(cooking.readyAt)}`);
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

          <HomeScene room={room} home={home} preview={tried?.id} now={now} light={lightAt(now.getHours())} tika={tika} meal={meal?.art} outfit={outfit}>
            {(room === 'living' || room === 'kitchen') && (
              <button type="button" className={`spot-btn ${room === 'living' ? 'wall-clock' : 'stove-clock'}`} aria-label="Koliko je ura?" onClick={() => { clear(); tell(`Ura je ${formatTime(time)}. Rečemo: ${spokenTime(time)}.`); }} />
            )}
            {room === 'bedroom' && <button type="button" className="spot-btn night-clock" aria-label="Tikina budilka" onClick={touchAlarm} />}
            {room === 'kitchen' && home.pots.map((cooking, i) => {
              const ready = cooking?.solved && isReady(cooking, now.getTime());
              return (
                <button
                  type="button"
                  key={i}
                  className={`pot pot-${i} ${ready ? 'ready' : ''}`}
                  aria-label={!cooking ? `Lonec ${i + 1}: prazen` : `Lonec ${i + 1}: ${DISHES[cooking.dish].name}${ready ? ', pripravljeno' : ', še v pripravi'}`}
                  onClick={() => touchPot(i)}
                >
                  {cooking ? <svg viewBox="0 0 100 100" aria-hidden="true">{ready ? DISH_ART[cooking.dish] : POT_ART}</svg> : <span className="bed-plus" aria-hidden="true">+</span>}
                  {cooking && !ready && <span className="bed-sign">{cooking.solved ? formatTime(timeOf(cooking.readyAt)) : '?'}</span>}
                </button>
              );
            })}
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
            <h2>{bed !== null ? 'Izberi seme' : room === 'field' ? 'Tikin zaboj' : room === 'kitchen' ? 'Trebušček' : 'Trgovina'}</h2>
            {room === 'kitchen' ? <Hearts count={heartsOn(home, today)} /> : <span className="wallet">Za nakupe: <strong>{stars}</strong> <Icon name="star" /></span>}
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
          ) : room === 'kitchen' ? (
            <KitchenShelf home={home} onFeed={feedTika} onCook={cookDish} onField={() => { clear(); setRoom('field'); }} />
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
            {room === 'kitchen' ? `Skuhane jedi: ${DISH_IDS.filter(id => home.served[id]).length} / ${DISH_IDS.length}` : plot && (bed !== null || room === 'field')
              ? `Pobrane vrste: ${plantsIn(plot).filter(timesPicked).length} / ${plantsIn(plot).length}`
              : `V hišici: ${home.owned.length} / ${HOME_ITEMS.length} stvari`}
          </p>
        </div>
      </HubScreen>
    </>
  );
};
