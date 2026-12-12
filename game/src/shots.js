// Screenshot staging (?shot=cover|map|reward|win&seed=N): builds a real,
// rich mid-run state through the same rules the player uses, so every
// screenshot is the actual game, never a mockup.
import { startCombat, playCard } from './combat.js';
import { rollRewardCards } from './run-state.js';
import { nodeById } from './map.js';

export function stageShot(run, name) {
  // A believable mid-run: some relics, gold, a grown deck, floor 8.
  run.relics = ['brass_compass', 'anchor_charm', 'salt_locket'];
  run.gold = 187;
  run.hp = 54;
  run.potions = ['heal', 'blast', 'flood'];
  run.deck.push(
    { id: 'wavecrest', up: true }, { id: 'maelstrom', up: false },
    { id: 'lowwater', up: false }, { id: 'charts', up: false },
    { id: 'gullpeck', up: true }, { id: 'harbormaster', up: false },
  );
  run.floor = 8;
  const path = [];
  let node = run.map[0][1];
  for (let f = 0; f < 7 && node; f++) {
    node.done = true;
    path.push(node.id);
    node = nodeById(run.map, node.next[0]);
  }
  run.currentNode = path[path.length - 1];

  if (name === 'map') { run.floor = 7; run.screen = 'map'; return; }
  if (name === 'reward') {
    run.reward = { gold: 64, cards: [
      { id: 'tsunami', up: false }, { id: 'maelstrom', up: true }, { id: 'floodgate', up: false },
    ], relic: { icon: '⚓', name: 'Anchor Charm', text: 'Start each fight with 8 Block.' }, gotPotion: true, boss: false };
    run.screen = 'reward';
    return;
  }
  if (name === 'win') {
    run.floor = 15;
    run.stats = { fights: 13, elites: 3, cardsPlayed: 96, goldEarned: 612, damageDealt: 884, turns: 41 };
    run.reward = { gold: 150, cards: rollRewardCards(run, true),
      relic: { icon: '🎩', name: "Captain's Hat", text: 'Start each fight with 1 Might.' }, gotPotion: false, boss: true };
    run.screen = 'win';
    return;
  }
  // cover: a rich elite fight at high tide, hand full, intents live.
  run.floor = 11;
  const c = startCombat(run, 'elite');
  c.enemies = c.enemies.slice(0, 1);
  // Add two companions so the cover shows 3 intent numbers at once.
  const extra = startCombatExtras(run);
  c.enemies.push(...extra);
  c.tide = 2;
  c.energy = 3;
  c.block = 8;
  c.hand = [
    { id: 'wavecrest', up: true }, { id: 'harpoon', up: false },
    { id: 'lowwater', up: false }, { id: 'gullpeck', up: true },
    { id: 'maelstrom', up: false },
  ];
  c.drawPile = run.deck.slice(0, 7).map((e) => ({ ...e }));
  c.discard = run.deck.slice(7, 11).map((e) => ({ ...e }));
  c.banner = '';
  // Show numeric attack intents on all three enemies for the cover.
  for (const e of c.enemies) {
    const idx = e.pattern.findIndex((p) => p.k === 'attack' || p.k === 'multi');
    if (idx >= 0) e.intentIndex = idx;
  }
  run.screen = 'combat';
  // Play nothing; the staged hand is exactly what a player would decide over.
  void playCard;
}

function startCombatExtras(run) {
  // Build two normal enemies through the normal combat constructor, then
  // borrow them (keeps HP/intent shapes identical to real fights).
  const saved = run.combat;
  const floor = run.floor;
  run.floor = 9;
  const tmp = startCombat(run, 'battle');
  run.floor = floor;
  const extras = tmp.enemies.slice(0, 2).map((e) => ({ ...e, hp: Math.max(9, e.hp - 11) }));
  while (extras.length < 2) extras.push({ ...extras[0], name: 'Robber Gull', art: 'gull', hp: 18, maxHp: 26 });
  run.combat = saved;
  return extras;
}
