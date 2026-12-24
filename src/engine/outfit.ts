/** Things Tika can wear. Each is won at a number of stars and then stays. */
export type Slot = 'head' | 'eyes' | 'neck';

export interface Gear {
  id: string;
  name: string;
  slot: Slot;
  stars: number;
}

/** Ids are saved in profiles, so they must not change. */
export const GEAR: readonly Gear[] = [
  { id: 'bow', name: 'pentlja', slot: 'neck', stars: 5 },
  { id: 'glasses', name: 'očala', slot: 'eyes', stars: 15 },
  { id: 'cap', name: 'kapa', slot: 'head', stars: 30 },
  { id: 'scarf', name: 'šal', slot: 'neck', stars: 50 },
  { id: 'party', name: 'praznična kapica', slot: 'head', stars: 75 },
  { id: 'star-glasses', name: 'zvezdasta očala', slot: 'eyes', stars: 100 },
  { id: 'top-hat', name: 'cilinder', slot: 'head', stars: 150 },
  { id: 'medal', name: 'medalja', slot: 'neck', stars: 200 },
  { id: 'wizard', name: 'čarovniški klobuk', slot: 'head', stars: 275 },
  { id: 'crown', name: 'krona', slot: 'head', stars: 400 },
];

/** What she wears now: at most one thing per slot. */
export type Outfit = Partial<Record<Slot, string>>;

export const ownedGear = (score: number): Gear[] => GEAR.filter(g => g.stars <= score);

export const isWearing = (outfit: Outfit, gear: Gear): boolean => outfit[gear.slot] === gear.id;

/** Puts a thing on, or takes it off when she already wears it. */
export const toggleGear = (outfit: Outfit, gear: Gear): Outfit => {
  const next = { ...outfit };
  if (isWearing(outfit, gear)) delete next[gear.slot];
  else next[gear.slot] = gear.id;
  return next;
};
