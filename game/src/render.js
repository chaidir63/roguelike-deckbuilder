// Everything Sunlit Garden draws. layout() computes every clickable rect
// from the run state, so the input layer and the painter can never drift
// apart; draw() paints the current screen on top of a bright garden.
import { BOSS_NODE, CARDS, MAP_LINKS, MAP_ROWS, PALETTE, ROW_Y, BOSS_Y, nodePosition } from "./config.js";
import { findNode, intentText, mapNodeState } from "./world.js";

const CARD_W = 150;
const CARD_H = 168;
const HAND_Y = 536;

export function layout(run) {
  const out = { cards: [], enemies: [], mapNodes: [], rewardCards: [], buttons: {} };
  const hand = run.deck.hand;
  const totalW = hand.length * CARD_W + (hand.length - 1) * 12;
  let x = (1280 - totalW) / 2;
  hand.forEach((cardId, i) => {
    const raised = run.selectedCard === i ? -26 : 0;
    out.cards.push({ id: cardId, index: i, x, y: HAND_Y + raised, w: CARD_W, h: CARD_H });
    x += CARD_W + 12;
  });
  run.enemies.forEach((foe, i) => {
    out.enemies.push({ foe, index: i, x: foe.x - 70, y: foe.y - 80, w: 140, h: 170 });
  });
  out.buttons.endTurn = { x: 1120, y: 640, w: 132, h: 52 };
  out.buttons.map = { x: 1120, y: 20, w: 132, h: 36 };
  out.buttons.restart = { x: 574, y: 560, w: 132, h: 52 };
  const allNodes = [...MAP_ROWS.flat(), BOSS_NODE];
  allNodes.forEach((node) => {
    const pos = nodePosition(node);
    out.mapNodes.push({ node, x: pos.x - 34, y: pos.y - 34, w: 68, h: 68 });
  });
  run.rewardChoices.forEach((cardId, i) => {
    out.rewardCards.push({ id: cardId, index: i, x: 340 + i * 220, y: 260, w: 180, h: 200 });
  });
  return out;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSun(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = PALETTE.sun;
  ctx.strokeStyle = PALETTE.sunDeep;
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4));
    ctx.lineTo(x + Math.cos(a) * (r + 14), y + Math.sin(a) * (r + 14));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlyph(ctx, glyph, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  if (glyph === "sun") drawSun(ctx, x, y, size * 0.5);
  else if (glyph === "leaf" || glyph === "root") {
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.55, size * 0.3, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - size * 0.5, y + size * 0.35);
    ctx.lineTo(x + size * 0.5, y - size * 0.35);
    ctx.stroke();
  } else if (glyph === "thorn") {
    ctx.beginPath();
    ctx.moveTo(x - size * 0.4, y + size * 0.4);
    ctx.lineTo(x, y - size * 0.55);
    ctx.lineTo(x + size * 0.4, y + size * 0.4);
    ctx.closePath();
    ctx.fill();
  } else if (glyph === "bee") {
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.5, size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff8e7";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.15, y - size * 0.3);
    ctx.lineTo(x - size * 0.15, y + size * 0.3);
    ctx.moveTo(x + size * 0.15, y - size * 0.3);
    ctx.lineTo(x + size * 0.15, y + size * 0.3);
    ctx.stroke();
  } else if (glyph === "seed") {
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.32, size * 0.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === "trap") {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * size * 0.35 - size * 0.12, y + size * 0.4);
      ctx.lineTo(x + i * size * 0.35, y - size * 0.45);
      ctx.lineTo(x + i * size * 0.35 + size * 0.12, y + size * 0.4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (glyph === "flower") {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * size * 0.3, y + Math.sin(a) * size * 0.3, size * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === "drop") {
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.5);
    ctx.quadraticCurveTo(x + size * 0.45, y + size * 0.1, x, y + size * 0.45);
    ctx.quadraticCurveTo(x - size * 0.45, y + size * 0.1, x, y - size * 0.5);
    ctx.fill();
  }
  ctx.restore();
}

