// Combat rules: tide shifts first, then the card resolves at the NEW tide,
// so sequencing Attacks (tide +1) and Skills (tide -1) is the core decision.
// High tide (>=+2): your attacks +2, enemy attacks +2.
// Low tide (<=-2): Block cards +3, enemy attacks -2. Tidebound fires at either.
import {
  ENERGY_PER_TURN, DRAW_PER_TURN, clampTide, isHighTide, isLowTide, isExtremeTide,
  HIGH_TIDE_DAMAGE, LOW_TIDE_BLOCK, LOW_TIDE_ENEMY,
} from './config.js';
import { resolveCard, cardTideShift } from './cards.js';
import { ENEMY_BY_ID, encounterFor } from './enemies.js';
import { hasRelic, gainGold, heal, gainPotion, randomRelic, rollRewardCards } from './run-state.js';

export function startCombat(run, kind) {
  const ids = encounterFor(run.rng, run.floor, kind);
  const scale = 1 + Math.max(0, run.floor - 5) * 0.04;
  const c = {
    kind, turn: 0, tide: hasRelic(run, 'brass_compass') ? 1 : 0,
    energy: 0, block: hasRelic(run, 'anchor_charm') ? 8 : 0,
    might: hasRelic(run, 'captains_hat') ? 1 : 0, weak: 0, vuln: 0, salt: 0,
    drawPile: run.rng.shuffle(run.deck.map((e) => ({ ...e }))),
    hand: [], discard: [], exhaustPile: [], powers: [],
    enemies: ids.map((id) => {
      const base = ENEMY_BY_ID[id];
      const hp = Math.round(base.hp * (base.tier === 'normal' ? scale : 1));
      return { id, name: base.name, art: base.art, tier: base.tier, pattern: base.pattern,
        hp, maxHp: hp, block: 0, might: 0, weak: 0, vuln: 0, salt: 0,
        intentIndex: run.rng.int(0, base.pattern.length - 1), hitFlash: 0, flooded: false };
    }),
    floaters: [], banner: '', over: false, won: false, firstAttackDone: false,
  };
  run.combat = c;
  run.stats.fights += 1;
  if (kind === 'elite') run.stats.elites += 1;
  startPlayerTurn(run, true);
  return c;
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  run.stats.turns += 1;
  c.block = first ? c.block : 0;
  c.energy = ENERGY_PER_TURN + (first && hasRelic(run, 'coffee') ? 1 : 0);
  c.firstAttackDone = false;
  if (c.salt > 0) { damagePlayer(run, c.salt, true); c.salt = Math.max(0, c.salt - 1); }
  for (const p of c.powers) {
    if (p.id === 'ballast') c.block += p.amt;
    if (p.id === 'gullfriend') {
      const alive = c.enemies.filter((e) => e.hp > 0);
      if (alive.length) damageEnemy(run, run.rng.pick(alive), p.amt);
    }
  }
  let draw = DRAW_PER_TURN + (first && hasRelic(run, 'gull_feather') ? 1 : 0);
  if (c.powers.some((p) => p.id === 'moonpool') && isExtremeTide(c.tide)) draw += 1;
  drawCards(run, draw);
  c.banner = `Turn ${c.turn}`;
}

const extremeBonus = (run) => (hasRelic(run, 'tide_chart') ? 1 : 0);

