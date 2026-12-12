// Boot + controller: owns the run, routes clicks/keys to the rules in
// combat.js / run-state.js, and re-renders. ?seed=N fixes the run;
// ?shot=cover|map|reward|win stages a screenshot scene (see shots.js).
import { createRandom } from './random.js';
import { newRun, makeShop, rollEvent, applyEventChoice, gainGold, heal } from './run-state.js';
import { startCombat, playCard, endTurn, usePotion } from './combat.js';
import { resolveCard } from './cards.js';
import { nodeById } from './map.js';
import { REST_HEAL_FRACTION, SHOP_REMOVE_PRICE } from './config.js';
import { topBarHTML, titleHTML, rewardHTML, shopHTML, restHTML, eventHTML, winHTML, loseHTML, deckListHTML } from './render-screens.js';
import { mapHTML } from './render-map.js';
import { combatHTML } from './render-combat.js';
import { bindKeyboard } from './input.js';
import { beep, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1000000);
let run = newRun(createRandom(seed), seed);
let pendingDeckAction = null; // 'upgrade' | 'remove' while a deck list is open

const app = document.getElementById('app');

function render() {
  const screens = {
    title: titleHTML, map: mapHTML, combat: combatHTML, reward: rewardHTML,
    shop: shopHTML, rest: restHTML, event: eventHTML, win: winHTML, lose: loseHTML,
  };
  app.innerHTML = topBarHTML(run) +
    (run.message ? `<div class="toast">${run.message}</div>` : '') +
    screens[run.screen](run);
  if (pendingDeckAction) {
    const slot = document.getElementById('deck-list');
    if (slot) {
      slot.innerHTML = `<h3 class="choose">${pendingDeckAction === 'upgrade' ? 'Choose a card to upgrade:' : 'Choose a card to remove:'}</h3>` +
        `<div class="card-row wrap">${deckListHTML(run, 'deck-pick', pendingDeckAction === 'upgrade' ? (e) => !e.up : null)}</div>`;
    }
  }
}

function toast(message) { run.message = message; }

function enterNode(id) {
  const node = nodeById(run.map, id);
  if (!node) return;
  node.done = true;
  run.currentNode = id;
  run.floor = node.floor;
  run.selectedCard = -1;
  run.message = '';
  pendingDeckAction = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type === 'battle' ? 'battle' : node.type);
    run.screen = 'combat';
    beep('hit');
  } else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'rest') { run.screen = 'rest'; }
  else { run.event = rollEvent(run); run.screen = 'event'; }
  render();
}

function tryPlayCard(index, target) {
  const entry = run.combat.hand[index];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.target === 'enemy' && !target) {
    run.selectedCard = run.selectedCard === index ? -1 : index;
    beep('click');
    render();
    return;
  }
  const result = playCard(run, index, target);
  run.selectedCard = -1;
  if (!result.ok) { toast(result.why === 'not enough energy' ? '⚡ Not enough Energy!' : result.why); beep('hurt'); }
  else beep(card.dmg ? 'hit' : card.gold ? 'coin' : 'play');
  render();
  scheduleFloaterCleanup();
}

let floaterTimer = null;
function scheduleFloaterCleanup() {
  clearTimeout(floaterTimer);
  floaterTimer = setTimeout(() => {
    if (run.combat) { run.combat.floaters = []; run.combat.banner = ''; }
    if (run.screen === 'combat') render();
  }, 1100);
}

const actions = {
  start() { run.screen = 'map'; beep('coin'); render(); },
  again() {
    const nextSeed = Math.floor(Math.random() * 1000000);
    run = newRun(createRandom(nextSeed), nextSeed);
    run.screen = 'map';
    pendingDeckAction = null;
    render();
  },
  mute() { toggleMute(); render(); },
  node(el) { enterNode(el.dataset.id); },
  card(el) { tryPlayCard(Number(el.dataset.index)); },
  enemy(el) {
    const target = run.combat.enemies[Number(el.dataset.index)];
    if (run.selectedCard >= 0) tryPlayCard(run.selectedCard, target);
  },
  'end-turn'() {
    endTurn(run);
    run.selectedCard = -1;
    beep(run.screen === 'lose' ? 'hurt' : 'block');
    render();
    scheduleFloaterCleanup();
  },
  potion(el) { if (usePotion(run, Number(el.dataset.index))) beep('coin'); render(); scheduleFloaterCleanup(); },
  'reward-card'(el) {
    const entry = run.reward.cards[Number(el.dataset.index)];
    run.deck.push(entry);
    toast(`Added ${resolveCard(entry).name} to your deck.`);
    run.screen = 'map';
    beep('coin');
    render();
  },
  'reward-skip'() { run.screen = 'map'; render(); },
  leave() { pendingDeckAction = null; run.screen = 'map'; render(); },
  'buy-card'(el) {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (run.gold < item.price || item.sold) return;
    gainGold(run, -item.price);
    item.sold = true;
    run.deck.push(item.entry);
    toast(`Bought ${resolveCard(item.entry).name}.`);
    beep('coin');
    render();
  },
  'buy-potion'(el) {
    const item = run.shop.potions[Number(el.dataset.index)];
    if (run.gold < item.price || item.sold) return;
    if (run.potions.length >= 3) { toast('Potion belt is full (3).'); render(); return; }
    gainGold(run, -item.price);
    item.sold = true;
    run.potions.push(item.id);
    beep('coin');
    render();
  },
  'remove-card'() { pendingDeckAction = 'remove'; render(); },
  'rest-heal'() {
    heal(run, Math.floor(run.maxHp * REST_HEAL_FRACTION));
    toast('You rest. The chowder was excellent.');
    run.screen = 'map';
    render();
  },
  'rest-upgrade'() { pendingDeckAction = 'upgrade'; render(); },
  'deck-pick'(el) {
    const index = Number(el.dataset.index);
    if (pendingDeckAction === 'upgrade') {
      run.deck[index].up = true;
      toast(`Upgraded ${resolveCard(run.deck[index]).name}!`);
      pendingDeckAction = null;
      run.screen = 'map';
    } else if (pendingDeckAction === 'remove') {
      if (run.gold < SHOP_REMOVE_PRICE) { toast('Not enough Gold.'); }
      else {
        gainGold(run, -SHOP_REMOVE_PRICE);
        const [gone] = run.deck.splice(index, 1);
        run.shop.removed = true;
        toast(`Removed ${resolveCard(gone).name} from your deck.`);
      }
      pendingDeckAction = null;
    }
    beep('coin');
    render();
  },
  'event-choice'(el) {
    const choice = run.event.choices[Number(el.dataset.index)];
    const result = applyEventChoice(run, choice);
    toast(result);
    beep('coin');
    run.screen = run.hp <= 0 ? 'lose' : 'map';
    render();
  },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

bindKeyboard((kind, index) => {
  if (run.screen !== 'combat') return;
  if (kind === 'card-key') tryPlayCard(index);
  else if (kind === 'end-turn-key') actions['end-turn']();
  else if (kind === 'cancel') { run.selectedCard = -1; render(); }
});

// Scale the fixed 1280x800 stage to fit any window, letterboxed.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  app.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const shot = params.get('shot');
if (shot) {
  stageShot(run, shot);
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  render();
}
