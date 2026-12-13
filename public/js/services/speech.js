const Recognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const supported = Boolean(Recognition);
const MESSAGES = {
  'not-allowed': 'Microfono non autorizzato: consentilo dall’icona nella barra degli indirizzi.',
  'service-not-allowed': 'Il servizio vocale non è consentito dal browser.',
  'audio-capture': 'Nessun microfono disponibile.',
  network: 'Problema di rete: il riconoscimento di Chrome richiede Internet.'
};
let session = null;

export function stopListening() {
  const s = session; session = null;
  if (!s) return;
  clearTimeout(s.retry); clearTimeout(s.watchdog);
  s.rec?.abort();
}

/** Ascolta fino a stopListening(). Gli eventi di sessioni vecchie vengono ignorati. */
export function listen({ onUp, onDown, onText, onError }) {
  stopListening();
  const s = session = { quickEnds: 0 };
  const alive = rec => session === s && s.rec === rec;
  const fail = msg => { stopListening(); onError(msg); };
  const open = () => {
    const rec = s.rec = new Recognition();
    let startedAt = 0;
    Object.assign(rec, { lang: 'it-IT', continuous: true, interimResults: true, maxAlternatives: 3 });
    rec.onstart = () => { if (!alive(rec)) return; clearTimeout(s.watchdog); startedAt = Date.now(); onUp(); };
    rec.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length && alive(rec); i++)
        onText(Array.from(e.results[i], alt => alt.transcript), e.results[i].isFinal);
    };
    rec.onerror = e => {
      if (alive(rec) && !['no-speech', 'aborted'].includes(e.error)) fail(MESSAGES[e.error] ?? `Errore vocale: ${e.error}`);
    };
    rec.onend = () => {
      if (!alive(rec)) return;
      onDown();
      s.quickEnds = Date.now() - startedAt < 1000 ? s.quickEnds + 1 : 0;
      if (s.quickEnds >= 5) return fail('Il riconoscimento vocale continua a chiudersi.');
      s.retry = setTimeout(open, 150);
    };
    s.watchdog = setTimeout(() => fail('Il servizio vocale non risponde.'), 5000);
    try { rec.start(); } catch { fail('Impossibile avviare il riconoscimento vocale.'); }
  };
  open();
}

export async function checkMicrophone() {
  if (!supported) throw new Error('Browser non compatibile: usa Google Chrome.');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());
  } catch { throw new Error('Microfono non autorizzato o non disponibile.'); }
  await new Promise((resolve, reject) => listen({
    onUp: () => { stopListening(); resolve(); },
    onDown() {}, onText() {}, onError: m => reject(new Error(m))
  }));
}
