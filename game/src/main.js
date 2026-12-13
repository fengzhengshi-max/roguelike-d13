// main.js — Emberlight Descent game flow.
// Title -> branching map -> rooms (battle / elite / rest / shop / event /
// boss) -> card rewards -> victory or a dark lantern. Keyboard + mouse.

import { CARDS, STARTER_DECK, RELICS, RELIC_IDS, POTIONS, POTION_IDS, rollCardRewards } from './cards.js';
import { rollEncounter } from './enemies.js';
import { generateMap, nodeById } from './map.js';
import { createCombat, startPlayerTurn, playCard, endTurn, usePotion, livingEnemies } from './combat.js';
import { showScreen, renderTopbar, renderMap, renderCombat, cardElement, floater, banner, showOverlay, hideOverlay } from './render.js';
import { lanternArt } from './art.js';

// Seeded RNG (mulberry32) so screenshot staging is deterministic.
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let rng = makeRng((Date.now() % 2147483647) || 12345);
let run = null;
let combat = null;
let ui = { selected: null, targeting: false, hint: '', justDealt: false };
let pendingFx = [];

function newRun() {
  return {
    hp: 72, maxHp: 72, gold: 60,
    deck: [...STARTER_DECK],
    relics: [], potions: ['draught'],
    map: generateMap(rng), nodeId: null, floor: 0,
    kills: 0, cardsPlayed: 0,
  };
}

const topbarCallbacks = {
  onDeck: () => showDeck(),
  onPotion: (i) => drinkPotion(i),
};

function refreshTopbar() {
  renderTopbar(run, topbarCallbacks);
}

function showDeck() {
  const grid = document.createElement('div');
  grid.className = 'deck-grid';
  const sorted = [...run.deck].sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
  for (const id of sorted) grid.appendChild(cardElement(id));
  showOverlay({
    title: `Your Deck — ${run.deck.length} cards`,
    text: 'Every card you have drafted this run. Thin decks draw their best cards more often.',
    body: grid,
    actions: [{ label: 'Close', primary: true, onClick: hideOverlay }],
  });
}

function drinkPotion(i) {
  const id = run.potions[i];
  if (!id) return;
  if (combat && !combat.over) {
    if (usePotion(combat, id)) {
      run.potions.splice(i, 1);
      refreshTopbar();
      refreshCombat();
    }
  } else if (id === 'draught') {
    run.hp = Math.min(run.maxHp, run.hp + 12);
    run.potions.splice(i, 1);
    refreshTopbar();
  }
}

// ---------- map & rooms ----------
function goToMap() {
  combat = null;
  hideOverlay();
  showScreen('map');
  refreshTopbar();
  requestAnimationFrame(() => renderMap(run, enterRoom));
}

function enterRoom(node) {
  run.nodeId = node.id;
  run.floor = node.floor;
  node.done = true;
  refreshTopbar();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startFight(node.kind);
  } else if (node.kind === 'rest') {
    restRoom();
  } else if (node.kind === 'shop') {
    shopRoom();
  } else {
    eventRoom();
  }
}

function restRoom() {
  const heal = Math.round(run.maxHp * 0.32);
  showScreen('map');
  renderMap(run, () => {});
  showOverlay({
    title: '🔥 A Quiet Hearth',
    text: `Embers breathe in a cracked brazier. Rest a while, keeper. <b>HP ${run.hp}/${run.maxHp}</b>`,
    actions: [
      {
        label: `Rest — heal ${heal} HP`, primary: true,
        onClick: () => { run.hp = Math.min(run.maxHp, run.hp + heal); goToMap(); },
      },
      {
        label: 'Temper the lantern', sub: '+5 max HP, heal 5',
        onClick: () => { run.maxHp += 5; run.hp = Math.min(run.maxHp, run.hp + 5); goToMap(); },
      },
      {
        label: 'Burn a card away', sub: 'Remove 1 card from your deck',
        onClick: () => pickCardToRemove(goToMap),
      },
    ],
  });
}