/** Effective damage one hit of this card deals right now (preview = reality). */
export function effectiveDamage(run, card) {
  const c = run.combat;
  const tideAfter = clampTide(c.tide + cardTideShift(card, c.tide));
  let dmg = (card.dmg || 0) + c.might;
  if (isHighTide(tideAfter)) dmg += HIGH_TIDE_DAMAGE + extremeBonus(run);
  // Tidebound bonus is printed on the card text and added in playCard.
  if (c.powers.some((p) => p.id === 'storm')) dmg += 3;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function effectiveBlock(run, card) {
  const c = run.combat;
  const tideAfter = clampTide(c.tide + cardTideShift(card, c.tide));
  let block = card.block || 0;
  if (isLowTide(tideAfter) && block > 0) block += LOW_TIDE_BLOCK + extremeBonus(run);
  if (c.powers.some((p) => p.id === 'storm') && block > 0) block += 3;
  return block;
}

/** Live intent for display: attack numbers already include the tide. */
export function intentView(run, enemy) {
  const c = run.combat;
  const intent = enemy.pattern[enemy.intentIndex % enemy.pattern.length];
  const tideMod = isHighTide(c.tide) ? HIGH_TIDE_DAMAGE : isLowTide(c.tide) ? LOW_TIDE_ENEMY : 0;
  const raw = (base) => Math.max(1, Math.floor((base + enemy.might + tideMod) * (enemy.weak > 0 ? 0.75 : 1)));
  // Exposed on the player multiplies incoming damage in damagePlayer,
  // so the printed intent must already include it (preview = reality).
  const atk = (base) => (c.vuln > 0 ? Math.floor(raw(base) * 1.5) : raw(base));
  switch (intent.k) {
    case 'attack': return { icon: '⚔️', label: `Attack ${atk(intent.amt)}`, danger: atk(intent.amt) };
    case 'multi': return { icon: '⚔️', label: `Attack ${atk(intent.amt)}×${intent.hits}`, danger: atk(intent.amt) * intent.hits };
    case 'big': return { icon: '💥', label: `BROADSIDE ${atk(intent.amt)}!`, danger: atk(intent.amt) };
    case 'charge': return { icon: '🔔', label: 'Charging a broadside…', danger: 0 };
    case 'block': return { icon: '🛡️', label: `Block ${intent.amt}`, danger: 0 };
    case 'buff': return { icon: '💪', label: `+${intent.amt} Might`, danger: 0 };
    case 'debuff': return { icon: '🌀', label: intent.weak ? `Soggy ${intent.weak}` : `Exposed ${intent.vuln}`, danger: 0 };
    case 'salt': return { icon: '🧂', label: `Saltrot ${intent.amt}`, danger: 0 };
    default: return { icon: '❓', label: '…', danger: 0 };
  }
}

function addFloater(run, target, text, cls) {
  run.combat.floaters.push({ target, text, cls, id: Math.random() });
}

export function damageEnemy(run, enemy, amount) {
  if (enemy.hp <= 0) return;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.hitFlash = Date.now();
  run.stats.damageDealt += dmg;
  addFloater(run, enemy.id + enemy.maxHp, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? 'dmg' : 'blk');
  // Boss phase: Admiral Undertow floods the harbor once below half HP.
  if (enemy.id === 'boss' && !enemy.flooded && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.flooded = true;
    run.combat.tide = 3;
    enemy.might += 2;
    run.combat.banner = 'THE ADMIRAL FLOODS THE HARBOR! Tide +3, +2 Might';
  }
}

export function damagePlayer(run, amount, ignoreBlock = false) {
  const c = run.combat;
  let dmg = amount;
  if (c && c.vuln > 0 && !ignoreBlock) dmg = Math.floor(dmg * 1.5);
  if (c && !ignoreBlock) {
    const blocked = Math.min(c.block, dmg);
    c.block -= blocked;
    dmg -= blocked;
  }
  run.hp -= dmg;
  if (c) addFloater(run, 'player', dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? 'hurt' : 'blk');
  return dmg;
}

function setTide(run, value) {
  const c = run.combat;
  const before = c.tide;
  c.tide = clampTide(value);
  const reachedExtreme = isExtremeTide(c.tide) && !isExtremeTide(before);
  if (reachedExtreme) {
    if (c.powers.some((p) => p.id === 'engine')) c.energy += 1;
    if (hasRelic(run, 'barnacle_shield')) c.block += 2;
  }
}

/** Play hand[index]; target is an enemy object for single-target cards. */
export function playCard(run, index, target) {
  const c = run.combat;
  const entry = c.hand[index];
  if (!entry || c.over) return { ok: false, why: 'no card' };
  const card = resolveCard(entry);
  if (card.cost > c.energy) return { ok: false, why: 'not enough energy' };
  if (card.target === 'enemy' && (!target || target.hp <= 0)) return { ok: false, why: 'needs target' };
  c.energy -= card.cost;
  c.hand.splice(index, 1);
  run.stats.cardsPlayed += 1;
  // 1) Tide shifts first — the decision the whole game is about.
  setTide(run, c.tide + cardTideShift(card, c.tide));
  // 2) Effect resolves at the new tide.
  const alive = () => c.enemies.filter((e) => e.hp > 0);
  if (card.power) {
    const amt = card.powerAmt || (card.power === 'ballast' ? 3 : card.power === 'gullfriend' ? 4 : 0);
    c.powers.push({ id: card.power, name: card.name, amt });
  }
  if (card.dmg) {
    let per = effectiveDamage(run, { ...card, tide: 0, tideSet: undefined, tideChoice: false });
    if (card.tb && card.tb.dmg && isExtremeTide(c.tide)) per += card.tb.dmg;
    const hits = card.hits || 1;
    const targets = card.target === 'all' ? alive() : [target];
    for (const t of targets) for (let h = 0; h < hits; h++) damageEnemy(run, t, per);
    if (!c.firstAttackDone && c.powers.some((p) => p.id === 'lighthouse')) {
      for (const t of targets) if (t.hp > 0) t.vuln += 1;
    }
    c.firstAttackDone = true;
  }
  const targets = card.target === 'all' ? alive() : target ? [target] : [];
  for (const t of targets) {
    if (card.vuln) t.vuln += card.vuln;
    if (card.weak) t.weak += card.weak;
    if (card.salt) t.salt += card.salt;
  }
  if (card.block) c.block += effectiveBlock(run, { ...card, tide: 0, tideSet: undefined, tideChoice: false })
    + (card.tb && card.tb.block && isExtremeTide(c.tide) ? card.tb.block : 0);
  if (card.draw) drawCards(run, card.draw + (card.tb && card.tb.draw && isExtremeTide(c.tide) ? card.tb.draw : 0));
  if (card.energy) c.energy += card.energy;
  if (card.heal) heal(run, card.heal);
  if (card.gold) gainGold(run, card.gold);
  if (card.selfWeak) c.weak += card.selfWeak;
  if (card.exhaust || card.type === 'power') c.exhaustPile.push(entry);
  else c.discard.push(entry);
  checkCombatEnd(run);
  return { ok: true };
}

export function usePotion(run, index) {
  const c = run.combat;
  const id = run.potions[index];
  if (!id || !c || c.over) return false;
  run.potions.splice(index, 1);
  if (id === 'heal') heal(run, 14);
  if (id === 'energy') c.energy += 2;
  if (id === 'block') c.block += 14;
  if (id === 'blast') for (const e of c.enemies.filter((x) => x.hp > 0)) damageEnemy(run, e, 12);
  if (id === 'draw') drawCards(run, 3);
  if (id === 'flood') { setTide(run, 3); c.energy += 1; }
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  // Player Soggy ticks down after the player turn it weakened, so a
  // 1-stack debuff from an enemy still affects the next player turn.
  if (c.weak > 0) c.weak -= 1;
  // Enemies act on the intent you saw, at the tide you left them.
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.salt > 0) { damageEnemy(run, enemy, enemy.salt); enemy.salt = Math.max(0, enemy.salt - 1); }
    if (enemy.hp <= 0) continue;
    const intent = enemy.pattern[enemy.intentIndex % enemy.pattern.length];
    enemy.intentIndex += 1;
    enemy.block = 0;
    const tideMod = isHighTide(c.tide) ? HIGH_TIDE_DAMAGE : isLowTide(c.tide) ? LOW_TIDE_ENEMY : 0;
    const atk = (base) => Math.max(1, Math.floor((base + enemy.might + tideMod) * (enemy.weak > 0 ? 0.75 : 1)));
    if (intent.k === 'attack' || intent.k === 'big') damagePlayer(run, atk(intent.amt));
    if (intent.k === 'multi') for (let h = 0; h < intent.hits; h++) damagePlayer(run, atk(intent.amt));
    if (intent.k === 'block') enemy.block += intent.amt;
    if (intent.k === 'buff') enemy.might += intent.amt;
    if (intent.k === 'debuff') { if (intent.weak) c.weak += intent.weak; if (intent.vuln) c.vuln += intent.vuln; }
    if (intent.k === 'salt') c.salt += intent.amt;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (run.hp <= 0) break;
  }
  if (c.vuln > 0) c.vuln -= 1;
  checkCombatEnd(run);
  if (!c.over) startPlayerTurn(run);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c.over) return;
  if (run.hp <= 0) { c.over = true; c.won = false; run.screen = 'lose'; return; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    c.won = true;
    if (hasRelic(run, 'salt_locket')) heal(run, 4);
    let gold = c.kind === 'boss' ? 150 : c.kind === 'elite' ? run.rng.int(55, 80) : run.rng.int(18, 38);
    if (hasRelic(run, 'gold_tooth')) gold = Math.round(gold * 1.25);
    gainGold(run, gold);
    const potionChance = (hasRelic(run, 'lucky_float') ? 0.6 : 0.3);
    const gotPotion = run.rng.chance(potionChance) && gainPotion(run);
    const relic = c.kind === 'elite' || c.kind === 'boss' ? randomRelic(run) : null;
    run.reward = { gold, cards: rollRewardCards(run, c.kind !== 'battle'), relic, gotPotion, boss: c.kind === 'boss' };
    run.screen = c.kind === 'boss' ? 'win' : 'reward';
  }
}
