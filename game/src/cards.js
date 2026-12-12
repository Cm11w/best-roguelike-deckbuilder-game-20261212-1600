// The 48-card pool. Playing an Attack raises the tide +1, a Skill lowers it
// -1, a Power leaves it; `tide` adds an extra shift on top. `tb` is the
// Tidebound bonus that fires only at extreme tide (|tide| >= 2).
// Fields: dmg/hits, block, draw, energy, heal, gold, vuln (Exposed), weak
// (Soggy), salt (Saltrot, poison-like), might (strength), selfBlock etc.
// `up` overrides fields for the upgraded (+) version.
const C = (id, name, cost, type, rarity, target, fx, text, up) =>
  ({ id, name, cost, type, rarity, target, ...fx, text, up: up || {} });

export const CARDS = [
  // ---- Starter / common attacks ----
  C('harpoon', 'Harpoon Jab', 1, 'attack', 'starter', 'enemy', { dmg: 6 }, 'Deal {d} damage.', { dmg: 9 }),
  C('oar', 'Oar Swing', 1, 'attack', 'common', 'enemy', { dmg: 7 }, 'Deal {d} damage.', { dmg: 10 }),
  C('gullpeck', 'Gull Peck Flurry', 1, 'attack', 'common', 'enemy', { dmg: 3, hits: 3 }, 'Deal {d} damage 3 times.', { dmg: 4 }),
  C('bucket', 'Bucket of Eels', 1, 'attack', 'common', 'all', { dmg: 4 }, 'Deal {d} damage to ALL enemies.', { dmg: 6 }),
  C('anchor', 'Drop Anchor', 2, 'attack', 'common', 'enemy', { dmg: 13, tide: 1 }, 'Deal {d} damage. Tide +1 extra.', { dmg: 17 }),
  C('netcast', 'Net Cast', 1, 'attack', 'common', 'enemy', { dmg: 4, weak: 2 }, 'Deal {d} damage. Apply 2 Soggy.', { dmg: 6, weak: 3 }),
  C('lantern', 'Lantern Smash', 1, 'attack', 'common', 'enemy', { dmg: 5, vuln: 2 }, 'Deal {d} damage. Apply 2 Exposed.', { dmg: 7, vuln: 3 }),
  C('saltspray', 'Salt Spray', 1, 'attack', 'common', 'enemy', { dmg: 3, salt: 3 }, 'Deal {d} damage. Apply 3 Saltrot.', { salt: 5 }),
  C('wavecrest', 'Wavecrest Cut', 1, 'attack', 'common', 'enemy', { dmg: 6, tb: { dmg: 5 } }, 'Deal {d} damage. Tidebound: +5 more.', { dmg: 8 }),
  C('dockhook', 'Dock Hook', 0, 'attack', 'common', 'enemy', { dmg: 4 }, 'Deal {d} damage.', { dmg: 6 }),
  C('crabclaw', 'Borrowed Claw', 1, 'attack', 'common', 'enemy', { dmg: 8, selfWeak: 1 }, 'Deal {d} damage. Gain 1 Soggy.', { dmg: 11 }),
  C('tidepush', 'Tide Push', 1, 'attack', 'common', 'all', { dmg: 5, tide: 1 }, 'Deal {d} to ALL. Tide +1 extra.', { dmg: 7 }),
  // ---- Common skills ----
  C('bulwark', 'Bulwark Plank', 1, 'skill', 'starter', 'self', { block: 5 }, 'Gain {b} Block.', { block: 8 }),
  C('sailcloth', 'Sailcloth Wrap', 1, 'skill', 'common', 'self', { block: 7 }, 'Gain {b} Block.', { block: 10 }),
  C('lowwater', 'Low Water Stance', 1, 'skill', 'common', 'self', { block: 5, tide: -1, tb: { block: 5 } }, 'Gain {b} Block. Tide -1 extra. Tidebound: +5 Block.', { block: 7 }),
  C('charts', 'Read the Charts', 1, 'skill', 'common', 'self', { draw: 2 }, 'Draw 2 cards.', { draw: 3 }),
  C('rigging', 'Quick Rigging', 0, 'skill', 'common', 'self', { block: 3, draw: 1 }, 'Gain {b} Block. Draw 1.', { block: 5 }),
  C('bailout', 'Bail Out', 1, 'skill', 'common', 'self', { block: 4, energy: 1 }, 'Gain {b} Block. Gain 1 Energy.', { block: 7 }),
  C('brine', 'Brine Poultice', 1, 'skill', 'common', 'self', { heal: 4, exhaust: true }, 'Heal 4 HP. Exhaust.', { heal: 7 }),
  C('ledger', 'Ledger Entry', 1, 'skill', 'common', 'self', { gold: 12, exhaust: true }, 'Gain 12 Gold. Exhaust.', { gold: 20 }),
  C('ebbflow', 'Ebb and Flow', 0, 'skill', 'common', 'self', { tideChoice: true, draw: 1 }, 'Shift tide 2 toward either extreme. Draw 1.', { draw: 2 }),
  C('foghorn', 'Foghorn Blast', 1, 'skill', 'common', 'all', { weak: 2 }, 'Apply 2 Soggy to ALL enemies.', { weak: 3 }),
  C('tarpaulin', 'Tarpaulin', 2, 'skill', 'common', 'self', { block: 13 }, 'Gain {b} Block.', { block: 17 }),
  C('secondwind', 'Second Wind', 1, 'skill', 'common', 'self', { energy: 2, exhaust: true }, 'Gain 2 Energy. Exhaust.', { energy: 3 }),
  // ---- Uncommon ----
  C('maelstrom', 'Maelstrom Spin', 2, 'attack', 'uncommon', 'all', { dmg: 9, tb: { dmg: 6 } }, 'Deal {d} to ALL. Tidebound: +6 more.', { dmg: 12 }),
  C('riptide', 'Riptide Lunge', 2, 'attack', 'uncommon', 'enemy', { dmg: 16, tide: 1 }, 'Deal {d} damage. Tide +1 extra.', { dmg: 21 }),
  C('barnacle', 'Barnacle Barrage', 2, 'attack', 'uncommon', 'enemy', { dmg: 4, hits: 4 }, 'Deal {d} damage 4 times.', { dmg: 5 }),
  C('undertow', 'Undertow Grasp', 1, 'attack', 'uncommon', 'enemy', { dmg: 6, salt: 4, tide: -1 }, 'Deal {d}. Apply 4 Saltrot. Tide -1 extra.', { dmg: 8, salt: 6 }),
  C('glassfloat', 'Glass Float Bomb', 1, 'attack', 'uncommon', 'all', { dmg: 6, vuln: 1 }, 'Deal {d} to ALL. Apply 1 Exposed to ALL.', { dmg: 8, vuln: 2 }),
  C('keelhauling', 'Keelhauling', 2, 'attack', 'uncommon', 'enemy', { dmg: 11, draw: 2 }, 'Deal {d} damage. Draw 2.', { dmg: 14 }),
  C('harbormaster', 'Harbor Master', 1, 'skill', 'uncommon', 'self', { block: 6, draw: 2 }, 'Gain {b} Block. Draw 2.', { block: 9 }),
  C('stillwater', 'Stillwater Meditation', 1, 'skill', 'uncommon', 'self', { tideSet: 0, block: 8, draw: 1 }, 'Set tide to 0. Gain {b} Block. Draw 1.', { block: 11, draw: 2 }),
  C('floodgate', 'Open the Floodgate', 1, 'skill', 'uncommon', 'self', { tideSet: 3, exhaust: true }, 'Set tide to +3 FLOOD. Exhaust.', { cost: 0 }),
  C('drainbasin', 'Drain the Basin', 1, 'skill', 'uncommon', 'self', { tideSet: -3, block: 6, exhaust: true }, 'Set tide to -3 EBB. Gain {b} Block. Exhaust.', { block: 10 }),
  C('moonpool', 'Moonpool', 2, 'power', 'uncommon', 'self', { power: 'moonpool' }, 'Power: at extreme tide, draw 1 extra each turn.', { cost: 1 }),
  C('lighthouse', 'Lighthouse Beam', 1, 'power', 'uncommon', 'self', { power: 'lighthouse' }, 'Power: your first Attack each turn applies 1 Exposed.', { cost: 0 }),
  C('ballast', 'Iron Ballast', 1, 'power', 'uncommon', 'self', { power: 'ballast' }, 'Power: gain 3 Block at start of your turn.', { powerAmt: 5 }),
  C('gullfriend', 'Gull Friend', 1, 'power', 'uncommon', 'self', { power: 'gullfriend' }, 'Power: a gull pecks a random enemy for 4 each turn.', { powerAmt: 6 }),
  C('saltcure', 'Salt Cure', 1, 'skill', 'uncommon', 'self', { heal: 6, block: 4, exhaust: true }, 'Heal 6. Gain {b} Block. Exhaust.', { heal: 9, block: 6 }),
  C('smuggler', "Smuggler's Cut", 1, 'skill', 'uncommon', 'self', { gold: 18, draw: 1, exhaust: true }, 'Gain 18 Gold. Draw 1. Exhaust.', { gold: 26, draw: 2 }),
  // ---- Rare ----
  C('admiralblow', "Admiral's Broadside", 3, 'attack', 'rare', 'all', { dmg: 14, hits: 2 }, 'Deal {d} damage to ALL, twice.', { dmg: 17 }),
  C('tsunami', 'Ledger Tsunami', 3, 'attack', 'rare', 'enemy', { dmg: 24, tb: { dmg: 12 } }, 'Deal {d} damage. Tidebound: +12 more.', { dmg: 30 }),
  C('kraken', 'Kraken Handshake', 2, 'attack', 'rare', 'enemy', { dmg: 10, vuln: 3, weak: 2, salt: 3 }, 'Deal {d}. Apply 3 Exposed, 2 Soggy, 3 Saltrot.', { dmg: 13 }),
  C('perfectstorm', 'Perfect Storm', 2, 'power', 'rare', 'self', { power: 'storm' }, 'Power: Attacks deal +3 damage. Skills gain +3 Block.', { cost: 1 }),
  C('tidalengine', 'Tidal Engine', 2, 'power', 'rare', 'self', { power: 'engine' }, 'Power: whenever tide reaches an extreme, gain 1 Energy.', { cost: 1 }),
  C('goldenhour', 'Golden Hour', 2, 'skill', 'rare', 'self', { draw: 4, energy: 2, exhaust: true }, 'Draw 4. Gain 2 Energy. Exhaust.', { draw: 5 }),
  C('unsinkable', 'Unsinkable', 2, 'skill', 'rare', 'self', { block: 18, heal: 5 }, 'Gain {b} Block. Heal 5.', { block: 24, heal: 8 }),
  C('kingtide', 'King Tide', 2, 'attack', 'rare', 'all', { dmg: 12, tideSet: 3 }, 'Deal {d} to ALL. Set tide to +3.', { dmg: 16 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = ['harpoon', 'harpoon', 'harpoon', 'harpoon', 'harpoon',
  'bulwark', 'bulwark', 'bulwark', 'bulwark', 'wavecrest'];
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

/** A deck entry: {id, up}. Resolved card merges upgrade overrides. */
export function resolveCard(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, up: false };
  const merged = { ...base, ...base.up, up: true };
  merged.name = base.name + '+';
  return merged;
}

/** Tide shift a card causes before its effect resolves. */
export function cardTideShift(card, currentTide) {
  if (card.tideSet !== undefined) return card.tideSet - currentTide;
  if (card.tideChoice) return currentTide >= 0 ? 2 : -2;
  const base = card.type === 'attack' ? 1 : card.type === 'skill' ? -1 : 0;
  return base + (card.tide || 0);
}