function pickCardToRemove(done) {
  const grid = document.createElement('div');
  grid.className = 'deck-grid';
  run.deck.forEach((id, i) => {
    const node = cardElement(id, {
      onClick: () => { run.deck.splice(i, 1); refreshTopbar(); done(); },
    });
    node.style.cursor = 'pointer';
    grid.appendChild(node);
  });
  showOverlay({
    title: 'Choose a card to remove',
    text: 'It burns cleanly. Your deck draws what remains more often.',
    body: grid,
    actions: [{ label: 'Keep everything', onClick: done }],
  });
}

function shopRoom() {
  showScreen('map');
  renderMap(run, () => {});
  const offers = rollCardRewards(rng, 3, 0.08).map((id) => ({
    id,
    price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 95 : 55,
    sold: false,
  }));
  const relicPool = RELIC_IDS.filter((id) => !run.relics.includes(id));
  const relicOffer = relicPool.length ? relicPool[Math.floor(rng() * relicPool.length)] : null;
  let relicSold = false;
  const potionOffer = POTION_IDS[Math.floor(rng() * POTION_IDS.length)];
  let potionSold = false;

  const draw = () => {
    const body = document.createElement('div');
    const row = document.createElement('div');
    row.className = 'reward-row';
    for (const offer of offers) {
      const node = cardElement(offer.id, { price: offer.sold ? 'SOLD' : offer.price });
      if (offer.sold || run.gold < offer.price) node.classList.add('unaffordable');
      node.onclick = () => {
        if (offer.sold || run.gold < offer.price) return;
        run.gold -= offer.price;
        offer.sold = true;
        run.deck.push(offer.id);
        refreshTopbar(); draw();
      };
      row.appendChild(node);
    }
    body.appendChild(row);
    const note = document.createElement('p');
    note.className = 'shop-note';
    note.textContent = `The moth-merchant accepts gold, secrets, and exact change. You carry 🪙 ${run.gold}.`;
    body.appendChild(note);
    const actions = [];
    if (relicOffer) {
      actions.push({
        label: `${RELICS[relicOffer].icon} ${RELICS[relicOffer].name} — 🪙 140`,
        sub: relicSold ? 'Sold' : RELICS[relicOffer].text,
        disabled: relicSold || run.gold < 140,
        onClick: () => { run.gold -= 140; relicSold = true; gainRelic(relicOffer); refreshTopbar(); draw(); },
      });
    }
    actions.push({
      label: `${POTIONS[potionOffer].icon} ${POTIONS[potionOffer].name} — 🪙 ${POTIONS[potionOffer].price}`,
      sub: potionSold ? 'Sold' : run.potions.length >= 2 ? 'Potion belt full' : POTIONS[potionOffer].text,
      disabled: potionSold || run.gold < POTIONS[potionOffer].price || run.potions.length >= 2,
      onClick: () => { run.gold -= POTIONS[potionOffer].price; potionSold = true; run.potions.push(potionOffer); refreshTopbar(); draw(); },
    });
    actions.push({ label: 'Leave the shop', primary: true, onClick: goToMap });
    showOverlay({ title: '🪙 The Moth-Merchant', text: 'Cards, relics and bottled courage — priced for a keeper in a hurry.', body, actions });
  };
  draw();
}

