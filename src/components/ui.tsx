import type { ReactNode } from 'react';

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

/** Whole screen with a way back, for everything that isn't a task. */
export const PlayScreen = ({ title, className = '', onBack, children }: {
  title: string; className?: string; onBack: () => void; children: ReactNode;
}) => (
  <div className={`play-screen ${className}`} role="dialog" aria-modal="true" aria-label={title}>
    <header className="play-header">
      <button type="button" className="play-back" onClick={onBack}>← Nazaj</button>
      <h1>{title}</h1>
    </header>
    <div className="play-body">{children}</div>
  </div>
);

export const SwitchPlayerIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);
