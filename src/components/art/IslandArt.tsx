import type { Phase } from '../../engine/gameEngine';
import { ISLANDS } from './islands';

/** Picture of a place on the map. */
export const IslandArt = ({ phase, className = '' }: { phase: Phase; className?: string }) => (
  <svg className={`island-art ${className}`} viewBox="0 0 200 180" aria-hidden="true">{ISLANDS[phase]}</svg>
);
