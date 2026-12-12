// Relics, potions and harbor events. Relic effects are flags combat.js and
// run-state.js check by id, so every relic here does something real.
export const RELICS = [
  { id: 'brass_compass', name: 'Brass Compass', icon: '🧭', text: 'Start each fight at tide +1.' },
  { id: 'anchor_charm', name: 'Anchor Charm', icon: '⚓', text: 'Start each fight with 8 Block.' },
  { id: 'gull_feather', name: 'Gull Feather', icon: '🪶', text: 'Draw 1 extra card on turn 1.' },
  { id: 'coffee', name: 'Dock Coffee', icon: '☕', text: 'Gain 1 extra Energy on turn 1.' },
  { id: 'tide_chart', name: 'Tide Chart', icon: '🗺️', text: 'Extreme tide bonuses are +1 stronger.' },
  { id: 'salt_locket', name: 'Salt Locket', icon: '🧂', text: 'Heal 4 HP after every fight.' },
  { id: 'gold_tooth', name: 'Gold Tooth', icon: '🦷', text: 'Gain 25% more Gold from fights.' },
  { id: 'iron_mug', name: 'Iron Mug', icon: '🍺', text: '+10 Max HP (and heal 10 now).' },
  { id: 'merchant_stamp', name: 'Merchant Stamp', icon: '🏷️', text: 'Shop prices are 20% cheaper.' },
  { id: 'barnacle_shield', name: 'Barnacle Shield', icon: '🛡️', text: 'Gain 2 Block whenever tide hits an extreme.' },
  { id: 'captains_hat', name: "Captain's Hat", icon: '🎩', text: 'Start each fight with 1 Might.' },
  { id: 'lucky_float', name: 'Lucky Float', icon: '🛟', text: 'Potions drop twice as often.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'heal', name: 'Chowder Flask', icon: '🍲', price: 50, text: 'Heal 14 HP.' },
  { id: 'energy', name: 'Espresso Shot', icon: '⚡', price: 55, text: 'Gain 2 Energy.' },
  { id: 'block', name: 'Barnacle Brew', icon: '🧱', price: 45, text: 'Gain 14 Block.' },
  { id: 'blast', name: 'Powder Keg', icon: '💣', price: 60, text: 'Deal 12 damage to ALL enemies.' },
  { id: 'draw', name: 'Ink Tonic', icon: '🖋️', price: 45, text: 'Draw 3 cards.' },
  { id: 'flood', name: 'Bottled Flood', icon: '🌊', price: 50, text: 'Set tide to +3 and gain 1 Energy.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const EVENTS = [
  { id: 'wreck', title: 'A Wrecked Dinghy', art: '⛵',
    body: 'A dinghy lies belly-up on the mudflats, its lockbox glinting in the sun.',
    choices: [
      { label: 'Pry the lockbox (+45 Gold, take 6 damage)', fx: { gold: 45, damage: 6 } },
      { label: 'Salvage the sail (gain a random card)', fx: { card: true } },
      { label: 'Leave it to the tide', fx: {} },
    ] },
  { id: 'shrine', title: 'Shrine of the Slack Water', art: '🕯️',
    body: 'Candles float in a stone basin. The water is perfectly, suspiciously still.',
    choices: [
      { label: 'Pray (heal 16 HP)', fx: { heal: 16 } },
      { label: 'Offer 40 Gold (upgrade a random card)', fx: { gold: -40, upgrade: true } },
      { label: 'Splash and go', fx: {} },
    ] },
  { id: 'gullparley', title: 'Gull Parliament', art: '🐦',
    body: 'Forty gulls debate your fate on the pier railing. The vote is close.',
    choices: [
      { label: 'Bribe them with fries (-25 Gold, gain a relic)', fx: { gold: -25, relic: true } },
      { label: 'Out-stare the speaker (gain 30 Gold)', fx: { gold: 30 } },
      { label: 'Retreat slowly', fx: {} },
    ] },
  { id: 'tidepool', title: 'Glowing Tide Pool', art: '✨',
    body: 'The pool glows turquoise. Something in it is humming your name.',
    choices: [
      { label: 'Drink (+8 Max HP, take 5 damage)', fx: { maxHp: 8, damage: 5 } },
      { label: 'Bottle it (gain a potion)', fx: { potion: true } },
      { label: 'Admire from a distance', fx: {} },
    ] },
  { id: 'smuggler', title: 'The Smuggler', art: '🦑',
    body: 'A hooded figure offers a card from under a very suspicious coat.',
    choices: [
      { label: 'Buy the mystery card (-35 Gold)', fx: { gold: -35, card: true, rare: true } },
      { label: 'Report them (+20 Gold reward)', fx: { gold: 20 } },
      { label: 'Walk on', fx: {} },
    ] },
  { id: 'lighthouse', title: 'The Old Lighthouse', art: '🗼',
    body: 'The keeper is asleep. The lamp room door stands open, stairs inviting.',
    choices: [
      { label: 'Climb and rest (heal 12, upgrade a card)', fx: { heal: 12, upgrade: true } },
      { label: 'Search the stores (+35 Gold, gain a potion)', fx: { gold: 35, potion: true } },
      { label: 'Let the keeper sleep', fx: {} },
    ] },
];
