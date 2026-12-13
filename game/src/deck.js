// The deck: draw pile, hand, discard pile and exhaust pile. One object
// owns all four so a shuffle or a reshuffle can never lose a card.
import { shuffleInto } from "./random.js";

export class Deck {
  constructor(rng, cardIds) {
    this.rng = rng;
    this.drawPile = shuffleInto(rng, cardIds.slice());
    this.hand = [];
    this.discardPile = [];
    this.exhaustPile = [];
  }

  get totalCount() {
    return this.drawPile.length + this.hand.length + this.discardPile.length + this.exhaustPile.length;
  }

  draw(count) {
    for (let i = 0; i < count; i++) {
      if (this.drawPile.length === 0) {
        if (this.discardPile.length === 0) return;
        this.drawPile = shuffleInto(this.rng, this.discardPile);
        this.discardPile = [];
      }
      this.hand.push(this.drawPile.pop());
    }
  }

  discardHand() {
    this.discardPile.push(...this.hand);
    this.hand = [];
  }

  playCard(index) {
    const [card] = this.hand.splice(index, 1);
    this.discardPile.push(card);
    return card;
  }

  addCard(cardId) {
    this.discardPile.push(cardId);
  }
}
