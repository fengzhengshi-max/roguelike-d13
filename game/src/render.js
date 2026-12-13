// render.js — builds every screen's DOM from game state.
// Pure presentation: main.js owns the rules and passes callbacks in.

import { CARDS, RELICS, POTIONS } from './cards.js';
import { describeIntent } from './enemies.js';
import { NODE_KINDS, reachableIds } from './map.js';
import { cardArt, enemyArt, keeperArt, arenaArches } from './art.js';
import { currentMove } from './combat.js';

const $ = (id) => document.getElementById(id);
const el = (tag, className, html) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
};

export function showScreen(name) {
  for (const id of ['screen-title', 'screen-map', 'screen-combat']) {
    $(id).classList.toggle('hidden', id !== `screen-${name}`);
  }
  $('topbar').classList.toggle('hidden', name === 'title');
}

// ---------- top bar ----------
export function renderTopbar(run, callbacks) {
  $('stat-hp').innerHTML = `❤ ${run.hp}<span class="dim">/${run.maxHp}</span>`;
  $('stat-gold').innerHTML = `🪙 ${run.gold}`;
  $('stat-floor').innerHTML = `<span class="dim">Floor</span> ${run.floor}<span class="dim">/8</span>`;
  const deck = $('stat-deck');
  deck.innerHTML = `🂠 Deck <b>${run.deck.length}</b>`;
  deck.onclick = callbacks.onDeck;

  const relics = $('relic-row');
  relics.innerHTML = '';
  for (const id of run.relics) {
    const chip = el('div', 'relic-chip', RELICS[id].icon);
    chip.title = `${RELICS[id].name} — ${RELICS[id].text}`;
    relics.appendChild(chip);
  }
  const potions = $('potion-row');
  potions.innerHTML = '';
  for (let i = 0; i < 2; i++) {
    const id = run.potions[i];
    const chip = el('div', `potion-chip${id ? '' : ' empty'}`, id ? POTIONS[id].icon : '·');
    chip.title = id ? `${POTIONS[id].name} — ${POTIONS[id].text} (click to use)` : 'Empty potion slot';
    if (id) chip.onclick = () => callbacks.onPotion(i);
    potions.appendChild(chip);
  }
}

// ---------- cards ----------
export function cardElement(cardId, options = {}) {
  const card = CARDS[cardId];
  const node = el('div', `card rarity-${card.rarity} type-${card.type}`);
  node.innerHTML = `
    <div class="cost">${card.cost}</div>
    ${options.price !== undefined ? `<div class="price-tag">🪙 ${options.price}</div>` : ''}
    <div class="card-name">${card.name}</div>
    <div class="card-art">${cardArt(card)}</div>
    <div class="card-type">${card.type}</div>
    <div class="card-text">${card.text}</div>
    ${options.keyHint ? `<div class="key-hint">${options.keyHint}</div>` : ''}`;
  if (options.unaffordable) node.classList.add('unaffordable');
  if (options.dealt) node.classList.add('dealt');
  if (options.onClick) node.onclick = options.onClick;
  return node;
}

