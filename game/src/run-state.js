// Whole-run state and the between-fight economy: rewards, shop stock,
// events, rest. Combat itself lives in combat.js.
import { START_GOLD, START_HP, POTION_SLOTS } from './config.js';
import { STARTER_DECK, REWARD_POOL } from './cards.js';
import { RELICS, POTIONS, EVENTS } from './relics.js';
import { generateMap } from './map.js';

export function newRun(rng, seed) {
  return {
    seed, rng,
    hp: START_HP, maxHp: START_HP, gold: START_GOLD,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['heal'],
    map: generateMap(rng), currentNode: null, floor: 0,
    screen: 'title', combat: null, reward: null, shop: null,
    event: null, message: '', stats: { fights: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, turns: 0 },
    selectedCard: -1, log: [],
  };
}

export const hasRelic = (run, id) => run.relics.includes(id);

export function gainGold(run, amount) {
  run.gold = Math.max(0, run.gold + amount);
  if (amount > 0) run.stats.goldEarned += amount;
}
export function heal(run, amount) { run.hp = Math.min(run.maxHp, run.hp + amount); }

export function randomRelic(run) {
  const left = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!left.length) return null;
  const relic = run.rng.pick(left);
  run.relics.push(relic.id);
  if (relic.id === 'iron_mug') { run.maxHp += 10; heal(run, 10); }
  return relic;
}

export function gainPotion(run, id) {
  if (run.potions.length >= POTION_SLOTS) return false;
  run.potions.push(id || run.rng.pick(POTIONS).id);
  return true;
}

/** 3 reward cards: rarity-weighted, better odds deeper / from elites. */
export function rollRewardCards(run, elite) {
  const out = [];
  const seen = new Set();
  while (out.length < 3) {
    const roll = run.rng.next();
    const rarity = roll < (elite ? 0.22 : 0.08) ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((c) => c.rarity === rarity && !seen.has(c.id));
    const card = run.rng.pick(pool.length ? pool : REWARD_POOL);
    seen.add(card.id);
    out.push({ id: card.id, up: run.floor >= 10 && run.rng.chance(0.25) });
  }
  return out;
}

export function makeShop(run) {
  const discount = hasRelic(run, 'merchant_stamp') ? 0.8 : 1;
  const cards = rollRewardCards(run, false).concat(rollRewardCards(run, true)[0])
    .map((entry) => ({ entry, price: Math.round((entry.up ? 90 : 55 + run.rng.int(0, 35)) * discount), sold: false }));
  const potions = [0, 1].map(() => {
    const p = run.rng.pick(POTIONS);
    return { id: p.id, price: Math.round(p.price * discount), sold: false };
  });
  return { cards, potions, removed: false };
}

export function rollEvent(run) { return run.rng.pick(EVENTS); }

/** Apply an event choice; returns a human-readable result line. */
export function applyEventChoice(run, choice) {
  const fx = choice.fx;
  if (fx.gold && fx.gold < 0 && run.gold < -fx.gold) return 'Not enough Gold for that.';
  const notes = [];
  if (fx.gold) { gainGold(run, fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} Gold`); }
  if (fx.damage) { run.hp -= fx.damage; notes.push(`-${fx.damage} HP`); }
  if (fx.heal) { heal(run, fx.heal); notes.push(`+${fx.heal} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; heal(run, fx.maxHp); notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.card) {
    const pool = REWARD_POOL.filter((c) => !fx.rare || c.rarity === 'rare');
    const card = run.rng.pick(pool);
    run.deck.push({ id: card.id, up: false });
    notes.push(`gained ${card.name}`);
  }
  if (fx.upgrade) {
    const plain = run.deck.filter((e) => !e.up);
    if (plain.length) { const e = run.rng.pick(plain); e.up = true; notes.push('a card was upgraded'); }
  }
  if (fx.relic) { const r = randomRelic(run); notes.push(r ? `gained relic ${r.name}` : 'no relic left'); }
  if (fx.potion) notes.push(gainPotion(run) ? 'gained a potion' : 'potion belt full');
  return notes.length ? notes.join(' · ') : 'The harbor shrugs. Onward.';
}
