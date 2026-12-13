// Mouse and keyboard for Sunlit Garden. Every click is tested against the
// rects layout() computed for the current screen, so a click can only ever
// do what the picture shows it doing.
import { CARDS } from "./config.js";
import { layout } from "./render.js";
import { endTurn, enterRoom, playCardOn, restartRun, takeReward } from "./world.js";

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function handleClick(run, x, y) {
  const lay = layout(run);
  if (run.screen === "end") {
    if (inside(lay.buttons.restart, x, y)) restartRun(run);
    return;
  }
  if (run.screen === "reward") {
    for (const slot of lay.rewardCards) {
      if (inside(slot, x, y)) takeReward(run, slot.id);
    }
    return;
  }
  if (run.screen === "map") {
    for (const slot of lay.mapNodes) {
      if (inside(slot, x, y)) enterRoom(run, slot.node.id);
    }
    return;
  }
  // Battle screen.
  if (inside(lay.buttons.endTurn, x, y)) {
    endTurn(run);
    return;
  }
  // A selected card wants a target: clicking a foe plays it there.
  if (run.selectedCard >= 0) {
    for (const slot of lay.enemies) {
      if (inside(slot, x, y)) {
        playCardOn(run, run.selectedCard, slot.index);
        return;
      }
    }
    // Clicking the selected card again cancels it.
    for (const slot of lay.cards) {
      if (slot.index === run.selectedCard && inside(slot, x, y)) {
        run.selectedCard = -1;
        return;
      }
    }
    run.selectedCard = -1;
    return;
  }
  for (const slot of lay.cards) {
    if (inside(slot, x, y)) {
      // Targetless cards play at once; the rest wait for a foe.
      const kind = targetlessKind(run, slot.index);
      if (kind) playCardOn(run, slot.index, -1);
      else run.selectedCard = slot.index;
      return;
    }
  }
}

function targetlessKind(run, handIndex) {
  const card = CARDS[run.deck.hand[handIndex]];
  if (!card) return false;
  return card.kind === "attackAll" || card.kind === "block" || card.kind === "blockDraw"
    || card.kind === "energy" || card.kind === "draw" || card.kind === "heal";
}

export function handleKey(run, key) {
  const lower = key.toLowerCase();
  if (lower === "e" && run.screen === "battle") {
    endTurn(run);
    return;
  }
  if (lower === "m") {
    if (run.screen === "battle") run.screen = "map";
    else if (run.screen === "map" && run.enemies.length > 0) run.screen = "battle";
    return;
  }
  if (run.screen === "battle" && /^[1-9]$/.test(lower)) {
    const index = Number(lower) - 1;
    if (index < run.deck.hand.length) {
      if (targetlessKind(run, index)) playCardOn(run, index, -1);
      else run.selectedCard = index;
    }
  }
}