function drawCreature(ctx, foe) {
  const x = foe.x + (foe.shake > 0 ? (Math.random() - 0.5) * foe.shake : 0);
  const y = foe.y;
  ctx.save();
  if (foe.flash > 0) ctx.globalAlpha = 0.55 + 0.45 * (1 - foe.flash);
  ctx.fillStyle = foe.color;
  ctx.strokeStyle = "rgba(46,61,31,0.55)";
  ctx.lineWidth = 2.5;
  if (foe.body === "aphid") {
    ctx.beginPath(); ctx.ellipse(x, y, 52, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 34, y - 18, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = foe.color; ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x - 30 + i * 22, y + 30); ctx.lineTo(x - 38 + i * 22, y + 52); ctx.stroke();
    }
  } else if (foe.body === "beetle") {
    ctx.beginPath(); ctx.ellipse(x, y, 56, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 38); ctx.lineTo(x - 34, y + 36); ctx.moveTo(x, y - 38); ctx.lineTo(x + 34, y + 36); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 40, y - 26, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 52, y - 38); ctx.lineTo(x + 66, y - 56); ctx.stroke();
  } else if (foe.body === "snail") {
    ctx.beginPath(); ctx.ellipse(x, y + 18, 58, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 6, y - 14, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#8a5a2e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 6, y - 14, 20, 0.5, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 6, y - 14, 9, 0.5, Math.PI * 1.6); ctx.stroke();
    ctx.strokeStyle = foe.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 44, y - 2); ctx.lineTo(x + 52, y - 34); ctx.moveTo(x + 34, y - 2); ctx.lineTo(x + 40, y - 32); ctx.stroke();
  } else if (foe.body === "wasp") {
    ctx.beginPath(); ctx.ellipse(x, y, 46, 30, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#2e3d1f"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 12, y - 26); ctx.lineTo(x - 20, y + 24); ctx.moveTo(x + 8, y - 28); ctx.lineTo(x + 2, y + 28); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.ellipse(x - 6, y - 34, 24, 10, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 14, y - 34, 24, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // Blight Bramble: a spiky purple bush with angry eyes.
    ctx.fillStyle = foe.color;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30);
      ctx.lineTo(x + Math.cos(a) * 78, y + Math.sin(a) * 78);
      ctx.lineTo(x + Math.cos(a + 0.35) * 30, y + Math.sin(a + 0.35) * 30);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Eyes, always looking at you.
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(x - 16, y - 12, 9, 0, Math.PI * 2); ctx.arc(x + 16, y - 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d2b12";
  ctx.beginPath(); ctx.arc(x - 14, y - 12, 4.5, 0, Math.PI * 2); ctx.arc(x + 18, y - 12, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCard(ctx, cardId, x, y, w, h, opts = {}) {
  const card = CARDS[cardId];
  const playable = opts.playable !== false;
  ctx.save();
  if (!playable) ctx.globalAlpha = 0.55;
  ctx.shadowColor = "rgba(46,61,31,0.35)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = PALETTE.cardBack;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = opts.selected ? PALETTE.sunDeep : PALETTE.panelEdge;
  if (opts.selected) ctx.lineWidth = 4;
  ctx.stroke();
  // Cost sun, top left.
  drawSun(ctx, x + 24, y + 26, 13);
  ctx.fillStyle = "#7a4a00";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(card.cost), x + 24, y + 27);
  // Glyph banner.
  ctx.fillStyle = card.color;
  roundRect(ctx, x + 10, y + 48, w - 20, 52, 8);
  ctx.fill();
  drawGlyph(ctx, card.glyph, x + w / 2, y + 74, 40, "#fff8e7");
  // Name and text, kept clear of the card's bottom edge.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.fillText(card.name, x + w / 2, y + 118);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = "14px system-ui, sans-serif";
  wrapText(ctx, card.text, x + w / 2, y + 140, w - 20, 15);
  ctx.restore();
}

function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * lineH));
}

function drawTopBar(ctx, run) {
  ctx.save();
  ctx.fillStyle = "rgba(255,248,231,0.94)";
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("☀ SUNLIT GARDEN", 20, 33);
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`Floor ${run.floor}  ·  Turn ${run.screen === "battle" ? run.turn : "—"}`, 300, 33);
  // Health bar.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`♥ ${run.hp} / ${run.maxHp}`, 700, 33);
  roundRect(ctx, 716, 22, 130, 20, 10);
  ctx.fillStyle = "#e3d3a8";
  ctx.fill();
  roundRect(ctx, 716, 22, 130 * Math.max(0, run.hp / run.maxHp), 20, 10);
  ctx.fillStyle = "#e4572e";
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = "left";
  ctx.fillText(`◉ ${run.gold} seeds`, 866, 33);
  ctx.fillText(`▤ Deck ${run.deck.totalCount}`, 1000, 33);
  ctx.restore();
}

