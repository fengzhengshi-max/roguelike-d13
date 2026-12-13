// cards.js — the lantern-keeper's card pool, relics and potions.
// Every card is plain data; combat.js interprets the `fx` list, so new
// cards are added here without touching the engine.
//
// fx verbs: dmg (to target), dmgAll, block, burn (stacks on target),
// burnAll, vuln, weak, weakAll, draw, energy, heal, strength,
// blockEachTurn / drawEachTurn / energyEachTurn (powers), exhaustSelf.

export const CARDS = {
  // ---- starter deck ----
  strike: {
    name: 'Lantern Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    art: 'flame', hue: 28, text: 'Deal <b>6</b> damage.',
    fx: [{ dmg: 6 }],
  },
  guard: {
    name: 'Guard the Wick', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    art: 'shield', hue: 205, text: 'Gain <b>5</b> Block.',
    fx: [{ block: 5 }],
  },
  kindling: {
    name: 'Kindling', cost: 0, type: 'skill', rarity: 'starter', target: 'self',
    art: 'twigs', hue: 42, text: 'Draw <b>1</b> card. Gain <b>1</b> Energy.',
    fx: [{ draw: 1 }, { energy: 1 }],
  },
  oilflask: {
    name: 'Oil Flask', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy',
    art: 'flask', hue: 16, text: 'Apply <b>3</b> Burn. Burn ticks at turn start.',
    fx: [{ burn: 3 }],
  },

  // ---- common rewards ----
  flamearc: {
    name: 'Flame Arc', cost: 1, type: 'attack', rarity: 'common', target: 'all',
    art: 'arc', hue: 24, text: 'Deal <b>4</b> damage to <b>ALL</b> enemies.',
    fx: [{ dmgAll: 4 }],
  },
  smokeveil: {
    name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'smoke', hue: 250, text: 'Gain <b>8</b> Block.',
    fx: [{ block: 8 }],
  },
  wicktrim: {
    name: 'Wick Trim', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'shears', hue: 36, text: 'Deal <b>5</b> damage. Draw <b>1</b> card.',
    fx: [{ dmg: 5 }, { draw: 1 }],
  },
  cinderstep: {
    name: 'Cinder Step', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    art: 'boot', hue: 20, text: 'Gain <b>4</b> Block.',
    fx: [{ block: 4 }],
  },
  sparkshower: {
    name: 'Spark Shower', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'sparks', hue: 46, text: 'Deal <b>2</b> damage <b>3</b> times.',
    fx: [{ dmg: 2 }, { dmg: 2 }, { dmg: 2 }],
  },
  brightburn: {
    name: 'Bright Burn', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'sun', hue: 40, text: 'Deal <b>7</b> damage. Apply <b>2</b> Vulnerable.',
    fx: [{ dmg: 7 }, { vuln: 2 }],
  },
  ashward: {
    name: 'Ash Ward', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'ward', hue: 265, text: 'Gain <b>6</b> Block. Apply <b>1</b> Weak to ALL enemies.',
    fx: [{ block: 6 }, { weakAll: 1 }],
  },
  rekindle: {
    name: 'Rekindle', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'heart', hue: 350, text: 'Heal <b>5</b> HP. Exhaust.',
    fx: [{ heal: 5 }, { exhaustSelf: true }],
  },
  lanternswing: {
    name: 'Lantern Swing', cost: 2, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'swing', hue: 30, text: 'Deal <b>12</b> damage.',
    fx: [{ dmg: 12 }],
  },
  glassshield: {
    name: 'Glass Shield', cost: 2, type: 'skill', rarity: 'common', target: 'self',
    art: 'glass', hue: 190, text: 'Gain <b>14</b> Block.',
    fx: [{ block: 14 }],
  },

  // ---- uncommon ----
  backdraft: {
    name: 'Backdraft', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all',
    art: 'wave', hue: 14, text: 'Deal <b>8</b> damage to ALL enemies. Apply <b>2</b> Burn to ALL.',
    fx: [{ dmgAll: 8 }, { burnAll: 2 }],
  },
  searingbrand: {
    name: 'Searing Brand', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'brand', hue: 10, text: 'Deal <b>9</b> damage. Apply <b>2</b> Burn.',
    fx: [{ dmg: 9 }, { burn: 2 }],
  },
  emberheart: {
    name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'core', hue: 22, text: 'Gain <b>2</b> Strength for this fight.',
    fx: [{ strength: 2 }],
  },
  seconddawn: {
    name: 'Second Dawn', cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'dawn', hue: 48, text: 'At the start of your turn, gain <b>4</b> Block.',
    fx: [{ blockEachTurn: 4 }],
  },
  bellows: {
    name: 'Bellows', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'bellows', hue: 200, text: 'Gain <b>2</b> Energy. Exhaust.',
    fx: [{ energy: 2 }, { exhaustSelf: true }],
  },
  mirrorpane: {
    name: 'Mirror Pane', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'mirror', hue: 215, text: 'Gain <b>7</b> Block. Draw <b>1</b> card.',
    fx: [{ block: 7 }, { draw: 1 }],
  },

  // ---- rare ----
  phoenixplume: {
    name: 'Phoenix Plume', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy',
    art: 'phoenix', hue: 18, text: 'Deal <b>18</b> damage. Heal <b>6</b> HP. Exhaust.',
    fx: [{ dmg: 18 }, { heal: 6 }, { exhaustSelf: true }],
  },
  sunfall: {
    name: 'Sunfall', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    art: 'sunfall', hue: 44, text: 'Deal <b>14</b> damage to <b>ALL</b> enemies.',
    fx: [{ dmgAll: 14 }],
  },
  everflame: {
    name: 'Everflame', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    art: 'everflame', hue: 34, text: 'At the start of your turn, draw <b>1</b> extra card and gain <b>1</b> Energy.',
    fx: [{ drawEachTurn: 1 }, { energyEachTurn: 1 }],
  },
  starforge: {
    name: 'Starforge Hammer', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    art: 'hammer', hue: 275, text: 'Deal <b>10</b> damage. Gain <b>1</b> Strength.',
    fx: [{ dmg: 10 }, { strength: 1 }],
  },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'kindling', 'oilflask',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Roll a 1-of-3 card reward. Elites and the boss skew rare.
export function rollCardRewards(rng, count, rareBoost = 0) {
  const picks = [];
  const used = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const want = roll < 0.10 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === want && !used.has(id));
    if (!pool.length) continue;
    const id = pool[Math.floor(rng() * pool.length)];
    used.add(id);
    picks.push(id);
  }
  return picks;
}

