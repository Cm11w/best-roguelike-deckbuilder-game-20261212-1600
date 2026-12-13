// Non-combat screens: title, reward, shop, rest, event, win and lose,
// plus the always-visible run top bar (HP, gold, floor, deck, relics, potions).
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { cardHTML } from './render-cards.js';
import { creatureArt } from './art.js';
import { isMuted } from './audio.js';
import { REST_HEAL_FRACTION, SHOP_REMOVE_PRICE } from './config.js';

export function topBarHTML(run) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${r.name}: ${r.text}">${r.icon}</span>`;
  }).join('') || '<span class="relic-none">no relics yet</span>';
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    const usable = run.screen === 'combat';
    return `<button type="button" class="potion" ${usable ? `data-action="potion" data-index="${i}"` : 'disabled'}
      title="${p.name}: ${p.text}${usable ? ' (click to use)' : ''}">${p.icon}</button>`;
  }).join('');
  return `<header class="topbar">
    <span class="logo">🌊 TIDELEDGER</span>
    <span class="stat hp">❤️ ${run.hp}/${run.maxHp}</span>
    <span class="stat gold">🪙 ${run.gold} Gold</span>
    <span class="stat">⚓ Floor ${Math.max(1, run.floor)}/15</span>
    <span class="stat">🂠 Deck ${run.deck.length}</span>
    <span class="relics"><span class="relic-label">Relics ${run.relics.length}/12</span>${relics}</span>
    <span class="potions">${potions}</span>
    <button type="button" class="mute" data-action="mute">${isMuted() ? '🔇 Sound off' : '🔊 Sound on'}</button>
  </header>`;
}

export function titleHTML(run) {
  return `<section class="screen title-screen">
    <div class="title-creatures">${creatureArt('crab')}${creatureArt('keeper')}${creatureArt('gull')}</div>
    <h1 class="game-title">TIDELEDGER</h1>
    <p class="tagline">A roguelike deckbuilder where <b>every card moves the tide</b>.</p>
    <div class="howto">
      <p>⚔️ <b>Attacks raise the tide +1.</b> 🛡️ <b>Skills lower it −1.</b> Order is everything.</p>
      <p>🌊 <b>High tide (+2…):</b> attacks deal +2 — yours <i>and</i> theirs. &nbsp; 🏖️ <b>Low tide (−2…):</b> Block +3, enemy attacks −2.</p>
      <p>✨ <b>Tidebound</b> cards gain a bonus at either extreme. Watch the intent numbers change as you play.</p>
      <p>🗺️ Climb 15 harbor floors: battles, elites, events, rests and shops — then face <b>Admiral Undertow</b>.</p>
      <p class="counts">48 cards · 14 creatures · 15 floors · 12 relics · 6 potions · 6 events · seeded runs</p>
    </div>
    <button type="button" class="big-button" data-action="start">⚓ START RUN (seed ${run.seed})</button>
    <p class="keys">Mouse or keys 1–5 + Enter · Esc cancels · potions are clickable in combat</p>
  </section>`;
}

export function rewardHTML(run) {
  const r = run.reward;
  const cards = r.cards.map((entry, i) =>
    cardHTML(run, entry, { action: 'reward-card', index: i })).join('');
  return `<section class="screen reward-screen">
    <h2 class="screen-title">🎉 Victory on Floor ${run.floor}!</h2>
    <p class="screen-sub">+${r.gold} Gold${r.gotPotion ? ' · +1 potion' : ''}${r.relic ? ` · Relic: ${r.relic.icon} ${r.relic.name} — ${r.relic.text}` : ''}</p>
    <h3 class="choose">Choose 1 card for your deck:</h3>
    <div class="card-row">${cards}</div>
    <button type="button" class="big-button secondary" data-action="reward-skip">Skip card → back to map</button>
  </section>`;
}

