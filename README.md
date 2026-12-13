# Sunlit Garden

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/chaidir63/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/chaidir63/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Sunlit Garden — a bright daylight roguelike deckbuilder. No fog, no black: every battle plays in full sun, the whole garden map is visible, and every enemy tells you its next move before it hits. Build a deck of garden cards, spend Sunlight to play them, and clear the map room by room until the Blight Bramble falls and the garden blooms again.

## How it plays

- **Deck, hand, Sunlight.** Start with 11 cards, draw 5 a turn, spend Sunlight (3 a turn) to play them. Photosynthesis grows more Sunlight; Pollinate draws deeper.
- **Enemies with readable intents.** Every foe shows its next move above its head — attack for N, block, or grow stronger — so you plan around the hit that is coming, not the one that already landed.
- **A map that ends the run.** Three rows of branching rooms (battles, elites, rest glades, seed caches) lead to the boss, the Blight Bramble. Beat it and the run ends in victory.
- **Runs differ because draws differ.** After every victory you pick 1 of 3 new cards — Seed Bomb, Bumble Rush, Bramble Trap, Thorn Bloom, Deep Roots, Dewdrop and more — so no two decks play the same. Cards combine: Vine Shield builds the Block that Thorn Bloom turns into damage, and Bramble Trap punishes every foe that attacks.
- **Feel.** Cards snap into place, damage numbers float up off the foe, thorns bite back when a foe attacks, and the turn ends exactly when you press End Turn.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Play with the mouse (click a card, then a foe) or the keyboard (1–5 play a card, E ends the turn, M opens the map).

---

<sub>Entered on [make.fun](https://make.fun/?ref=a7hzkas8&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
