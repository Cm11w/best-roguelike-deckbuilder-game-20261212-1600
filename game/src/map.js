// Branching harbor map: 15 floors, each floor 3-4 nodes wired to the next.
// Floor 1 is always a fight, floor 14 a rest, floor 15 the boss. Elites,
// shops and events are seeded into the middle floors.
import { FLOORS } from './config.js';

export const NODE_ICON = { battle: '⚔️', elite: '👑', event: '❓', rest: '🔥', shop: '🛒', boss: '🔱' };
export const NODE_LABEL = { battle: 'Battle', elite: 'ELITE', event: 'Event', rest: 'Rest', shop: 'Shop', boss: 'BOSS' };

export function generateMap(rng) {
  const floors = [];
  for (let f = 1; f <= FLOORS; f++) {
    const count = f === FLOORS ? 1 : f === 1 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (f === FLOORS) type = 'boss';
      else if (f === FLOORS - 1) type = 'rest';
      else if (f > 1) {
        const roll = rng.next();
        if ((f === 6 || f === 11) && roll < 0.45) type = 'elite';
        else if (roll < 0.16) type = 'event';
        else if (roll < 0.28) type = 'rest';
        else if (roll < 0.38) type = 'shop';
        else if (roll < 0.44 && f >= 5) type = 'elite';
      }
      nodes.push({ id: `f${f}n${i}`, floor: f, index: i, type, next: [], done: false });
    }
    floors.push(nodes);
  }
  // Guarantee at least one elite, shop and event on the way up.
  const force = (floor, type) => { floors[floor - 1][rng.int(0, floors[floor - 1].length - 1)].type = type; };
  force(6, 'elite'); force(11, 'elite'); force(5, 'shop'); force(9, 'shop'); force(3, 'event'); force(8, 'event');
  // Wire edges: each node links to the 1-2 nearest nodes on the next floor,
  // then repair so every next-floor node has at least one parent.
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const node of cur) {
      const x = cur.length === 1 ? 0.5 : node.index / (cur.length - 1);
      const sorted = nxt.slice().sort((a, b) => {
        const ax = nxt.length === 1 ? 0.5 : a.index / (nxt.length - 1);
        const bx = nxt.length === 1 ? 0.5 : b.index / (nxt.length - 1);
        return Math.abs(ax - x) - Math.abs(bx - x);
      });
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of nxt) {
      if (!cur.some((n) => n.next.includes(target.id))) {
        rng.pick(cur).next.push(target.id);
      }
    }
  }
  return floors;
}

export function nodeById(floors, id) {
  for (const floor of floors) for (const n of floor) if (n.id === id) return n;
  return null;
}

/** Node ids the player may click now: floor 1 at start, else children of current. */
export function availableNodes(run) {
  if (!run.currentNode) return run.map[0].map((n) => n.id);
  const cur = nodeById(run.map, run.currentNode);
  return cur ? cur.next.slice() : [];
}
