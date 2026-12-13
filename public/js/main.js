import * as game from './controller/game.js';
import { checkMicrophone } from './services/speech.js';
import { beep } from './services/sounds.js';
import { $ } from './ui/view.js';

let starter = 0;
const name = i => $('n' + i).value.trim() || `Giocatore ${i + 1}`;
const label = () => ($('starter').textContent = `Inizia: ${name(starter)} (cambia)`);
label();
$('n0').oninput = $('n1').oninput = label;
$('starter').onclick = () => { starter = 1 - starter; label(); };
$('check').onclick = async () => {
  beep(660);
  $('check').disabled = true; $('status').textContent = 'Controllo il microfono…';
  try { await checkMicrophone(); $('status').textContent = 'Microfono pronto ✅'; $('start').disabled = false; }
  catch (e) { $('status').textContent = e.message + ' Premi di nuovo per riprovare.'; $('start').disabled = true; }
  $('check').disabled = false;
};
$('start').onclick = () => game.newGame([name(0), name(1)], starter);
$('pause').onclick = () => game.pause();
$('resume').onclick = game.resume;
$('quit').onclick = $('back').onclick = game.quit;
$('again').onclick = game.restart;
document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); });
