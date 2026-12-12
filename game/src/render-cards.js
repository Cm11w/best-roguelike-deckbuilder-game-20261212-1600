// Card faces. The numbers printed are the LIVE effective values at the tide
// the card would create, so the hand itself teaches the sequencing decision.
import { resolveCard, cardTideShift } from './cards.js';
import { effectiveDamage, effectiveBlock } from './combat.js';
import { clampTide, isExtremeTide } from './config.js';
import { cardIcon } from './art.js';

export function cardText(run, card) {
  let text = card.text;
  if (run && run.combat && !run.combat.over) {
    text = text.replace('{d}', effectiveDamage(run, card)).replace('{b}', effectiveBlock(run, card));
  } else {
    text = text.replace('{d}', card.dmg || 0).replace('{b}', card.block || 0);
  }
  return text;
}

export function cardHTML(run, entry, opts = {}) {
  const card = resolveCard(entry);
  const inCombat = run && run.combat && !run.combat.over && opts.handIndex !== undefined;
  const affordable = !inCombat || card.cost <= run.combat.energy;
  const tideAfter = inCombat ? clampTide(run.combat.tide + cardTideShift(card, run.combat.tide)) : null;
  const tideboundLive = inCombat && card.tb && isExtremeTide(tideAfter);
  const shift = cardTideShift(card, run && run.combat ? run.combat.tide : 0);
  const shiftLabel = card.tideSet !== undefined ? `tide→${card.tideSet > 0 ? '+' : ''}${card.tideSet}`
    : shift > 0 ? `tide +${shift}` : shift < 0 ? `tide ${shift}` : 'tide ±0';
  const cls = ['card', `rarity-${card.rarity}`, `type-${card.type}`,
    opts.selected ? 'selected' : '', affordable ? '' : 'unaffordable',
    tideboundLive ? 'tidebound-live' : '', opts.small ? 'small' : ''].join(' ');
  const data = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  const key = opts.handIndex !== undefined && opts.handIndex < 5 ? `<span class="card-key">${opts.handIndex + 1}</span>` : '';
  return `<button type="button" class="${cls}" ${data} ${opts.disabled ? 'disabled' : ''}>
    <span class="card-cost">${card.cost}</span>${key}
    <span class="card-name">${card.name}</span>
    <span class="card-art">${cardIcon(card)}</span>
    <span class="card-type">${card.type.toUpperCase()} · ${card.rarity.toUpperCase()}</span>
    <span class="card-text">${cardText(run, card)}</span>
    <span class="card-tide">${shiftLabel}${tideboundLive ? ' · TIDEBOUND!' : card.tb ? ' · Tidebound' : ''}${card.exhaust ? ' · Exhaust' : ''}</span>
  </button>`;
}
