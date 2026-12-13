let ctx;
export function beep(freq, seconds = 0.2) {
  try {
    ctx ??= new AudioContext(); ctx.resume();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + seconds);
  } catch { /* l'audio non deve mai bloccare il gioco */ }
}