const EVENTS = [
  {
    title: '❓ The Sunken Chapel',
    text: 'A bell tolls under black water. Something glints on the altar: a relic, guarded by nothing but your nerve.',
    choices: [
      { label: 'Wade in and take it', sub: 'Gain a random relic, lose 6 HP', apply: () => { run.hp = Math.max(1, run.hp - 6); gainRandomRelic(); } },
      { label: 'Pray instead', sub: 'Heal 10 HP', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 10); } },
    ],
  },
  {
    title: '❓ A Gambler of Cinders',
    text: 'A soot-faced figure shuffles three cups. "Double your gold, keeper — or feed the fire."',
    choices: [
      {
        label: 'Bet 40 gold', sub: '50% to win 90 gold',
        apply: () => { if (run.gold >= 40) { run.gold -= 40; if (rng() < 0.5) run.gold += 90; } },
      },
      { label: 'Walk away', sub: 'Keep your gold and your dignity', apply: () => {} },
    ],
  },
  {
    title: '❓ The Overgrown Armoury',
    text: 'Racks of drowned gear. One piece still holds its edge — and its price is only a memory.',
    choices: [
      { label: 'Take the bright blade', sub: 'Add a random rare card', apply: () => { run.deck.push(rollCardRewards(rng, 1, 1)[0]); } },
      { label: 'Melt it down', sub: 'Gain 70 gold', apply: () => { run.gold += 70; } },
    ],
  },
];

function eventRoom() {
  showScreen('map');
  renderMap(run, () => {});
  const event = EVENTS[Math.floor(rng() * EVENTS.length)];
  showOverlay({
    title: event.title,
    text: event.text,
    actions: event.choices.map((choice, i) => ({
      label: choice.label, sub: choice.sub, primary: i === 0,
      onClick: () => { choice.apply(); refreshTopbar(); goToMap(); },
    })),
  });
}

