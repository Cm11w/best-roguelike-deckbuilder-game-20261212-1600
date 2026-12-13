// Combat screen: harbor scene, big TIDE gauge, enemies with live intent
// numbers, the keeper, energy orb, piles and the hand.
import { intentView } from './combat.js';
import { tideLabel, isHighTide, isLowTide } from './config.js';
import { creatureArt } from './art.js';
import { cardHTML } from './render-cards.js';
import { resolveCard } from './cards.js';

function statusChips(s) {
  const chips = [];
  if (s.block > 0) chips.push(`<span class="chip block">🛡️ ${s.block}</span>`);
  if (s.might) chips.push(`<span class="chip might">💪 Might ${s.might}</span>`);
  if (s.vuln) chips.push(`<span class="chip vuln">🎯 Exposed ${s.vuln}</span>`);
  if (s.weak) chips.push(`<span class="chip weak">💧 Soggy ${s.weak}</span>`);
  if (s.salt) chips.push(`<span class="chip salt">🧂 Saltrot ${s.salt}</span>`);
  return chips.join('');
}

export function tideGaugeHTML(tide) {
  const cells = [];
  for (let t = -3; t <= 3; t++) {
    const cls = t === tide ? 'on' : Math.abs(t) >= 2 ? 'extreme' : '';
    cells.push(`<span class="tide-cell ${cls}">${t > 0 ? '+' + t : t}</span>`);
  }
  const note = isHighTide(tide) ? 'HIGH: attacks +2 (yours AND theirs!)'
    : isLowTide(tide) ? 'LOW: Block +3, enemy attacks −2'
    : 'Attack = tide +1 · Skill = tide −1';
  return `<div class="tide-gauge ${isHighTide(tide) ? 'high' : isLowTide(tide) ? 'low' : ''}">
    <div class="tide-title">🌊 TIDE ${tide > 0 ? '+' + tide : tide} · ${tideLabel(tide)}</div>
    <div class="tide-cells">${cells.join('')}</div>
    <div class="tide-note">${note}</div>
  </div>`;
}

export function combatHTML(run) {
  const c = run.combat;
  const selected = run.selectedCard >= 0 ? resolveCard(c.hand[run.selectedCard]) : null;
  const targeting = selected && selected.target === 'enemy';
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return `<div class="enemy dead"><div class="enemy-art">💀</div><div class="enemy-name">${e.name}</div></div>`;
    const intent = intentView(run, e);
    const flash = Date.now() - e.hitFlash < 450 ? ' hit' : '';
    const floaters = c.floaters.filter((f) => f.target === e.id + e.maxHp)
      .map((f) => `<span class="floater ${f.cls}">${f.text}</span>`).join('');
    return `<button type="button" class="enemy${flash}${targeting ? ' targetable' : ''}" data-action="enemy" data-index="${i}">
      <span class="intent ${intent.danger >= 14 ? 'danger' : ''}">${intent.icon} ${intent.label}</span>
      <span class="enemy-art">${creatureArt(e.art)}</span>
      <span class="enemy-name">${e.tier !== 'normal' ? '👑 ' : ''}${e.name}</span>
      <span class="hpbar"><span class="hpfill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></span><span class="hptext">${e.hp} / ${e.maxHp} HP</span></span>
      <span class="chips">${statusChips(e)}</span>${floaters}
    </button>`;
  }).join('');
  const playerFloaters = c.floaters.filter((f) => f.target === 'player')
    .map((f) => `<span class="floater ${f.cls}">${f.text}</span>`).join('');
  const hand = c.hand.map((entry, i) =>
    cardHTML(run, entry, { handIndex: i, index: i, action: 'card', selected: i === run.selectedCard })).join('');
  const powers = c.powers.length
    ? `<div class="powers">🔆 ${c.powers.map((p) => p.name).join(' · ')}</div>` : '';
  return `<section class="screen combat-screen">
    <div class="harbor-scene">
      <div class="sun"></div><div class="waves"></div>
      <div class="fighter player">
        <div class="enemy-art">${creatureArt('keeper')}</div>
        <div class="enemy-name">You · Harbor Keeper</div>
        <div class="hpbar player-hp"><span class="hpfill" style="width:${(run.hp / run.maxHp) * 100}%"></span><span class="hptext">${run.hp} / ${run.maxHp} HP</span></div>
        <div class="chips">${statusChips(c)}</div>${playerFloaters}
      </div>
      <div class="enemies">${enemies}</div>
      ${c.banner ? `<div class="banner">${c.banner}</div>` : ''}
    </div>
    <div class="depth-strip">48 CARDS &middot; 14 CREATURES &middot; 15 FLOORS &middot; 12 RELICS &middot; 6 POTIONS</div>
    ${tideGaugeHTML(c.tide)}
    ${powers}
    <div class="combat-bar">
      <div class="energy-orb" title="Energy"><span class="energy-num">${c.energy}</span><span class="energy-label">ENERGY</span></div>
      <div class="piles">
        <span class="pile">🂠 Deck <b>${c.drawPile.length}</b></span>
        <span class="pile">🗑️ Discard <b>${c.discard.length}</b></span>
        <span class="pile">🔥 Exhaust <b>${c.exhaustPile.length}</b></span>
        <span class="pile">Turn <b>${c.turn}</b></span>
      </div>
      <div class="combat-hint">${targeting ? `🎯 Choose a target for ${selected.name} (Esc to cancel)` : 'Click a card · keys 1–5 select · Enter ends turn'}</div>
      <button type="button" class="end-turn" data-action="end-turn">END TURN ⏭️</button>
    </div>
    <div class="hand">${hand || '<div class="empty-hand">No cards in hand — end your turn.</div>'}</div>
  </section>`;
}