function drawEnemies(ctx, run, lay) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lay.enemies.forEach((slot) => {
    const foe = slot.foe;
    // Intent badge, above the creature, readable before the hit.
    const intent = intentText(foe);
    ctx.font = "bold 17px system-ui, sans-serif";
    const badgeW = ctx.measureText(intent).width + 34;
    roundRect(ctx, foe.x - badgeW / 2, foe.y - 122, badgeW, 32, 16);
    ctx.fillStyle = foe.intent.kind === "attack" || foe.intent.kind === "attackTwice" ? "#ffe3de" : foe.intent.kind === "grow" ? "#f3e2ff" : "#ddeffb";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = foe.intent.kind === "attack" || foe.intent.kind === "attackTwice" ? PALETTE.danger : PALETTE.inkSoft;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(intent, foe.x, foe.y - 105);
    drawCreature(ctx, foe);
    // Name, health bar, block and thorns, each on its own line.
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(foe.name, foe.x, foe.y + 58);
    roundRect(ctx, foe.x - 45, foe.y + 72, 90, 12, 6);
    ctx.fillStyle = "rgba(46,61,31,0.25)";
    ctx.fill();
    roundRect(ctx, foe.x - 45, foe.y + 72, 90 * Math.max(0, foe.hp / foe.maxHp), 12, 6);
    ctx.fillStyle = "#e4572e";
    ctx.fill();
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.inkSoft;
    let status = `${foe.hp}/${foe.maxHp} HP`;
    if (foe.block > 0) status += `  🛡 ${foe.block}`;
    if (foe.strength > 0) status += `  STR +${foe.strength}`;
    if (foe.thorns > 0) status += `  🌵 ${foe.thorns}`;
    ctx.fillText(status, foe.x, foe.y + 102);
  });
  ctx.restore();
}