function gainRelic(id) {
  if (run.relics.includes(id)) { run.gold += 60; return; }
  run.relics.push(id);
  if (id === 'ironwick') { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
}

function gainRandomRelic() {
  const pool = RELIC_IDS.filter((id) => !run.relics.includes(id));
  if (pool.length) gainRelic(pool[Math.floor(rng() * pool.length)]);
  else run.gold += 80;
}

// ---------- combat flow ----------
function fighterCenter(selector) {
  const arena = document.getElementById('arena');
  const node = document.querySelector(selector);
  if (!arena || !node) return { x: 50, y: 40 };
  const a = arena.getBoundingClientRect();
  const r = node.getBoundingClientRect();
  return {
    x: ((r.left + r.width / 2 - a.left) / a.width) * 100,
    y: ((r.top + r.height * 0.32 - a.top) / a.height) * 100,
  };
}

function refreshCombat() {
  if (!combat) return;
  renderCombat(combat, ui, combatCallbacks);
  for (const fx of pendingFx) {
    const node = document.querySelector(fx.selector);
    if (node) node.classList.add(fx.cls);
  }
  pendingFx = [];
  refreshTopbar();
}

const hooks = {
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  onEvent(event) {
    if (!combat) return;
    const enemyIdx = event.enemy ? combat.enemies.indexOf(event.enemy) : -1;
    switch (event.type) {
      case 'banner': banner(event.text); break;
      case 'damage': {
        const sel = event.side === 'player' ? '#fighter-player' : `#fighter-enemy-${enemyIdx}`;
        const pos = fighterCenter(sel);
        if (event.amount > 0) floater(`-${event.amount}`, pos.x, pos.y, event.side === 'player' ? 'hurt' : '');
        if (event.blocked > 0) floater(`🛡 ${event.blocked}`, pos.x, pos.y + 9, 'blocked');
        pendingFx.push({ selector: sel, cls: 'hit' });
        break;
      }
      case 'burnTick': {
        const pos = fighterCenter(`#fighter-enemy-${enemyIdx}`);
        floater(`🔥 -${event.amount}`, pos.x, pos.y, '');
        pendingFx.push({ selector: `#fighter-enemy-${enemyIdx}`, cls: 'hit' });
        break;
      }
      case 'heal': {
        const pos = fighterCenter('#fighter-player');
        if (event.amount > 0) floater(`+${event.amount} ❤`, pos.x, pos.y, 'heal');
        break;
      }
      case 'blockGain': {
        const pos = fighterCenter('#fighter-player');
        floater(`🛡 +${event.amount}`, pos.x, pos.y, 'blocked');
        break;
      }
      case 'enemyAct':
        pendingFx.push({ selector: `#fighter-enemy-${enemyIdx}`, cls: 'lunge' });
        break;
      case 'playCard':
        run.cardsPlayed++;
        pendingFx.push({ selector: '#fighter-player', cls: 'lunge' });
        break;
      case 'denied':
        ui.hint = `<b>${event.text}</b>`;
        break;
      case 'death':
        run.kills++;
        break;
      case 'combatEnd':
        setTimeout(() => finishFight(event.won), 900);
        break;
      default:
        break;
    }
    if (event.type !== 'render') refreshCombat();
  },
};

const combatCallbacks = {
  onCard(i) {
    if (!combat || combat.busy || combat.over) return;
    const inst = combat.hand[i];
    if (!inst) return;
    const card = CARDS[inst.cardId];
    if (ui.selected === i) { ui.selected = null; ui.targeting = false; ui.hint = defaultHint(); refreshCombat(); return; }
    if (card.target === 'enemy') {
      if (livingEnemies(combat).length === 1) {
        playCard(combat, i, livingEnemies(combat)[0]);
      } else {
        ui.selected = i;
        ui.targeting = true;
        ui.hint = `<b>${card.name}</b> — click an enemy to strike it. (Esc to cancel)`;
        refreshCombat();
        return;
      }
    } else {
      playCard(combat, i, null);
    }
    ui.selected = null; ui.targeting = false; ui.hint = defaultHint();
    refreshCombat();
  },
  onEnemy(idx) {
    if (!combat || ui.selected === null) return;
    const target = combat.enemies[idx];
    if (!target || target.hp <= 0) return;
    playCard(combat, ui.selected, target);
    ui.selected = null; ui.targeting = false; ui.hint = defaultHint();
    refreshCombat();
  },
};

function defaultHint() {
  return 'Click a card (or press <b>1–9</b>) to play it. Enemy badges show their <b>next move</b> — plan around them, then <b>End Turn</b>.';
}

function startFight(kind) {
  const enemyIds = rollEncounter(rng, run.floor, kind);
  combat = createCombat(run, enemyIds, rng, hooks);
  ui = { selected: null, targeting: false, hint: defaultHint(), justDealt: true };
  hideOverlay();
  showScreen('combat');
  refreshTopbar();
  startPlayerTurn(combat);
  refreshCombat();
  setTimeout(() => { ui.justDealt = false; }, 600);
  if (kind === 'boss') banner('THE EXTINGUISHER');
  else if (kind === 'elite') banner('ELITE');
}

function finishFight(won) {
  const node = nodeById(run.map, run.nodeId);
  if (!won) {
    endScreen(false);
    return;
  }
  if (run.relics.includes('tidepearl')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (node.kind === 'boss') {
    endScreen(true);
    return;
  }
  let gold = node.kind === 'elite' ? 55 + Math.floor(rng() * 35) : 18 + Math.floor(rng() * 22);
  if (run.relics.includes('brasskey')) gold = Math.round(gold * 1.5);
  run.gold += gold;
  const relicDrop = node.kind === 'elite'
    ? RELIC_IDS.filter((id) => !run.relics.includes(id))[Math.floor(rng() * 4)]
    : null;
  if (relicDrop) gainRelic(relicDrop);
  const potionDrop = rng() < 0.3 && run.potions.length < 2
    ? POTION_IDS[Math.floor(rng() * POTION_IDS.length)] : null;
  if (potionDrop) run.potions.push(potionDrop);
  refreshTopbar();

  const offers = rollCardRewards(rng, 3, node.kind === 'elite' ? 0.18 : 0);
  const body = document.createElement('div');
  const loot = document.createElement('p');
  loot.className = 'loot-line';
  loot.innerHTML = `🪙 +${gold} gold${relicDrop ? ` &nbsp;·&nbsp; ${RELICS[relicDrop].icon} ${RELICS[relicDrop].name}` : ''}${potionDrop ? ` &nbsp;·&nbsp; ${POTIONS[potionDrop].icon} ${POTIONS[potionDrop].name}` : ''}`;
  body.appendChild(loot);
  const row = document.createElement('div');
  row.className = 'reward-row';
  row.style.marginTop = '18px';
  for (const id of offers) {
    row.appendChild(cardElement(id, {
      onClick: () => { run.deck.push(id); refreshTopbar(); goToMap(); },
    }));
  }
  body.appendChild(row);
  showOverlay({
    title: node.kind === 'elite' ? '💀 Elite Slain!' : '⚔ Victory!',
    text: 'The room falls quiet. Draft <b>one card</b> into your deck — or skip it and keep the deck lean.',
    body,
    actions: [{ label: 'Skip — take 15 gold instead', onClick: () => { run.gold += 15; goToMap(); } }],
  });
}

function endScreen(won) {
  showScreen('combat');
  const stats = document.createElement('div');
  stats.className = 'end-stats';
  stats.innerHTML = `
    <div><div class="num">${run.floor}/8</div><div class="lab">Floors climbed</div></div>
    <div><div class="num">${run.kills}</div><div class="lab">Foes extinguished</div></div>
    <div><div class="num">${run.deck.length}</div><div class="lab">Cards drafted</div></div>
    <div><div class="num">${run.cardsPlayed}</div><div class="lab">Cards played</div></div>
    <div><div class="num">🪙 ${run.gold}</div><div class="lab">Gold carried</div></div>`;
  showOverlay({
    title: won ? '🌅 Dawn, At Last' : '🌑 The Lantern Goes Dark',
    text: won
      ? 'The Extinguisher cracks like thin ice. Somewhere above the flood, a real sunrise is waiting — and your flame is still lit. <b>You win the run!</b>'
      : `The tower keeps another keeper. You reached <b>floor ${run.floor}</b> — draft sharper, block the big intents, and descend again.`,
    body: stats,
    actions: [{
      label: won ? 'Descend again — new run' : 'Relight the lantern — new run',
      primary: true,
      onClick: () => { run = newRun(); goToMap(); },
    }],
  });
}

// ---------- input ----------
document.addEventListener('keydown', (event) => {
  if (!combat || document.getElementById('screen-combat').classList.contains('hidden')) return;
  if (!document.getElementById('overlay').classList.contains('hidden')) return;
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '9') combatCallbacks.onCard(Number(key) - 1);
  else if (key === 'e' || key === ' ') { event.preventDefault(); ui.selected = null; ui.targeting = false; endTurn(combat); }
  else if (key === 'escape') { ui.selected = null; ui.targeting = false; ui.hint = defaultHint(); refreshCombat(); }
});
document.getElementById('btn-end-turn').addEventListener('click', () => {
  if (!combat) return;
  ui.selected = null; ui.targeting = false;
  endTurn(combat);
});
document.getElementById('btn-start').addEventListener('click', () => {
  rng = makeRng((Date.now() % 2147483647) || 999);
  run = newRun();
  goToMap();
});

// ---------- drifting embers behind everything ----------
function startEmbers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  let motes = [];
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    motes = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 2.2,
      vy: -(0.14 + Math.random() * 0.4),
      sway: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.75,
    }));
  };
  resize();
  window.addEventListener('resize', resize);
  const tick = (t) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const m of motes) {
      m.y += m.vy;
      m.x += Math.sin(t / 1600 + m.sway) * 0.22;
      if (m.y < -6) { m.y = canvas.height + 6; m.x = Math.random() * canvas.width; }
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = m.warm ? 'rgba(255,170,80,0.55)' : 'rgba(120,230,215,0.4)';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- screenshot staging (#shot=...) ----------
// Deterministic staged scenes so the entry screenshots are real renders of
// this code at its most complete: hand, energy, intents, deck, map, boss.
function stageShot(name) {
  rng = makeRng(20261213);
  run = newRun();
  run.floor = 5;
  run.hp = 54; run.maxHp = 72; run.gold = 186;
  run.deck = [...STARTER_DECK, 'flamearc', 'searingbrand', 'smokeveil', 'emberheart', 'backdraft', 'wicktrim', 'phoenixplume'];
  run.relics = ['emberlocket', 'sootcharm', 'glasseye'];
  run.potions = ['fireflask', 'tonic'];
  const fake = (ids) => ids.map((cardId, i) => ({ uid: 9000 + i, cardId }));

  if (name === 'map') {
    // Walk a plausible path up the tower, leaving the choice open.
    let node = run.map.rows[0][1];
    for (let f = 0; f < 4; f++) {
      node.done = true;
      run.nodeId = node.id;
      run.floor = node.floor;
      node = nodeById(run.map, node.next[0]);
    }
    run.floor = 4;
    showScreen('map');
    refreshTopbar();
    requestAnimationFrame(() => renderMap(run, () => {}));
    return;
  }

  const bossFight = name === 'boss';
  if (bossFight) run.floor = 8;
  combat = createCombat(run, bossFight ? ['extinguisher'] : ['drownedbell', 'rusthound', 'furnaceimp'], rng, hooks);
  ui = { selected: null, targeting: false, hint: defaultHint(), justDealt: false };
  showScreen('combat');
  startPlayerTurn(combat);
  combat.turn = bossFight ? 6 : 3;
  combat.energy = bossFight ? 3 : 3;
  combat.player.block = 11;
  combat.player.strength = 2;
  combat.hand = fake(bossFight
    ? ['phoenixplume', 'searingbrand', 'glassshield', 'kindling', 'backdraft']
    : ['searingbrand', 'flamearc', 'smokeveil', 'emberheart', 'wicktrim']);
  combat.drawPile = fake(['strike', 'guard', 'oilflask', 'strike', 'guard', 'kindling', 'strike']);
  combat.discardPile = fake(['guard', 'strike', 'oilflask']);
  if (!bossFight) {
    combat.enemies[0].hp = 31; combat.enemies[0].burn = 3; combat.enemies[0].moveIdx = 1;
    combat.enemies[1].hp = 19; combat.enemies[1].vuln = 2; combat.enemies[1].moveIdx = 0;
    combat.enemies[2].hp = 14; combat.enemies[2].strength = 3; combat.enemies[2].moveIdx = 2;
  } else {
    combat.enemies[0].hp = 76;
    combat.enemies[0].burn = 4;
    combat.enemies[0].moveIdx = 5;
    run.hp = 41;
  }
  refreshCombat();

  if (name === 'reward') {
    const body = document.createElement('div');
    const loot = document.createElement('p');
    loot.className = 'loot-line';
    loot.innerHTML = '🪙 +64 gold &nbsp;·&nbsp; 🔶 Ember Locket &nbsp;·&nbsp; 🍶 Fire Flask';
    body.appendChild(loot);
    const row = document.createElement('div');
    row.className = 'reward-row';
    row.style.marginTop = '18px';
    for (const id of ['everflame', 'backdraft', 'mirrorpane']) row.appendChild(cardElement(id));
    body.appendChild(row);
    showOverlay({
      title: '💀 Elite Slain!',
      text: 'The room falls quiet. Draft <b>one card</b> into your deck — or skip it and keep the deck lean.',
      body,
      actions: [{ label: 'Skip — take 15 gold instead' }],
    });
  }
}

// ---------- boot ----------
document.getElementById('title-lantern').innerHTML = lanternArt(150);
startEmbers();
const shot = new URLSearchParams(location.hash.slice(1)).get('shot');
if (shot) stageShot(shot);
else showScreen('title');
