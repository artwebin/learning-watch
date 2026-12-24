import type { ReactNode } from 'react';
import { Icon } from './art/icons';
import { Scenery } from './art/Scenery';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'success' | 'fail';
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

export const BigButton = ({ children, variant = 'primary', onClick, disabled, type = 'button' }: ButtonProps) => (
  <button type={type} onClick={onClick} disabled={disabled} className={`submit-btn btn-${variant}`}>
    <span className="btn-content">{children}</span>
    <span className="btn-shadow" />
  </button>
);

/** Full-screen message in the style of the start screen. */
export const Modal = ({ label, accent, onTop, children }: {
  label: string; accent?: string;
  /** Above the map and the playground too. */
  onTop?: boolean;
  children: ReactNode;
}) => (
  <div className={`start-screen-overlay ${onTop ? 'overlay-top' : ''}`}>
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="info-column start-modal modal-message"
      style={accent ? { border: `5px solid ${accent}` } : undefined}
    >
      {children}
    </div>
  </div>
);

/** White window with a title, a close button and scrolling content. */
export const Panel = ({ title, note, wide, onClose, children }: {
  title: string; note?: string; wide?: boolean; onClose: () => void; children: ReactNode;
}) => (
  <div className="start-screen-overlay overlay-top">
    <div role="dialog" aria-modal="true" aria-label={title} className={`panel ${wide ? 'panel-wide' : ''}`}>
      <div className="panel-header">
        <div className="panel-title-row">
          <h1 className="task-title">{title}</h1>
          <button type="button" className="panel-close" onClick={onClose} aria-label="Zapri">✖️</button>
        </div>
        {note && <p>{note}</p>}
      </div>
      <div className="panel-body custom-scroll">{children}</div>
    </div>
  </div>
);

/** One of the places in the main menu, beside the navigation. */
export const HubScreen = ({ title, className = '', children }: {
  title: string; className?: string; children: ReactNode;
}) => (
  <section className={`play-body ${className}`} aria-label={title}>{children}</section>
);

/** Whole screen with a way back, for a game that needs all the room. */
export const PlayScreen = ({ title, className = '', stars, backdrop, onBack, children }: {
  title: string; className?: string;
  /** Shown in games that give stars. */
  stars?: number;
  /** Instead of the usual landscape. */
  backdrop?: ReactNode;
  onBack: () => void; children: ReactNode;
}) => (
  <div className={`play-screen ${className}`} role="dialog" aria-modal="true" aria-label={title}>
    {backdrop ?? <Scenery theme="warm" />}
    <header className="play-header">
      <button type="button" className="play-back" onClick={onBack}>← Nazaj</button>
      <h1>{title}</h1>
      {stars !== undefined && <span className="stat" title="Zvezdice"><Icon name="star" />{stars}</span>}
    </header>
    <div className="play-body">{children}</div>
  </div>
);

