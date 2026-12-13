export class Clock {
  constructor(ms, now) { this.left = ms; this.now = now; this.since = null; }
  start() { this.since ??= this.now(); }
  stop() { this.left = this.remaining(); this.since = null; }
  remaining() { return Math.max(0, this.left - (this.since === null ? 0 : this.now() - this.since)); }
}
export class Deck {
  cards = []; last = null;
  next() {
    if (!this.cards.length) {
      for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) this.cards.push({ a, b });
    }
    let i;
    do i = Math.floor(Math.random() * this.cards.length);
    while (this.last && this.cards[i].a === this.last.a && this.cards[i].b === this.last.b);
    return (this.last = this.cards.splice(i, 1)[0]);
  }
}
export class Match {
  constructor(names, starter, now = () => performance.now()) {
    this.players = names.map(name => ({ name, correct: 0, clock: new Clock(60000, now) }));
    this.active = this.starter = starter;
    this.deck = new Deck();
    this.question = this.deck.next();
  }
  get player() { return this.players[this.active]; }
  newQuestion() { this.question = this.deck.next(); }
  answer(value) {
    if (value !== this.question.a * this.question.b) return false;
    this.player.clock.stop();
    this.player.correct++;
    this.active = 1 - this.active;
    this.newQuestion();
    return true;
  }
}