// ---------- map ----------
export function renderMap(run, onPick) {
  const wrap = $('map-wrap');
  const nodesBox = $('map-nodes');
  const edges = $('map-edges');
  nodesBox.innerHTML = '';
  const reachable = new Set(reachableIds(run.map, run.nodeId));
  const byId = new Map(run.map.nodes.map((n) => [n.id, n]));
  const W = wrap.clientWidth || 880;
  const H = wrap.clientHeight || 560;
  edges.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let lines = '';
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const up = byId.get(nextId);
      let cls = '';
      if (node.done && up.done) cls = ' class="walked"';
      else if (node.id === run.nodeId && reachable.has(nextId)) cls = ' class="open"';
      lines += `<line x1="${node.x * W}" y1="${node.y * H}" x2="${up.x * W}" y2="${up.y * H}"${cls}/>`;
    }
  }
  edges.innerHTML = lines;
  for (const node of run.map.nodes) {
    const meta = NODE_KINDS[node.kind];
    const btn = el('button', 'map-node');
    if (node.kind === 'boss') btn.classList.add('boss');
    if (node.done) btn.classList.add('done');
    if (node.id === run.nodeId) btn.classList.add('current');
    if (reachable.has(node.id) && !node.done) btn.classList.add('reachable');
    btn.style.left = `${node.x * 100}%`;
    btn.style.top = `${node.y * 100}%`;
    btn.innerHTML = `${node.done ? '✓' : meta.icon}<span class="node-label">${meta.label}</span>`;
    btn.title = `Floor ${node.floor} — ${meta.label}`;
    if (reachable.has(node.id) && !node.done) btn.onclick = () => onPick(node);
    nodesBox.appendChild(btn);
  }
  $('map-legend').innerHTML = Object.entries(NODE_KINDS)
    .map(([, m]) => `<span>${m.icon} ${m.label}</span>`).join('');
  $('map-sub').textContent = run.nodeId === null
    ? 'Choose your first room. Every path climbs to The Extinguisher.'
    : `Floor ${run.floor} cleared. Choose the next room — the boss waits at the top.`;
}

// ---------- combat ----------
function statusChips(fighter, isPlayer) {
  const chips = [];
  if (fighter.strength) chips.push(`<span class="status-chip good">💪 Strength ${fighter.strength}</span>`);
  if (fighter.burn) chips.push(`<span class="status-chip fire">🔥 Burn ${fighter.burn}</span>`);
  if (fighter.vuln) chips.push(`<span class="status-chip bad">💔 Vulnerable ${fighter.vuln}</span>`);
  if (fighter.weak) chips.push(`<span class="status-chip bad">🌀 Weak ${fighter.weak}</span>`);
  if (isPlayer && fighter.powers) {
    if (fighter.powers.blockEachTurn) chips.push(`<span class="status-chip good">🌅 +${fighter.powers.blockEachTurn} Block/turn</span>`);
    if (fighter.powers.drawEachTurn) chips.push(`<span class="status-chip good">✨ +${fighter.powers.drawEachTurn} draw/turn</span>`);
    if (fighter.powers.energyEachTurn) chips.push(`<span class="status-chip good">🔥 +${fighter.powers.energyEachTurn} Energy/turn</span>`);
  }
  return chips.join('');
}

function hpBar(hp, maxHp, block, isPlayer) {
  const pct = Math.max(0, (hp / maxHp) * 100);
  return `<div style="position:relative">
    ${block > 0 ? `<div class="block-badge" title="Block absorbs damage">🛡${block}</div>` : ''}
    <div class="hpbar${isPlayer ? ' player' : ''}">
      <div class="fill" style="transform:scaleX(${pct / 100})"></div>
      <div class="hptext">❤ ${hp} / ${maxHp}</div>
    </div></div>`;
}

