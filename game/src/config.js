// TIDELEDGER tuning: every number the run rules share, in one place.
export const FLOORS = 15;
export const START_HP = 72;
export const START_GOLD = 99;
export const ENERGY_PER_TURN = 3;
export const DRAW_PER_TURN = 5;
export const TIDE_MIN = -3;
export const TIDE_MAX = 3;
export const HIGH_TIDE = 2;   // at or above: attacks deal +2 (yours and theirs)
export const LOW_TIDE = -2;   // at or below: Block cards gain +3, enemy attacks -2
export const HIGH_TIDE_DAMAGE = 2;
export const LOW_TIDE_BLOCK = 3;
export const LOW_TIDE_ENEMY = -2;
export const POTION_SLOTS = 3;
export const REST_HEAL_FRACTION = 0.3;
export const SHOP_REMOVE_PRICE = 75;

export const clampTide = (t) => Math.max(TIDE_MIN, Math.min(TIDE_MAX, t));
export const isHighTide = (t) => t >= HIGH_TIDE;
export const isLowTide = (t) => t <= LOW_TIDE;
export const isExtremeTide = (t) => isHighTide(t) || isLowTide(t);
export function tideLabel(t) {
  if (t >= 3) return 'FLOOD TIDE';
  if (t === 2) return 'HIGH TIDE';
  if (t === 1) return 'RISING';
  if (t === 0) return 'SLACK WATER';
  if (t === -1) return 'FALLING';
  if (t === -2) return 'LOW TIDE';
  return 'EBB TIDE';
}
