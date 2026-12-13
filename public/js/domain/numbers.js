const U = ['', 'uno','due','tre','quattro','cinque','sei','sette','otto','nove','dieci','undici','dodici','tredici','quattordici','quindici','sedici','diciassette','diciotto','diciannove'];
const T = ['venti','trenta','quaranta','cinquanta','sessanta','settanta','ottanta','novanta'];
const WORDS = new Map();
const below100 = [...U];
T.forEach((t, i) => {
  for (let u = 0; u < 10; u++) below100[20 + i * 10 + u] = (u === 1 || u === 8 ? t.slice(0, -1) : t) + U[u];
});
for (let n = 1; n < 100; n++) {
  WORDS.set(below100[n], n);
  WORDS.set('cento' + below100[n], 100 + n);
  if (/^(uno|otto|ott)/.test(below100[n])) WORDS.set('cent' + below100[n], 100 + n);
}
WORDS.set('cento', 100).set('un', 1);
const FILLERS = new Set(['fa','e','uguale','a','risposta','la','il','eh','ehm','sono','allora']);

/** Restituisce il numero pronunciato, oppure null se non è chiaro (o sono più numeri). */
export function parseAnswer(text) {
  const tokens = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/).filter(t => t && !FILLERS.has(t));
  if (tokens.length === 1 && /^\d+$/.test(tokens[0])) return Number(tokens[0]);
  return WORDS.get(tokens.join('')) ?? null;
}
