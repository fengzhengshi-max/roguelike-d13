// map.js — the branching tower map. Eight floors of rooms; every path
// climbs to the boss on floor 8, so a run always ends in that fight.

export const NODE_KINDS = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' },
  shop: { icon: '🪙', label: 'Shop' },
  event: { icon: '❓', label: 'Event' },
  boss: { icon: '👁', label: 'The Extinguisher' },
};

const ROW_WIDTHS = [3, 3, 4, 3, 4, 3, 2, 1];

// Build a fresh map. Node positions are in percent of the map panel so the
// renderer can place them responsively; edges link each node upward.
export function generateMap(rng) {
  const rows = [];
  let id = 0;
  for (let floor = 0; floor < ROW_WIDTHS.length; floor++) {
    const width = ROW_WIDTHS[floor];
    const row = [];
    for (let i = 0; i < width; i++) {
      const spread = width === 1 ? 0.5 : 0.14 + (0.72 * i) / (width - 1);
      row.push({
        id: id++,
        floor: floor + 1,
        kind: kindFor(rng, floor),
        x: spread + (rng() - 0.5) * 0.05,
        y: 0.93 - floor * 0.125,
        next: [],
        done: false,
      });
    }
    rows.push(row);
  }
  // Connect each node to the one or two nearest nodes on the floor above.
  for (let floor = 0; floor < rows.length - 1; floor++) {
    const above = rows[floor + 1];
    for (const node of rows[floor]) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const up of above) {
      if (!rows[floor].some((n) => n.next.includes(up.id))) {
        const nearest = [...rows[floor]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { rows, nodes: rows.flat() };
}

function kindFor(rng, floor) {
  if (floor === ROW_WIDTHS.length - 1) return 'boss';
  if (floor === 0) return 'battle';
  if (floor === ROW_WIDTHS.length - 2) return rng() < 0.6 ? 'rest' : 'shop';
  const roll = rng();
  if (floor >= 2 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.52) return 'shop';
  return 'battle';
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

// Rooms the player may enter next: the whole first floor at run start,
// otherwise the current node's upward edges.
export function reachableIds(map, currentId) {
  if (currentId === null || currentId === undefined) return map.rows[0].map((n) => n.id);
  return nodeById(map, currentId).next;
}
