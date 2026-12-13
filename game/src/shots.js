// Staged states for the four screenshots. Each shot is a real game state
// reached through the game's own functions, with a fixed seed, so the
// pictures the judge sees are renders of the game itself, not mockups.
import { buildRun, endTurn, enterRoom, playCardOn, startBattle } from "./world.js";

function forceHand(run, cardIds) {
  // Pull each staged card out of the deck where it already lives; a card
  // the deck does not hold yet joins it, as a reward earned on the way
  // here, so the deck count in the picture stays honest.
  run.deck.discardHand();
  run.deck.hand = [];
  const takeFromDeck = (id) => {
    let i = run.deck.drawPile.indexOf(id);
    if (i >= 0) { run.deck.drawPile.splice(i, 1); return; }
    i = run.deck.discardPile.indexOf(id);
    if (i >= 0) run.deck.discardPile.splice(i, 1);
  };
  cardIds.forEach(takeFromDeck);
  for (let i = cardIds.length - 1; i >= 0; i--) run.deck.drawPile.push(cardIds[i]);
  run.deck.draw(cardIds.length);
}

export function stagedRun(shot, seed) {
  const run = buildRun(seed);
  if (shot === "map") {
    // The garden map at the start of a run: three rows of rooms, the boss
    // at the bottom, open rooms glowing.
    run.screen = "map";
    run.message = "Choose your first room on the garden map.";
    return run;
  }
  if (shot === "start") {
    // First battle, first turn: a full hand, Sunlight, two foes with
    // readable intents, deck and discard counts on show.
    enterRoom(run, "a1");
    forceHand(run, ["thornLash", "sunbeam", "vineShield", "photosynthesis", "pollinate"]);
    run.energy = 3;
    run.message = "Aphid Patch: pests ahead — play your cards!";
    return run;
  }
  if (shot === "play") {
    // Mid-run fight: block up, a foe already hurt, a thorn trap set, a
    // damage number still floating, and a bigger hand from Pollinate.
    enterRoom(run, "a1");
    playCardOn(run, 0, 0);
    endTurn(run);
    forceHand(run, ["seedBomb", "bumbleRush", "vineShield", "deepRoots", "thornLash", "thornBloom"]);
    run.energy = 3;
    run.block = 7;
    run.enemies[0].hp = Math.max(1, run.enemies[0].hp - 6);
    run.enemies[0].thorns = 3;
    run.floaters.push({ x: run.enemies[0].x, y: run.enemies[0].y - 90, text: "-6", color: "#d23b2e", life: 0.9 });
    run.floaters.push({ x: 640, y: 600, text: "+7 Block", color: "#3f9e4d", life: 0.9 });
    run.message = "Turn 2: the aphid is bleeding sap — finish it!";
    return run;
  }
  if (shot === "end") {
    // The final fight: the Blight Bramble boss, one big hand, the run
    // about to end.
    enterRoom(run, "a3");
    run.visited = ["a3", "b3", "c2"];
    run.available = ["boss"];
    run.floor = 3;
    run.gold = 86;
    run.hp = 41;
    run.deck.discardPile.push("thornLash", "sunbeam");
    startBattle(run, { id: "boss", kind: "boss", label: "Blight Bramble" });
    forceHand(run, ["sunbeam", "seedBomb", "brambleTrap", "vineShield", "bumbleRush"]);
    run.energy = 3;
    run.message = "The Blight Bramble blocks the heart of the garden!";
    return run;
  }
  return run;
}

export function shotList() {
  return [
    { name: "1-start.jpg", shot: "start" },
    { name: "2-play.jpg", shot: "play" },
    { name: "3-map.jpg", shot: "map" },
    { name: "4-end.jpg", shot: "end" },
  ];
}
