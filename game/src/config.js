// Everything fixed about Sunlit Garden: the palette, the cards, the
// creatures and the shape of the map. No game state lives here, only the
// definitions the rest of the game reads.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: "#aee3ff",
  skyBottom: "#eaf9d8",
  grass: "#8fce62",
  grassDark: "#6db34a",
  soil: "#b98a56",
  panel: "#fff8e7",
  panelEdge: "#d9c08a",
  ink: "#2e3d1f",
  inkSoft: "#5c6b45",
  sun: "#ffb830",
  sunDeep: "#f08c00",
  leaf: "#3f9e4d",
  thorn: "#c94f6d",
  water: "#2f8fc9",
  gold: "#e8a91c",
  danger: "#d23b2e",
  cardBack: "#fdf3d0",
};

export const START_HP = 48;
export const START_GOLD = 24;
export const HAND_SIZE = 5;
export const ENERGY_PER_TURN = 3;

// A card is an id plus a human-readable definition. cost is paid in
// Sunlight. kind tells the resolver what the card does.
export const CARDS = {
  thornLash: { name: "Thorn Lash", cost: 1, kind: "attack", amount: 6, text: "Deal 6 damage.", glyph: "thorn", color: "#c94f6d" },
  sunbeam: { name: "Sunbeam", cost: 2, kind: "attack", amount: 10, text: "Deal 10 damage.", glyph: "sun", color: "#f08c00" },
  bumbleRush: { name: "Bumble Rush", cost: 1, kind: "attackTwice", amount: 3, text: "Deal 3 damage twice.", glyph: "bee", color: "#e8a91c" },
  seedBomb: { name: "Seed Bomb", cost: 2, kind: "attackAll", amount: 4, text: "Deal 4 damage to ALL enemies.", glyph: "seed", color: "#7a5c2e" },
  brambleTrap: { name: "Bramble Trap", cost: 1, kind: "attackThorns", amount: 5, text: "Deal 5 damage. Foe takes 3 on attack.", glyph: "trap", color: "#8a4b8f" },
  thornBloom: { name: "Thorn Bloom", cost: 1, kind: "attackBlock", amount: 0, text: "Deal damage equal to your Block.", glyph: "thorn", color: "#c94f6d" },
  vineShield: { name: "Vine Shield", cost: 1, kind: "block", amount: 7, text: "Gain 7 Block.", glyph: "leaf", color: "#3f9e4d" },
  deepRoots: { name: "Deep Roots", cost: 1, kind: "blockDraw", amount: 5, text: "Gain 5 Block. Draw 1 card.", glyph: "root", color: "#6b4a2f" },
  photosynthesis: { name: "Photosynthesis", cost: 0, kind: "energy", amount: 2, text: "Gain 2 Sunlight.", glyph: "sun", color: "#f08c00" },
  pollinate: { name: "Pollinate", cost: 1, kind: "draw", amount: 2, text: "Draw 2 cards.", glyph: "flower", color: "#d97bb0" },
  dewdrop: { name: "Dewdrop", cost: 0, kind: "heal", amount: 4, text: "Restore 4 Health.", glyph: "drop", color: "#2f8fc9" },
};

export const STARTER_DECK = [
  "thornLash", "thornLash", "thornLash", "thornLash",
  "sunbeam", "sunbeam",
  "vineShield", "vineShield", "vineShield",
  "photosynthesis",
  "pollinate",
];

export const REWARD_POOL = [
  "bumbleRush", "seedBomb", "brambleTrap", "thornBloom", "deepRoots", "dewdrop",
  "sunbeam", "vineShield", "pollinate", "thornLash", "photosynthesis",
];

// Enemies. intent is chosen fresh each turn from the enemy's pattern;
// a pattern entry is [kind, amount] where kind is attack, attackTwice,
// block, or grow (gain strength).
export const ENEMIES = {
  aphid: { name: "Aphid", hp: 18, color: "#7fb069", body: "aphid", patterns: [["attack", 5], ["attack", 7], ["block", 5]] },
  beetle: { name: "Leaf Beetle", hp: 26, color: "#4a7c59", body: "beetle", patterns: [["attack", 8], ["attack", 6], ["grow", 2]] },
  snail: { name: "Garden Snail", hp: 32, color: "#c98f4e", body: "snail", patterns: [["attack", 6], ["block", 9], ["attack", 9]] },
  wasp: { name: "Meadow Wasp", hp: 16, color: "#e8a91c", body: "wasp", patterns: [["attackTwice", 4], ["attack", 7], ["attackTwice", 3]] },
  blight: { name: "Blight Bramble", hp: 64, color: "#6d3a5d", body: "bramble", patterns: [["attack", 10], ["attackTwice", 5], ["grow", 3], ["block", 10]] },
};

// The map is three rows of rooms plus the boss. Each room is one node;
// links list the nodes of the next row it can reach. kind: battle, elite,
// rest, treasure, boss.
export const MAP_ROWS = [
  [
    { id: "a1", kind: "battle", label: "Aphid Patch", x: 300 },
    { id: "a2", kind: "battle", label: "Beetle Row", x: 640 },
    { id: "a3", kind: "elite", label: "Wasp Nest", x: 980 },
  ],
  [
    { id: "b1", kind: "battle", label: "Snail Hollow", x: 240 },
    { id: "b2", kind: "rest", label: "Sunny Glade", x: 560 },
    { id: "b3", kind: "treasure", label: "Seed Cache", x: 880 },
    { id: "b4", kind: "battle", label: "Aphid Swarm", x: 1120 },
  ],
  [
    { id: "c1", kind: "battle", label: "Beetle Mound", x: 340 },
    { id: "c2", kind: "elite", label: "Wasp Queen", x: 700 },
    { id: "c3", kind: "rest", label: "Dew Pond", x: 1000 },
  ],
];

export const MAP_LINKS = {
  a1: ["b1", "b2"],
  a2: ["b2", "b3"],
  a3: ["b3", "b4"],
  b1: ["c1", "c2"],
  b2: ["c1", "c2", "c3"],
  b3: ["c2", "c3"],
  b4: ["c3"],
  c1: ["boss"],
  c2: ["boss"],
  c3: ["boss"],
};

export const BOSS_NODE = { id: "boss", kind: "boss", label: "Blight Bramble", x: 640 };

export const ROW_Y = [180, 345, 500];
export const BOSS_Y = 620;

export function nodePosition(node) {
  if (node.id === "boss") return { x: BOSS_NODE.x, y: BOSS_Y };
  const row = MAP_ROWS.findIndex((r) => r.some((n) => n.id === node.id));
  return { x: node.x, y: ROW_Y[row] };
}