function drawHand(ctx, run, lay) {
  ctx.save();
  lay.cards.forEach((slot) => {
    drawCard(ctx, slot.id, slot.x, slot.y, slot.w, slot.h, {
      selected: run.selectedCard === slot.index,
      playable: run.energy >= CARDS[slot.id].cost,
    });
  });
  // Energy orb: Sunlight, bottom left, big and yellow.
  const ex = 96;
  const ey = 622;
  drawSun(ctx, ex, ey, 40);
  ctx.fillStyle = "#7a4a00";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${run.energy}`, ex, ey - 4);
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.fillText(`/${run.maxEnergy}`, ex, ey + 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText("SUNLIGHT", ex, ey + 58);
  // Block on the gardener.
  if (run.block > 0) {
    ctx.fillStyle = "#2f8fc9";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText(`🛡 Block ${run.block}`, 640, 516);
  }
  // End Turn button.
  const b = lay.buttons.endTurn;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = run.screen === "battle" ? PALETTE.sun : "#cfc4a4";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.sunDeep;
  ctx.stroke();
  ctx.fillStyle = "#7a4a00";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.fillText("End Turn ⏎", b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

function drawMessage(ctx, run) {
  ctx.save();
  ctx.fillStyle = "rgba(255,248,231,0.92)";
  roundRect(ctx, 280, 470, 720, 34, 17);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(run.message, 640, 488);
  ctx.restore();
}

function drawBackground(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.55, PALETTE.skyBottom);
  grad.addColorStop(0.56, PALETTE.grass);
  grad.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // Drifting clouds and a fixed sun.
  drawSun(ctx, 1150, 90, 34);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 480) % 1500) - 120;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts along the bottom.
  ctx.strokeStyle = "rgba(46,61,31,0.35)";
  ctx.lineWidth = 2;
  for (let x = 24; x < 1280; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 712);
    ctx.quadraticCurveTo(x + 5, 692, x + 10, 712);
    ctx.stroke();
  }
}

function drawMap(ctx, run, lay) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("THE GARDEN MAP", 640, 84);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(run.message, 640, 112);
  // Links, drawn strong enough to read at a glance.
  ctx.strokeStyle = "rgba(46,61,31,0.65)";
  ctx.lineWidth = 4;
  const byId = {};
  [...MAP_ROWS.flat(), BOSS_NODE].forEach((n) => { byId[n.id] = nodePosition(n); });
  Object.entries(MAP_LINKS).forEach(([from, tos]) => {
    tos.forEach((to) => {
      ctx.beginPath();
      ctx.moveTo(byId[from].x, byId[from].y);
      ctx.lineTo(byId[to].x, byId[to].y);
      ctx.stroke();
    });
  });
  // Nodes.
  lay.mapNodes.forEach((slot) => {
    const node = slot.node;
    const state = mapNodeState(run, node);
    const pos = nodePosition(node);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 34, 0, Math.PI * 2);
    ctx.fillStyle = state === "done" ? "#9db98a" : state === "open" ? "#fff8e7" : "#d8cfb4";
    ctx.fill();
    ctx.lineWidth = state === "open" ? 5 : 3;
    ctx.strokeStyle = state === "open" ? PALETTE.sunDeep : "rgba(46,61,31,0.5)";
    ctx.stroke();
    const icon = node.kind === "battle" ? "⚔" : node.kind === "elite" ? "💀" : node.kind === "rest" ? "♥" : node.kind === "treasure" ? "◆" : "🌵";
    ctx.font = "26px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(icon, pos.x, pos.y - 2);
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(node.label, pos.x, pos.y + 52);
    if (state === "done") {
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillStyle = "#3f9e4d";
      ctx.fillText("✓", pos.x + 26, pos.y - 26);
    }
  });
  // Legend.
  ctx.textAlign = "left";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText("⚔ Battle    💀 Elite    ♥ Rest — heal 12    ◆ Treasure — +30 seeds    🌵 Boss — ends the run", 250, 694);
  ctx.restore();
}

function drawReward(ctx, run, lay) {
  ctx.save();
  ctx.fillStyle = "rgba(46,61,31,0.45)";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 240, 150, 800, 420, 18);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText("🌻 Victory! Choose a new card", 640, 200);
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText("One joins your deck. The map waits.", 640, 232);
  lay.rewardCards.forEach((slot) => {
    drawCard(ctx, slot.id, slot.x, slot.y, slot.w, slot.h, {});
  });
  ctx.restore();
}

function drawEnd(ctx, run, lay) {
  ctx.save();
  ctx.fillStyle = run.victory ? "rgba(255,248,231,0.94)" : "rgba(46,20,16,0.82)";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = run.victory ? PALETTE.ink : "#ffe9d6";
  ctx.font = "bold 44px system-ui, sans-serif";
  ctx.fillText(run.victory ? "🌻 THE GARDEN BLOOMS AGAIN!" : "🥀 The garden wilts…", 640, 260);
  ctx.font = "19px system-ui, sans-serif";
  const detail = run.victory
    ? `You composted the Blight Bramble on floor ${run.floor} with ${run.hp} health to spare.`
    : `The pests overran the garden on floor ${run.floor}. Plant again — every run draws differently.`;
  ctx.fillText(detail, 640, 320);
  ctx.font = "17px system-ui, sans-serif";
  ctx.fillText(`Deck: ${run.deck.totalCount} cards  ·  Seeds: ${run.gold}  ·  Cards played: ${run.playedThisTurn}`, 640, 360);
  const b = lay.buttons.restart;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = PALETTE.sun;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.sunDeep;
  ctx.stroke();
  ctx.fillStyle = "#7a4a00";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.fillText("Play Again", b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

function drawFloaters(ctx, run) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 22px system-ui, sans-serif";
  run.floaters.forEach((f) => {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (1 - f.life) * 46);
  });
  ctx.restore();
}

export function draw(ctx, run, t) {
  drawBackground(ctx, t);
  drawTopBar(ctx, run);
  const lay = layout(run);
  if (run.screen === "battle") {
    drawEnemies(ctx, run, lay);
    drawMessage(ctx, run);
    drawHand(ctx, run, lay);
  } else if (run.screen === "map") {
    drawMap(ctx, run, lay);
  } else if (run.screen === "reward") {
    drawEnemies(ctx, run, { enemies: [] });
    drawReward(ctx, run, lay);
  } else if (run.screen === "end") {
    drawEnd(ctx, run, lay);
  }
  drawFloaters(ctx, run);
}
