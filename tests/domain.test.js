import test from 'node:test';
import assert from 'node:assert';
import { parseAnswer } from '../public/js/domain/numbers.js';
import { Match, Deck } from '../public/js/domain/match.js';

test('numeri italiani', () => {
  const cases = { 'Cinquantasei': 56, ventiquattro: 24, centoventuno: 121, quattordici: 14, 'fa 72': 72, 'ventitré': 23, 'ventotto': 28, 'cento quarantaquattro': 144, centotto: 108 };
  for (const [s, n] of Object.entries(cases)) assert.equal(parseAnswer(s), n, s);
  for (const s of ['ciao', '54 56', '']) assert.equal(parseAnswer(s), null);
});
test('turni e cronometri indipendenti', () => {
  let t = 0;
  const m = new Match(['a', 'b'], 0, () => t);
  m.player.clock.start(); t = 5000;
  assert.equal(m.answer(-1), false); assert.equal(m.active, 0);
  m.answer(m.question.a * m.question.b); t = 9000;
  assert.equal(m.players[0].clock.remaining(), 55000);
  assert.equal(m.players[1].clock.remaining(), 60000);
});
test('144 combinazioni', () => {
  const d = new Deck();
  assert.equal(new Set(Array.from({ length: 144 }, () => { const q = d.next(); return q.a + 'x' + q.b; })).size, 144);
});