export const RELICS = {
  emberlocket: { name: 'Ember Locket', icon: '🔶', text: '+1 Energy every turn.' },
  tidepearl: { name: 'Tide Pearl', icon: '🔵', text: 'Heal 3 HP after each fight.' },
  ironwick: { name: 'Iron Wick', icon: '🕯', text: '+8 max HP (healed on pickup).' },
  glasseye: { name: 'Glass Eye', icon: '👁', text: 'Draw 2 extra cards on turn 1.' },
  sootcharm: { name: 'Soot Charm', icon: '🌑', text: 'Start each fight with 7 Block.' },
  brasskey: { name: 'Brass Key', icon: '🗝', text: 'Enemies drop 50% more gold.' },
  mothwing: { name: 'Moth Wing', icon: '🦋', text: 'Start each fight with 1 Strength.' },
  bellclapper: { name: 'Bell Clapper', icon: '🔔', text: 'Your first attack each fight deals +6.' },
};
export const RELIC_IDS = Object.keys(RELICS);

export const POTIONS = {
  draught: { name: 'Healing Draught', icon: '🧪', text: 'Heal 12 HP.', price: 45 },
  fireflask: { name: 'Fire Flask', icon: '🍶', text: 'Deal 10 damage to ALL enemies.', price: 40 },
  tonic: { name: 'Energy Tonic', icon: '⚗', text: 'Gain 2 Energy this turn.', price: 35 },
};
export const POTION_IDS = Object.keys(POTIONS);