export function shopHTML(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">SOLD</div>'
    : `<div class="shop-item">${cardHTML(run, item.entry, { small: true })}
       <button type="button" class="buy" data-action="buy-card" data-index="${i}" ${run.gold < item.price ? 'disabled' : ''}>Buy · 🪙 ${item.price}</button></div>`).join('');
  const potions = s.potions.map((item, i) => {
    const p = POTION_BY_ID[item.id];
    return item.sold ? '<div class="sold-slot">SOLD</div>'
      : `<div class="shop-potion"><span class="shop-potion-icon">${p.icon}</span><b>${p.name}</b><span>${p.text}</span>
         <button type="button" class="buy" data-action="buy-potion" data-index="${i}" ${run.gold < item.price ? 'disabled' : ''}>Buy · 🪙 ${item.price}</button></div>`;
  }).join('');
  return `<section class="screen shop-screen">
    <h2 class="screen-title">🛒 The Smuggler's Stall — Floor ${run.floor}</h2>
    <p class="screen-sub">You have 🪙 ${run.gold} Gold. No refunds, no questions.</p>
    <div class="card-row">${cards}</div>
    <div class="shop-row">${potions}
      <div class="shop-potion"><span class="shop-potion-icon">✂️</span><b>Card Removal</b><span>Remove 1 card from your deck (${run.deck.length} cards).</span>
      ${s.removed ? '<span class="sold">DONE</span>' : `<button type="button" class="buy" data-action="remove-card" ${run.gold < SHOP_REMOVE_PRICE ? 'disabled' : ''}>Remove · 🪙 ${SHOP_REMOVE_PRICE}</button>`}</div>
    </div>
    <div class="deck-list" id="deck-list"></div>
    <button type="button" class="big-button secondary" data-action="leave">Leave shop → map</button>
  </section>`;
}

export function deckListHTML(run, action, filter) {
  const items = run.deck.map((entry, i) => ({ entry, i }))
    .filter(({ entry }) => !filter || filter(entry))
    .map(({ entry, i }) => cardHTML(run, entry, { action, index: i, small: true })).join('');
  return items || '<p class="screen-sub">Nothing here.</p>';
}

export function restHTML(run) {
  const healAmt = Math.floor(run.maxHp * REST_HEAL_FRACTION);
  return `<section class="screen rest-screen">
    <h2 class="screen-title">🔥 Rest Dock — Floor ${run.floor}</h2>
    <p class="screen-sub">Chowder simmers. Gulls nap. Choose one:</p>
    <div class="choice-row">
      <button type="button" class="choice-card" data-action="rest-heal">🍲<b>Rest</b><span>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)})</span></button>
      <button type="button" class="choice-card" data-action="rest-upgrade">🔨<b>Upgrade</b><span>Upgrade 1 card in your deck to its + version</span></button>
    </div>
    <div class="deck-list" id="deck-list"></div>
  </section>`;
}

export function eventHTML(run) {
  const ev = run.event;
  const choices = ev.choices.map((ch, i) =>
    `<button type="button" class="choice-card wide" data-action="event-choice" data-index="${i}"><span>${ch.label}</span></button>`).join('');
  return `<section class="screen event-screen">
    <div class="event-art">${ev.art}</div>
    <h2 class="screen-title">${ev.title}</h2>
    <p class="event-body">${ev.body}</p>
    <div class="choice-col">${choices}</div>
  </section>`;
}

function statsHTML(run) {
  const s = run.stats;
  return `<div class="run-stats">
    <span>⚔️ Fights won <b>${s.fights}</b></span><span>👑 Elites <b>${s.elites}</b></span>
    <span>🂠 Cards played <b>${s.cardsPlayed}</b></span><span>💥 Damage dealt <b>${s.damageDealt}</b></span>
    <span>🪙 Gold earned <b>${s.goldEarned}</b></span><span>🔁 Turns <b>${s.turns}</b></span>
    <span>⚓ Floor reached <b>${run.floor}/15</b></span><span>🂠 Final deck <b>${run.deck.length} cards</b></span>
  </div>`;
}

export function winHTML(run) {
  return `<section class="screen end-screen win">
    <div class="title-creatures">${creatureArt('keeper')}${creatureArt('admiral')}</div>
    <h1 class="game-title small">🏆 THE HARBOR IS YOURS!</h1>
    <p class="tagline">Admiral Undertow signs the ledger, grumbles, and sails into the sunset.
    ${run.reward && run.reward.relic ? `Final relic: ${run.reward.relic.icon} ${run.reward.relic.name}.` : ''}</p>
    ${statsHTML(run)}
    <button type="button" class="big-button" data-action="again">⚓ Sail again (new run)</button>
  </section>`;
}

export function loseHTML(run) {
  return `<section class="screen end-screen lose">
    <div class="title-creatures">${creatureArt('jelly')}${creatureArt('bell')}</div>
    <h1 class="game-title small">🌊 THE TIDE TAKES THE LEDGER</h1>
    <p class="tagline">You fell on Floor ${run.floor} of 15. The gulls hold a small, respectful parade.</p>
    ${statsHTML(run)}
    <button type="button" class="big-button" data-action="again">⚓ Try another run</button>
  </section>`;
}
