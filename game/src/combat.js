// combat.js — the turn-based card engine.
// Player turn: spend energy on cards from a 5-card hand. Enemy turn: each
// living enemy performs the intent it telegraphed. Burn, Weak, Vulnerable,
// Strength and Block all interact; relics bend the opening rules.

import { CARDS } from './cards.js';
import { ENEMIES } from './enemies.js';

let uidCounter = 1;
const instance = (cardId) => ({ uid: uidCounter++, cardId });

export function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createCombat(run, enemyIds, rng, hooks) {
  const has = (relic) => run.relics.includes(relic);
  const state = {
    run, rng, hooks,
    turn: 0,
    over: false, won: false, busy: false,
    maxEnergy: 3 + (has('emberlocket') ? 1 : 0),
    energy: 0,
    hand: [], drawPile: shuffle(rng, run.deck.map(instance)),
    discardPile: [], exhaustPile: [],
    player: {
      block: has('sootcharm') ? 7 : 0,
      strength: has('mothwing') ? 1 : 0,
      weak: 0, vuln: 0,
      powers: { blockEachTurn: 0, drawEachTurn: 0, energyEachTurn: 0 },
      firstAttackBonus: has('bellclapper') ? 6 : 0,
    },
    enemies: enemyIds.map((id) => {
      const def = ENEMIES[id];
      const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
      return {
        id, def, hp, maxHp: hp, block: 0, strength: 0,
        burn: 0, vuln: 0, weak: 0,
        moveIdx: Math.floor(rng() * def.moves.length),
      };
    }),
  };
  return state;
}

export const livingEnemies = (state) => state.enemies.filter((e) => e.hp > 0);
export const currentMove = (enemy) => enemy.def.moves[enemy.moveIdx % enemy.def.moves.length];

function emit(state, event) {
  state.hooks.onEvent(event);
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 10) return;
    if (!state.drawPile.length) {
      if (!state.discardPile.length) return;
      state.drawPile = shuffle(state.rng, state.discardPile);
      state.discardPile = [];
      emit(state, { type: 'reshuffle' });
    }
    state.hand.push(state.drawPile.pop());
  }
}

// Start of the player's turn: block falls away, energy refills, draw 5.
export function startPlayerTurn(state) {
  state.turn++;
  const p = state.player;
  p.block = p.powers.blockEachTurn;
  state.energy = state.maxEnergy + p.powers.energyEachTurn;
  let draw = 5 + p.powers.drawEachTurn;
  if (state.turn === 1 && state.run.relics.includes('glasseye')) draw += 2;
  drawCards(state, draw);
  emit(state, { type: 'banner', text: state.turn === 1 ? 'Fight!' : `Turn ${state.turn}` });
  emit(state, { type: 'render' });
}

function damageEnemy(state, enemy, raw) {
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  emit(state, { type: 'damage', side: 'enemy', enemy, amount: dealt, blocked });
  if (enemy.hp <= 0) emit(state, { type: 'death', enemy });
  return dealt;
}

