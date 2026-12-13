// The run: everything that changes as you play. A run holds the gardener
// (health, gold, deck), the map (which rooms are done, where you stand),
// and the current fight (enemies, block, energy, turn). The renderer and
// the input layer read this object; only the functions here change it.
import {
  BOSS_NODE, BOSS_Y, CARDS, ENEMIES, ENERGY_PER_TURN, HAND_SIZE, MAP_LINKS,
  MAP_ROWS, REWARD_POOL, ROW_Y, START_GOLD, START_HP,
} from "./config.js";
import { Deck } from "./deck.js";
import { makeRng } from "./random.js";

export function buildRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed,
    rng,
    screen: "map",
    hp: START_HP,
    maxHp: START_HP,
    gold: START_GOLD,
    floor: 0,
    deck: new Deck(rng, [
      "thornLash", "thornLash", "thornLash", "thornLash",
      "sunbeam", "sunbeam",
      "vineShield", "vineShield", "vineShield",
      "photosynthesis", "pollinate",
    ]),
    visited: [],
    currentNodeId: null,
    available: MAP_ROWS[0].map((n) => n.id),
    enemies: [],
    energy: ENERGY_PER_TURN,
    maxEnergy: ENERGY_PER_TURN,
    block: 0,
    turn: 0,
    combatLog: [],
    rewardChoices: [],
    rewardTaken: false,
    victory: false,
    defeat: false,
    message: "Choose your first room on the garden map.",
    floaters: [],
    selectedCard: -1,
    playedThisTurn: 0,
  };
  return run;
}

