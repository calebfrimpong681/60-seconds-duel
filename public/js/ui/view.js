export const $ = id => document.getElementById(id);
export function show(screen) { for (const id of ['home', 'game', 'end']) $(id).hidden = id !== screen; }
/** Scrive sullo schermo solo se il testo è cambiato. */
function setText(el, text) { if (el.textContent !== text) el.textContent = text; }
export function render(match) {
  match.players.forEach((p, i) => {
    const card = $('c' + i), ms = p.clock.remaining();
    setText(card.querySelector('h2'), p.name);
    setText(card.querySelector('output'), (ms / 1000).toFixed(1));
    setText(card.querySelector('small'), `Risposte corrette: ${p.correct}`);
    card.classList.toggle('active', i === match.active);
    card.classList.toggle('danger', i === match.active && ms <= 10000);
  });
  setText($('turn'), `Tocca a ${match.player.name}`);
}
export function question(q) { $('question').textContent = q ? `${q.a} × ${q.b}` : '?'; }
export function mic(on) { $('mic').className = on ? 'on' : ''; $('mic').querySelector('span').textContent = on ? 'Ti ascolto' : 'Microfono in attesa'; }
export function feedback(text, type) {
  $('feedback').textContent = text;
  document.body.className = type ?? '';
  if (type) setTimeout(() => (document.body.className = ''), 600);
}
export function overlay(big, msg = '', buttons = false) {
  $('overlay').hidden = big === null;
  $('big').textContent = big ?? '';
  $('msg').textContent = msg;
  $('resume').hidden = $('quit').hidden = !buttons;
}
export function results(match, loser) {
  const win = match.players[1 - loser];
  $('winner').textContent = `Vince ${win.name}!`;
  $('loser').textContent = `${match.players[loser].name} ha finito il tempo.`;
  $('stats').replaceChildren(...match.players.map((p, i) => {
    const d = document.createElement('div');
    d.className = `card active p${i}`;
    d.textContent = `${p.name}: ${p.correct} corrette, ${(p.clock.remaining() / 1000).toFixed(1)} s rimasti`;
    return d;
  }));
  show('end');
}
