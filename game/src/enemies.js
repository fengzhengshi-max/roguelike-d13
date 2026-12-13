// enemies.js — the drowned tower's inhabitants and their move patterns.
// Each enemy cycles through `moves`; the next move is always shown to the
// player as an intent, so every turn is a planning puzzle, never a surprise.
//
// move kinds: attack (dmg, optional hits), block, buff (strength),
// debuff (weak/vuln on the player), burnSelf is not a thing — enemies fear fire.

export const ENEMIES = {
  rusthound: {
    name: 'Rust Hound', hp: [24, 30], art: 'hound', scale: 1,
    moves: [
      { kind: 'attack', dmg: 7 },
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'buff', strength: 2 },
    ],
  },
  tidewraith: {
    name: 'Tide Wraith', hp: [20, 26], art: 'wraith', scale: 1,
    moves: [
      { kind: 'debuff', weak: 1 },
      { kind: 'attack', dmg: 9 },
      { kind: 'attack', dmg: 6 },
      { kind: 'block', block: 8 },
    ],
  },
  cogspider: {
    name: 'Cog Spider', hp: [18, 24], art: 'spider', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 4, hits: 3 },
      { kind: 'block', block: 7 },
      { kind: 'attack', dmg: 8 },
    ],
  },
  furnaceimp: {
    name: 'Furnace Imp', hp: [16, 22], art: 'imp', scale: 0.9,
    moves: [
      { kind: 'attack', dmg: 6 },
      { kind: 'buff', strength: 3 },
      { kind: 'attack', dmg: 10 },
    ],
  },
  mistarcher: {
    name: 'Mist Archer', hp: [22, 28], art: 'archer', scale: 1,
    moves: [
      { kind: 'attack', dmg: 11 },
      { kind: 'debuff', vuln: 1 },
      { kind: 'attack', dmg: 7 },
    ],
  },
  drownedbell: {
    name: 'Drowned Bell', hp: [38, 46], art: 'bell', scale: 1.12,
    moves: [
      { kind: 'block', block: 12 },
      { kind: 'attack', dmg: 12 },
      { kind: 'debuff', weak: 2 },
      { kind: 'attack', dmg: 8, hits: 2 },
    ],
  },
  geargolem: {
    name: 'Gear Golem', hp: [52, 62], art: 'golem', scale: 1.18,
    moves: [
      { kind: 'attack', dmg: 14 },
      { kind: 'block', block: 14 },
      { kind: 'buff', strength: 3 },
      { kind: 'attack', dmg: 9, hits: 2 },
    ],
  },
  clockwidow: {
    name: 'Clock Widow', hp: [44, 52], art: 'widow', scale: 1.1,
    moves: [
      { kind: 'debuff', vuln: 2 },
      { kind: 'attack', dmg: 6, hits: 3 },
      { kind: 'attack', dmg: 15 },
      { kind: 'block', block: 10 },
    ],
  },
  extinguisher: {
    name: 'The Extinguisher', hp: [108, 108], art: 'extinguisher', scale: 1.42, boss: true,
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'debuff', weak: 2 },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'buff', strength: 3 },
      { kind: 'block', block: 18 },
      { kind: 'attack', dmg: 20 },
    ],
  },
};

// Encounter tables by depth: early floors are gentle, elites hit hard.
export function rollEncounter(rng, floor, kind) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['extinguisher'];
  if (kind === 'elite') {
    return floor >= 5
      ? [pick(['geargolem', 'clockwidow']), pick(['furnaceimp', 'cogspider'])]
      : [pick(['drownedbell', 'geargolem'])];
  }
  if (floor <= 2) return [pick(['rusthound', 'tidewraith']), pick(['cogspider', 'furnaceimp'])].slice(0, rng() < 0.5 ? 1 : 2);
  if (floor <= 4) return [pick(['rusthound', 'mistarcher', 'tidewraith']), pick(['cogspider', 'furnaceimp', 'rusthound'])];
  return [
    pick(['mistarcher', 'drownedbell', 'rusthound']),
    pick(['tidewraith', 'cogspider', 'furnaceimp']),
    ...(rng() < 0.45 ? [pick(['furnaceimp', 'cogspider'])] : []),
  ];
}

// Human-readable intent: icon, headline number and a word for the badge.
export function describeIntent(move, strength) {
  switch (move.kind) {
    case 'attack': {
      const dmg = move.dmg + strength;
      return {
        icon: '⚔', calm: false, word: 'Attack',
        label: move.hits > 1 ? `${dmg}×${move.hits}` : `${dmg}`,
        title: `Will attack for ${dmg}${move.hits > 1 ? ` damage ${move.hits} times` : ' damage'}`,
      };
    }
    case 'block':
      return { icon: '🛡', calm: true, word: 'Defend', label: `${move.block}`, title: `Will gain ${move.block} Block` };
    case 'buff':
      return { icon: '⬆', calm: true, word: 'Buff', label: `+${move.strength}`, title: `Will gain ${move.strength} Strength` };
    case 'debuff': {
      const what = move.weak ? `${move.weak} Weak` : `${move.vuln} Vulnerable`;
      return { icon: '✦', calm: true, word: 'Hex', label: what, title: `Will apply ${what} to you` };
    }
    default:
      return { icon: '?', calm: true, word: 'Wait', label: '', title: 'Unknown intent' };
  }
}
