// Tiny WebAudio blips, generated locally. No files, no network.
let ctx = null;
let muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

export function beep(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const notes = { play: [523, 0.07], hit: [196, 0.1], block: [330, 0.08],
      hurt: [131, 0.16], coin: [988, 0.09], win: [659, 0.22], click: [440, 0.05] };
    const [freq, dur] = notes[kind] || notes.click;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'hit' || kind === 'hurt' ? 'sawtooth' : 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game for it */ }
}