export function findNode(id) {
  if (id === "boss") return BOSS_NODE;
  for (const row of MAP_ROWS) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

// Where a map node sits on the screen: its own x, its row's height.
export function nodePosition(node) {
  if (node.id === "boss") return { x: BOSS_NODE.x, y: BOSS_Y };
  const rowIndex = MAP_ROWS.findIndex((row) => row.some((room) => room.id === node.id));
  return { x: node.x, y: ROW_Y[rowIndex] };
}

export function mapNodeState(run, node) {
  if (run.visited.includes(node.id)) return "done";
  if (run.available.includes(node.id)) return "open";
  return "locked";
}

export function enterRoom(run, nodeId) {
  const node = findNode(nodeId);
  if (!node || !run.available.includes(nodeId)) return false;
  run.currentNodeId = nodeId;
  run.visited.push(nodeId);
  run.floor += 1;
  run.available = (MAP_LINKS[nodeId] || []).slice();
  if (node.kind === "rest") {
    const healed = Math.min(12, run.maxHp - run.hp);
    run.hp += healed;
    run.message = `Sunny Glade: you rest in the sun and restore ${healed} Health.`;
    run.screen = "map";
    return true;
  }
  if (node.kind === "treasure") {
    run.gold += 30;
    run.message = "Seed Cache: you dig up 30 gold seeds!";
    run.screen = "map";
    return true;
  }
  startBattle(run, node);
  return true;
}

function spawnEnemy(run, key, x, y) {
  const def = ENEMIES[key];
  const foe = {
    key, name: def.name, hp: def.hp, maxHp: def.hp,
    color: def.color, body: def.body,
    block: 0, strength: 0, thorns: 0,
    patterns: def.patterns, patternIndex: run.rng.int(0, def.patterns.length - 1),
    intent: null, x, y, shake: 0, flash: 0,
  };
  pickIntent(run, foe);
  return foe;
}

export function startBattle(run, node) {
  run.enemies = [];
  run.block = 0;
  run.turn = 1;
  run.playedThisTurn = 0;
  run.rewardChoices = [];
  run.rewardTaken = false;
  run.selectedCard = -1;
  const spots = [{ x: 430, y: 300 }, { x: 700, y: 270 }, { x: 950, y: 300 }];
  if (node.kind === "boss") {
    run.enemies.push(spawnEnemy(run, "blight", 640, 300));
    run.message = "The Blight Bramble blocks the heart of the garden!";
  } else if (node.kind === "elite") {
    run.enemies.push(spawnEnemy(run, "wasp", 520, 290));
    run.enemies.push(spawnEnemy(run, "beetle", 800, 290));
    run.message = "An elite patch! Two tough pests guard this room.";
  } else {
    const table = {
      "Aphid Patch": ["aphid", "aphid"],
      "Beetle Row": ["beetle", "aphid"],
      "Snail Hollow": ["snail", "aphid"],
      "Aphid Swarm": ["aphid", "aphid", "aphid"],
      "Beetle Mound": ["beetle", "beetle"],
    };
    const keys = table[node.label] || ["aphid", "beetle"];
    keys.forEach((key, i) => {
      const spot = spots[keys.length === 1 ? 1 : i] || spots[1];
      const offset = keys.length === 3 ? [-190, 0, 190][i] : keys.length === 2 ? [-130, 130][i] : 0;
      run.enemies.push(spawnEnemy(run, key, spot.x + offset, spot.y));
    });
    run.message = `${node.label}: pests ahead — play your cards!`;
  }
  run.deck.discardHand();
  run.deck.draw(HAND_SIZE);
  run.energy = run.maxEnergy;
  run.screen = "battle";
}

export function pickIntent(run, foe) {
  const [kind, amount] = foe.patterns[foe.patternIndex % foe.patterns.length];
  foe.patternIndex += 1;
  foe.intent = { kind, amount };
}

export function intentText(foe) {
  const bonus = foe.strength;
  if (foe.intent.kind === "attack") return `ATK ${foe.intent.amount + bonus}`;
  if (foe.intent.kind === "attackTwice") return `ATK ${foe.intent.amount + bonus} x2`;
  if (foe.intent.kind === "block") return `BLOCK ${foe.intent.amount}`;
  if (foe.intent.kind === "grow") return `STR +${foe.intent.amount}`;
  return "";
}

export function playCardOn(run, handIndex, enemyIndex) {
  if (run.screen !== "battle") return false;
  const cardId = run.deck.hand[handIndex];
  const card = CARDS[cardId];
  if (!card || run.energy < card.cost) return false;
  const target = run.enemies[enemyIndex];
  const needsTarget = card.kind === "attack" || card.kind === "attackTwice"
    || card.kind === "attackThorns" || card.kind === "attackBlock";
  if (needsTarget && !target) return false;
  run.energy -= card.cost;
  run.deck.playCard(handIndex);
  run.selectedCard = -1;
  run.playedThisTurn += 1;
  resolveCard(run, card, target);
  run.combatLog.unshift(`${card.name} played.`);
  if (run.combatLog.length > 4) run.combatLog.pop();
  checkBattleEnd(run);
  return true;
}

function damageEnemy(run, foe, amount) {
  let left = amount;
  if (foe.block > 0) {
    const absorbed = Math.min(foe.block, left);
    foe.block -= absorbed;
    left -= absorbed;
  }
  foe.hp -= left;
  foe.flash = 1;
  foe.shake = 6;
  addFloater(run, foe.x, foe.y - 70, `-${amount}`, "#d23b2e");
  if (foe.hp <= 0) {
    foe.hp = 0;
    run.combatLog.unshift(`${foe.name} is composted!`);
  }
}

function damageGardener(run, amount) {
  let left = amount;
  if (run.block > 0) {
    const absorbed = Math.min(run.block, left);
    run.block -= absorbed;
    left -= absorbed;
  }
  run.hp -= left;
  addFloater(run, 640, 620, `-${amount}`, "#d23b2e");
  if (run.hp <= 0) {
    run.hp = 0;
    run.defeat = true;
    run.screen = "end";
  }
}

export function addFloater(run, x, y, text, color) {
  run.floaters.push({ x, y, text, color, life: 1 });
}

function resolveCard(run, card, target) {
  if (card.kind === "attack") damageEnemy(run, target, card.amount);
  if (card.kind === "attackTwice") {
    damageEnemy(run, target, card.amount);
    if (target.hp > 0) damageEnemy(run, target, card.amount);
  }
  if (card.kind === "attackAll") run.enemies.forEach((foe) => { if (foe.hp > 0) damageEnemy(run, foe, card.amount); });
  if (card.kind === "attackThorns") {
    damageEnemy(run, target, card.amount);
    if (target.hp > 0) target.thorns += 3;
  }
  if (card.kind === "attackBlock") {
    // Thorn Bloom: your Block becomes the damage — the combo that makes
    // Vine Shield and Deep Roots attack cards too.
    damageEnemy(run, target, run.block);
  }
  if (card.kind === "block") {
    run.block += card.amount;
    addFloater(run, 640, 620, `+${card.amount} Block`, "#3f9e4d");
  }
  if (card.kind === "blockDraw") {
    run.block += card.amount;
    run.deck.draw(1);
    addFloater(run, 640, 620, `+${card.amount} Block`, "#3f9e4d");
  }
  if (card.kind === "energy") {
    run.energy += card.amount;
    addFloater(run, 190, 640, `+${card.amount} ☀`, "#f08c00");
  }
  if (card.kind === "draw") run.deck.draw(card.amount);
  if (card.kind === "heal") {
    const healed = Math.min(card.amount, run.maxHp - run.hp);
    run.hp += healed;
    addFloater(run, 640, 620, `+${healed} HP`, "#2f8fc9");
  }
  run.enemies = run.enemies.filter((foe) => foe.hp > 0);
}

function checkBattleEnd(run) {
  if (run.screen !== "battle") return;
  if (run.enemies.length === 0) {
    const node = findNode(run.currentNodeId);
    run.gold += 12;
    if (node && node.kind === "boss") {
      run.victory = true;
      run.screen = "end";
      run.message = "The garden blooms again!";
      return;
    }
    run.rewardChoices = pickRewards(run);
    run.screen = "reward";
    run.message = "Victory! Choose a new card for your deck.";
  }
}

function pickRewards(run) {
  const pool = REWARD_POOL.slice();
  const choices = [];
  while (choices.length < 3 && pool.length > 0) {
    const index = Math.floor(run.rng.next() * pool.length);
    choices.push(pool.splice(index, 1)[0]);
  }
  return choices;
}

export function takeReward(run, cardId) {
  if (run.screen !== "reward" || run.rewardTaken) return false;
  run.deck.addCard(cardId);
  run.rewardTaken = true;
  run.message = `${CARDS[cardId].name} joins your deck.`;
  run.screen = "map";
  return true;
}

export function endTurn(run) {
  if (run.screen !== "battle") return false;
  run.deck.discardHand();
  for (const foe of run.enemies) {
    if (foe.hp <= 0) continue;
    if (foe.thorns > 0) {
      damageEnemy(run, foe, foe.thorns);
      run.combatLog.unshift(`${foe.name} takes ${foe.thorns} thorn damage.`);
    }
    if (foe.hp <= 0) continue;
    const bonus = foe.strength;
    if (foe.intent.kind === "attack") damageGardener(run, foe.intent.amount + bonus);
    if (foe.intent.kind === "attackTwice") {
      damageGardener(run, foe.intent.amount + bonus);
      if (!run.defeat) damageGardener(run, foe.intent.amount + bonus);
    }
    if (foe.intent.kind === "block") foe.block += foe.intent.amount;
    if (foe.intent.kind === "grow") foe.strength += foe.intent.amount;
    foe.block = foe.intent.kind === "block" ? foe.block : 0;
    pickIntent(run, foe);
  }
  run.enemies = run.enemies.filter((foe) => foe.hp > 0);
  if (run.defeat) return true;
  checkBattleEnd(run);
  if (run.screen !== "battle") return true;
  run.turn += 1;
  run.block = 0;
  run.energy = run.maxEnergy;
  run.deck.draw(HAND_SIZE);
  run.message = `Turn ${run.turn}: draw ${HAND_SIZE} cards, ${run.maxEnergy} Sunlight.`;
  return true;
}

export function restartRun(run) {
  const fresh = buildRun(run.seed + 1);
  Object.keys(fresh).forEach((key) => { run[key] = fresh[key]; });
}
