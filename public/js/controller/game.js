import { Match } from '../domain/match.js';
import { parseAnswer } from '../domain/numbers.js';
import { listen, stopListening } from '../services/speech.js';
import { beep } from '../services/sounds.js';
import * as view from '../ui/view.js';

let match, state = 'idle', countdown, ticker;

function halt() {
  clearTimeout(countdown); stopListening();
  match?.players.forEach(p => p.clock.stop());
  view.mic(false);
}
export function newGame(names, starter) {
  quit(); match = new Match(names, starter);
  view.show('game'); view.feedback('');
  ticker = setInterval(tick, 50);
  prepareTurn();
}
export function quit() { halt(); clearInterval(ticker); state = 'idle'; view.show('home'); }

/** Microfono spento durante il conto alla rovescia: niente voci in ritardo né beep ascoltati. */
function prepareTurn(n = 3) {
  state = 'countdown';
  view.question(null); view.render(match);
  view.overlay(n || 'VIA!', `Preparati, ${match.player.name}`);
  beep(n ? 440 : 880, n ? 0.2 : 0.35);
  countdown = setTimeout(n ? () => prepareTurn(n - 1) : startTurn, n ? 1000 : 500);
}
function startTurn() {
  state = 'playing';
  view.overlay('VIA!', 'Attivo il microfono…');
  listen({
    onUp() { view.overlay(null); view.question(match.question); view.mic(true); match.player.clock.start(); },
    onDown() { match.player.clock.stop(); view.mic(false); },
    onText: handle,
    onError: pause
  });
}
function handle(texts, isFinal) {
  if (state !== 'playing') return;
  if (match.player.clock.remaining() <= 0) return finish();
  // Chrome propone più interpretazioni: se una è quella giusta, vale quella
  const values = texts.map(parseAnswer).filter(v => v !== null);
  const correct = match.question.a * match.question.b;
  // I risultati provvisori valgono solo se giusti: errori e avvisi aspettano quello definitivo
  if (!isFinal && !values.includes(correct)) return;
  const value = values.includes(correct) ? correct : values[0] ?? null;
  if (value === null) return view.feedback(`Ho sentito "${texts[0].trim()}": ripeti solo il numero.`);
  if (!match.answer(value)) { beep(180); return view.feedback(`${value} è sbagliato, riprova.`, 'no'); }
  stopListening(); view.mic(false); beep(1200);
  view.feedback('Corretto!', 'ok');
  state = 'switching';
  view.render(match); view.question(null);
  countdown = setTimeout(() => prepareTurn(1), 800);
}
export function pause(reason = 'Partita in pausa.') {
  if (state === 'idle' || state === 'paused' || state === 'over') return;
  halt(); state = 'paused';
  view.render(match);
  view.overlay('Pausa', reason, true);
}
export function resume() {
  if (state !== 'paused') return;
  match.newQuestion(); // evita di usare la pausa per calcolare
  view.feedback(''); prepareTurn();
}
export function restart() { newGame(match.players.map(p => p.name), match.starter); }
function tick() {
  if (state !== 'playing') return;
  view.render(match);
  if (match.player.clock.remaining() <= 0) finish();
}
function finish() {
  halt(); clearInterval(ticker); state = 'over';
  beep(120, 1);
  view.results(match, match.active);
}
