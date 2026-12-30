import { plantsIn, isProduce, PLANTS, type ProduceId } from '../engine/home';
import { DISH_IDS, DISHES, FULL_HEARTS, FULL_STARS, inStock, missingFor, type DishId } from '../engine/kitchen';
import type { HomeState } from '../engine/progress';
import { durationText } from '../engine/slovenianTime';
import { Icon } from './art/icons';
import { DISH_ART, HEART } from './dishArt';
import { SeedPicture } from './HomeScene';

export const Hearts = ({ count }: { count: number }) => (
  <span className="tummy" role="img" aria-label={`Tikin trebušček: ${count} od ${FULL_HEARTS} srčkov`}>
    {Array.from({ length: FULL_HEARTS }, (_, i) => (
      <svg key={i} viewBox="0 0 100 100" aria-hidden="true"><path d={HEART} fill={i < count ? '#F2566B' : '#FFF'} stroke={i < count ? '#C22F48' : '#CBB9A0'} strokeWidth="7" strokeLinejoin="round" /></svg>
    ))}
  </span>
);

interface Props {
  home: HomeState;
  onFeed: (id: ProduceId) => void;
  onCook: (dish: DishId) => void;
  onField: () => void;
}

/** What Tika can eat right away, and what can be made of it. */
export const KitchenShelf = ({ home, onFeed, onCook, onField }: Props) => {
  const food = plantsIn('field').filter(isProduce).filter(id => inStock(home, id) > 0);
  return (
    <div className="home-goods kitchen-goods">
      <h3>Daj Tiki</h3>
      {food.map(id => (
        <button type="button" key={id} className="good" onClick={() => onFeed(id)}>
          <SeedPicture id={id} />
          <strong>{PLANTS[id].name}</strong>
          <span className="good-count" aria-label={`Na zalogi: ${inStock(home, id)}`}>{inStock(home, id)}×</span>
        </button>
      ))}
      {food.length === 0 && (
        <div className="empty-crate">
          <p>Zaboj je prazen. Poglej na njivo, tam zraste hrana za Tiko!</p>
          <button type="button" className="home-task" onClick={onField}>Na njivo</button>
        </div>
      )}
      <h3>Skuhaj zanjo</h3>
      <p className="cook-note">Izberi jed in pravilno nastavi uro za <Icon name="star" />. Za poln trebušček dobiš še {FULL_STARS} <Icon name="star" />.</p>
      {DISH_IDS.map(id => {
        const { name, minutes, needs } = DISHES[id];
        const missing = missingFor(home, id);
        const made = home.served[id] ?? 0;
        return (
          <button type="button" key={id} className={`good dish ${missing.length > 0 ? 'dear' : 'placed'}`} onClick={() => onCook(id)}>
            <svg viewBox="0 0 100 100" aria-hidden="true">{DISH_ART[id]}</svg>
            <strong>{name}</strong>
            <span>{durationText(minutes)}</span>
            <span className="needs">
              {needs.map(n => (
                <span key={n} role="img" aria-label={`${PLANTS[n].name}${missing.includes(n) ? ', manjka' : ''}`} className={missing.includes(n) ? 'missing' : ''}><SeedPicture id={n} /></span>
              ))}
            </span>
            {made > 0 && <span className="good-count" aria-label={`Skuhano: ${made}`}>{made}×</span>}
          </button>
        );
      })}
    </div>
  );
};
