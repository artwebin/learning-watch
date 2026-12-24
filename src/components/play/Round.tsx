import { roundText } from '../../content';
import type { Outfit } from '../../engine/outfit';
import { Icon } from '../art/icons';
import { TikaSays } from '../GuidePanel';
import { BigButton } from '../ui';

/** One place for each task of the round: a star, a tick when it took more tries, or still empty. */
export const RoundStars = ({ results, total }: { results: readonly boolean[]; total: number }) => (
  <div className="round-stars" role="img" aria-label={`Naloga ${Math.min(results.length + 1, total)} od ${total}, zvezdice: ${results.filter(Boolean).length}`}>
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className={results[i] === undefined ? '' : results[i] ? 'won' : 'tried'}>
        {results[i] === undefined ? null : <Icon name={results[i] ? 'star' : 'check'} />}
      </span>
    ))}
  </div>
);

export const RoundEnd = ({ results, outfit, onAgain, onExit }: {
  results: readonly boolean[]; outfit: Outfit; onAgain: () => void; onExit: () => void;
}) => (
  <div className="round-end">
    <RoundStars results={results} total={results.length} />
    <TikaSays outfit={outfit} text={roundText(results)} happy />
    <div className="button-row">
      <BigButton onClick={onExit}>Igrišče</BigButton>
      <BigButton variant="success" onClick={onAgain}>Še enkrat</BigButton>
    </div>
  </div>
);