function damagePlayer(state, raw, sourceWeak) {
  let amount = raw;
  if (sourceWeak > 0) amount = Math.floor(amount * 0.75);
  if (state.player.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(state.player.block, amount);
  state.player.block -= blocked;
  const dealt = amount - blocked;
  state.run.hp = Math.max(0, state.run.hp - dealt);
  emit(state, { type: 'damage', side: 'player', amount: dealt, blocked });
  return dealt;
}

function checkEnd(state) {
  if (state.over) return true;
  if (state.run.hp <= 0) {
    state.over = true; state.won = false;
    emit(state, { type: 'combatEnd', won: false });
    return true;
  }
  if (livingEnemies(state).length === 0) {
    state.over = true; state.won = true;
    emit(state, { type: 'combatEnd', won: true });
    return true;
  }
  return false;
}

// Play hand[handIndex]. Enemy-target cards need a living target index.
// Returns true when the card was played.
export function playCard(state, handIndex, target) {
  if (state.over || state.busy) return false;
  const inst = state.hand[handIndex];
  if (!inst) return false;
  const card = CARDS[inst.cardId];
  if (card.cost > state.energy) {
    emit(state, { type: 'denied', text: 'Not enough energy!' });
    return false;
  }
  if (card.target === 'enemy' && (!target || target.hp <= 0)) {
    emit(state, { type: 'needTarget', handIndex });
    return false;
  }
  state.energy -= card.cost;
  state.hand.splice(handIndex, 1);
  emit(state, { type: 'playCard', card, inst });

  let exhaust = card.type === 'power';
  for (const fx of card.fx) {
    if (fx.dmg !== undefined) {
      let raw = fx.dmg + state.player.strength;
      if (state.player.firstAttackBonus) { raw += state.player.firstAttackBonus; state.player.firstAttackBonus = 0; }
      if (state.player.weak > 0) raw = Math.floor(raw * 0.75);
      damageEnemy(state, target, raw);
    }
    if (fx.dmgAll !== undefined) {
      let raw = fx.dmgAll + state.player.strength;
      if (state.player.firstAttackBonus) { raw += state.player.firstAttackBonus; state.player.firstAttackBonus = 0; }
      if (state.player.weak > 0) raw = Math.floor(raw * 0.75);
      for (const e of livingEnemies(state)) damageEnemy(state, e, raw);
    }
    if (fx.block !== undefined) { state.player.block += fx.block; emit(state, { type: 'blockGain', amount: fx.block }); }
    if (fx.burn !== undefined && target) { target.burn += fx.burn; emit(state, { type: 'status', enemy: target }); }
    if (fx.burnAll !== undefined) for (const e of livingEnemies(state)) e.burn += fx.burnAll;
    if (fx.vuln !== undefined && target) target.vuln += fx.vuln;
    if (fx.weak !== undefined && target) target.weak += fx.weak;
    if (fx.weakAll !== undefined) for (const e of livingEnemies(state)) e.weak += fx.weakAll;
    if (fx.draw !== undefined) drawCards(state, fx.draw);
    if (fx.energy !== undefined) state.energy += fx.energy;
    if (fx.heal !== undefined) {
      const healed = Math.min(fx.heal, state.run.maxHp - state.run.hp);
      state.run.hp += healed;
      emit(state, { type: 'heal', amount: healed });
    }
    if (fx.strength !== undefined) state.player.strength += fx.strength;
    if (fx.blockEachTurn !== undefined) state.player.powers.blockEachTurn += fx.blockEachTurn;
    if (fx.drawEachTurn !== undefined) state.player.powers.drawEachTurn += fx.drawEachTurn;
    if (fx.energyEachTurn !== undefined) state.player.powers.energyEachTurn += fx.energyEachTurn;
    if (fx.exhaustSelf) exhaust = true;
  }
  (exhaust ? state.exhaustPile : state.discardPile).push(inst);
  emit(state, { type: 'render' });
  checkEnd(state);
  return true;
}

// Potions resolve outside the card flow but through the same damage rules.
export function usePotion(state, potionId) {
  if (state.over || state.busy) return false;
  if (potionId === 'draught') {
    const healed = Math.min(12, state.run.maxHp - state.run.hp);
    state.run.hp += healed;
    emit(state, { type: 'heal', amount: healed });
  } else if (potionId === 'fireflask') {
    for (const e of livingEnemies(state)) damageEnemy(state, e, 10);
  } else if (potionId === 'tonic') {
    state.energy += 2;
  } else return false;
  emit(state, { type: 'render' });
  checkEnd(state);
  return true;
}

// End turn: discard the hand, burn ticks, then each enemy performs the
// intent it showed. Async so the renderer can animate every blow.
export async function endTurn(state) {
  if (state.over || state.busy) return;
  state.busy = true;
  state.discardPile.push(...state.hand);
  state.hand = [];
  emit(state, { type: 'render' });
  await state.hooks.wait(320);

  for (const enemy of livingEnemies(state)) {
    if (state.over) break;
    if (enemy.burn > 0) {
      const tick = enemy.burn;
      enemy.burn -= 1;
      enemy.hp = Math.max(0, enemy.hp - tick);
      emit(state, { type: 'burnTick', enemy, amount: tick });
      if (enemy.hp <= 0) emit(state, { type: 'death', enemy });
      emit(state, { type: 'render' });
      await state.hooks.wait(420);
      if (checkEnd(state)) break;
      if (enemy.hp <= 0) continue;
    }
    const move = currentMove(enemy);
    enemy.moveIdx++;
    emit(state, { type: 'enemyAct', enemy, move });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        damagePlayer(state, move.dmg + enemy.strength, enemy.weak);
        emit(state, { type: 'render' });
        await state.hooks.wait(380);
        if (checkEnd(state)) break;
      }
    } else if (move.kind === 'block') {
      enemy.block += move.block;
      emit(state, { type: 'enemyBlock', enemy, amount: move.block });
      await state.hooks.wait(360);
    } else if (move.kind === 'buff') {
      enemy.strength += move.strength;
      emit(state, { type: 'enemyBuff', enemy, amount: move.strength });
      await state.hooks.wait(360);
    } else if (move.kind === 'debuff') {
      if (move.weak) state.player.weak += move.weak;
      if (move.vuln) state.player.vuln += move.vuln;
      emit(state, { type: 'playerHexed', enemy, move });
      await state.hooks.wait(360);
    }
    emit(state, { type: 'render' });
    if (checkEnd(state)) break;
  }

  // Statuses decay at the end of the round.
  for (const e of state.enemies) {
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    e.block = 0;
  }
  if (state.player.weak > 0) state.player.weak--;
  if (state.player.vuln > 0) state.player.vuln--;

  state.busy = false;
  if (!state.over) startPlayerTurn(state);
}
