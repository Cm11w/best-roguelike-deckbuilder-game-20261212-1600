// 14 harbor creatures: 11 regular, 2 elites, 1 boss. Each has a readable
// rotating intent pattern; the number shown is live with the tide.
// Intent kinds: attack (amt), multi (amt x hits), block, buff (Might),
// debuff (Soggy/Exposed on you), salt (Saltrot on you), summon-less charge.
const E = (id, name, hp, tier, art, pattern, flavor) =>
  ({ id, name, hp, tier, art, pattern, flavor });

export const ENEMIES = [
  E('crab', 'Barnacle Crab', 34, 'normal', 'crab',
    [{ k: 'attack', amt: 7 }, { k: 'block', amt: 8 }, { k: 'attack', amt: 10 }],
    'Pays rent in barnacles.'),
  E('gull', 'Robber Gull', 26, 'normal', 'gull',
    [{ k: 'attack', amt: 5 }, { k: 'multi', amt: 3, hits: 2 }, { k: 'debuff', weak: 1 }],
    'Has your sandwich. And your dignity.'),
  E('eel', 'Lantern Eel', 30, 'normal', 'eel',
    [{ k: 'attack', amt: 8 }, { k: 'salt', amt: 2 }, { k: 'attack', amt: 6 }],
    'Its light attracts moths and lawsuits.'),
  E('jelly', 'Jelly Drifter', 38, 'normal', 'jelly',
    [{ k: 'debuff', weak: 2 }, { k: 'attack', amt: 9 }, { k: 'block', amt: 10 }],
    'Mostly water, entirely opinionated.'),
  E('urchin', 'Spike Urchin', 28, 'normal', 'urchin',
    [{ k: 'block', amt: 12 }, { k: 'attack', amt: 11 }, { k: 'attack', amt: 7 }],
    'A pincushion with a grudge.'),
  E('mussel', 'Mussel Brawler', 44, 'normal', 'mussel',
    [{ k: 'attack', amt: 9 }, { k: 'buff', amt: 2 }, { k: 'attack', amt: 12 }],
    'Flexes. The shell does the talking.'),
  E('octo', 'Pickpocket Octopus', 36, 'normal', 'octo',
    [{ k: 'multi', amt: 4, hits: 2 }, { k: 'debuff', vuln: 2 }, { k: 'attack', amt: 10 }],
    'Eight hands, none of them honest.'),
  E('puffer', 'Puffer Braggart', 32, 'normal', 'puffer',
    [{ k: 'buff', amt: 3 }, { k: 'attack', amt: 13 }, { k: 'block', amt: 6 }],
    'Inflates before every argument.'),
  E('seahorse', 'Seahorse Lancer', 30, 'normal', 'seahorse',
    [{ k: 'attack', amt: 6 }, { k: 'attack', amt: 6 }, { k: 'multi', amt: 5, hits: 2 }],
    'Tiny lance, enormous confidence.'),
  E('starfish', 'Starfish Cultist', 40, 'normal', 'star',
    [{ k: 'salt', amt: 3 }, { k: 'attack', amt: 8 }, { k: 'buff', amt: 2 }],
    'Chants to the tide. The tide chants back.'),
  E('ray', 'Manta Tollkeeper', 46, 'normal', 'ray',
    [{ k: 'attack', amt: 12 }, { k: 'block', amt: 12 }, { k: 'debuff', weak: 2 }],
    'No coin, no crossing. No exceptions.'),
  E('elite_crab', 'CAPTAIN CLAW', 92, 'elite', 'crab',
    [{ k: 'attack', amt: 13 }, { k: 'block', amt: 16 }, { k: 'multi', amt: 6, hits: 3 }, { k: 'buff', amt: 2 }],
    'Elite. Decorated. Delicious-looking.'),
  E('elite_bell', 'THE DROWNED BELL', 104, 'elite', 'bell',
    [{ k: 'salt', amt: 4 }, { k: 'attack', amt: 15 }, { k: 'debuff', vuln: 2 }, { k: 'attack', amt: 11 }],
    'Elite. It tolls for your ledger.'),
  E('boss', 'ADMIRAL UNDERTOW', 156, 'boss', 'admiral',
    [{ k: 'attack', amt: 14 }, { k: 'debuff', weak: 2 }, { k: 'charge' },
     { k: 'big', amt: 26 }, { k: 'block', amt: 18 }, { k: 'multi', amt: 7, hits: 3 }],
    'Boss. Below half HP he floods the harbor: tide locks at +3 for a turn.'),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

/** Encounter table by floor band; returns enemy ids for one fight. */
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['boss'];
  if (kind === 'elite') {
    const elite = rng.pick(['elite_crab', 'elite_bell']);
    return floor >= 10 ? [elite, rng.pick(['gull', 'eel', 'seahorse'])] : [elite];
  }
  const early = [['crab'], ['gull', 'gull'], ['eel'], ['jelly'], ['urchin', 'gull']];
  const mid = [['mussel'], ['octo', 'gull'], ['puffer', 'eel'], ['seahorse', 'seahorse'], ['starfish', 'jelly']];
  const late = [['ray', 'gull'], ['mussel', 'octo'], ['starfish', 'puffer'], ['ray'], ['octo', 'eel', 'gull']];
  return rng.pick(floor <= 4 ? early : floor <= 9 ? mid : late).slice();
}