export function renderCombat(state, ui, callbacks) {
  $('arena-arches').innerHTML = arenaArches();
  const run = state.run;

  // Player
  const playerSide = $('player-side');
  playerSide.innerHTML = '';
  const pf = el('div', 'fighter');
  pf.id = 'fighter-player';
  pf.innerHTML = `
    <div class="art">${keeperArt()}</div>
    <div class="shadow-ellipse"></div>
    <div class="name">The Lantern-Keeper</div>
    ${hpBar(run.hp, run.maxHp, state.player.block, true)}
    <div class="status-row">${statusChips(state.player, true)}</div>`;
  playerSide.appendChild(pf);

  // Enemies, each with its telegraphed intent
  const enemySide = $('enemy-side');
  enemySide.innerHTML = '';
  state.enemies.forEach((enemy, idx) => {
    const intent = describeIntent(currentMove(enemy), enemy.strength);
    const f = el('div', `fighter enemy${enemy.hp <= 0 ? ' dead' : ''}`);
    f.id = `fighter-enemy-${idx}`;
    if (ui.targeting && enemy.hp > 0) f.classList.add('targetable');
    f.innerHTML = `
      ${enemy.hp > 0 ? `<div class="intent${intent.calm ? ' calm' : ''}" title="${intent.title}">
        <span class="intent-icon">${intent.icon}</span><span>${intent.label}</span>
        <span class="intent-word">${intent.word}</span></div>` : ''}
      <div class="art">${enemyArt(enemy.def.art, enemy.def.scale)}</div>
      <div class="shadow-ellipse"></div>
      <div class="name">${enemy.def.name}</div>
      ${hpBar(enemy.hp, enemy.maxHp, enemy.block, false)}
      <div class="status-row">${statusChips(enemy, false)}</div>`;
    if (enemy.hp > 0) f.onclick = () => callbacks.onEnemy(idx);
    enemySide.appendChild(f);
  });

  // Energy flames + counter
  const orb = $('energy-orb');
  let flames = '';
  for (let i = 0; i < Math.max(state.maxEnergy, state.energy); i++) {
    flames += `<div class="energy-flame${i < state.energy ? '' : ' spent'}"></div>`;
  }
  orb.innerHTML = `<div class="energy-flames">${flames}</div>
    <div class="energy-count">${state.energy}/${state.maxEnergy}</div>
    <div class="energy-label">Energy</div>`;

  // Piles
  $('pile-draw').innerHTML = `<div class="pile-icon">🂠</div><div class="pile-count">${state.drawPile.length}</div><div class="pile-label">Draw</div>`;
  $('pile-discard').innerHTML = `<div class="pile-icon">♻</div><div class="pile-count">${state.discardPile.length}</div><div class="pile-label">Discard</div>`;

  // Hand, fanned
  const hand = $('hand');
  hand.innerHTML = '';
  const n = state.hand.length;
  state.hand.forEach((inst, i) => {
    const card = CARDS[inst.cardId];
    const node = cardElement(inst.cardId, {
      keyHint: i + 1,
      unaffordable: card.cost > state.energy,
      dealt: ui.justDealt,
      onClick: () => callbacks.onCard(i),
    });
    const tilt = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    node.style.transform = `rotate(${tilt}deg) translateY(${lift}px)`;
    node.style.zIndex = String(i + 1);
    if (ui.selected === i) node.classList.add('selected');
    hand.appendChild(node);
  });

  $('btn-end-turn').disabled = state.busy || state.over;
  $('combat-hint').innerHTML = ui.hint || '';
}

export function floater(text, xPct, yPct, className = '') {
  const box = $('floaters');
  const node = el('div', `floater ${className}`, text);
  node.style.left = `${xPct}%`;
  node.style.top = `${yPct}%`;
  box.appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

export function banner(text) {
  const node = $('combat-banner');
  node.textContent = text;
  node.classList.remove('hidden');
  node.style.animation = 'none';
  void node.offsetWidth;
  node.style.animation = '';
  clearTimeout(banner.timer);
  banner.timer = setTimeout(() => node.classList.add('hidden'), 950);
}

// ---------- overlay ----------
export function showOverlay({ title, text, body, actions }) {
  $('overlay-title').textContent = title;
  $('overlay-text').innerHTML = text || '';
  const bodyBox = $('overlay-body');
  bodyBox.innerHTML = '';
  if (body) bodyBox.appendChild(body);
  const actionsBox = $('overlay-actions');
  actionsBox.innerHTML = '';
  for (const action of actions || []) {
    const btn = el('button', `choice-btn${action.primary ? ' primary' : ''}`,
      `${action.label}${action.sub ? `<small>${action.sub}</small>` : ''}`);
    btn.disabled = !!action.disabled;
    btn.onclick = action.onClick;
    actionsBox.appendChild(btn);
  }
  $('overlay').classList.remove('hidden');
}

export function hideOverlay() {
  $('overlay').classList.add('hidden');
}
