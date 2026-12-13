// Branching map screen: 15 floors drawn bottom (floor 1) to top (boss),
// edges as SVG lines, reachable nodes pulsing.
import { NODE_ICON, NODE_LABEL, availableNodes } from './map.js';
import { FLOORS } from './config.js';

const W = 920, H = 596;
function nodePos(node, floorNodes) {
  const x = floorNodes.length === 1 ? W / 2 : 90 + (node.index / (floorNodes.length - 1)) * (W - 180);
  const y = H - 26 - ((node.floor - 1) / (FLOORS - 1)) * (H - 52);
  return { x, y };
}

export function mapHTML(run) {
  const available = new Set(availableNodes(run));
  const byId = {};
  for (const floor of run.map) for (const n of floor) byId[n.id] = n;
  let edges = '';
  for (const floor of run.map) for (const n of floor) {
    const a = nodePos(n, floor);
    for (const nextId of n.next) {
      const target = byId[nextId];
      const b = nodePos(target, run.map[target.floor - 1]);
      const hot = available.has(nextId) && (run.currentNode === n.id || !run.currentNode);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge${hot ? ' hot' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const floor of run.map) for (const n of floor) {
    const p = nodePos(n, floor);
    const state = n.id === run.currentNode ? 'current' : n.done ? 'done' : available.has(n.id) ? 'available' : 'locked';
    nodes += `<button type="button" class="map-node ${state} type-${n.type}" style="left:${(p.x / W) * 100}%;top:${(p.y / H) * 100}%"
      ${state === 'available' ? `data-action="node" data-id="${n.id}"` : 'disabled'}
      title="Floor ${n.floor}: ${NODE_LABEL[n.type]}"><span class="node-icon">${NODE_ICON[n.type]}</span><span class="node-label">${NODE_LABEL[n.type]}</span></button>`;
  }
  const floorLabel = run.floor === 0 ? 'Choose your first dock — Floor 1 of 15'
    : `Floor ${run.floor} of 15 cleared — pick the next dock`;
  return `<section class="screen map-screen">
    <h2 class="screen-title">⚓ The Harbor Ledger — ${floorLabel}</h2>
    <p class="screen-sub">⚔️ Battle &nbsp; 👑 Elite (relic!) &nbsp; ❓ Event &nbsp; 🔥 Rest &nbsp; 🛒 Shop &nbsp; 🔱 Admiral Undertow waits at Floor 15</p>
    <div class="map-board"><svg class="map-edges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>${nodes}</div>
    <div class="depth-strip map-depth">48 CARDS &middot; 14 CREATURES &middot; 15 FLOORS &middot; 12 RELICS &middot; 6 POTIONS</div>
  </section>`;
}
