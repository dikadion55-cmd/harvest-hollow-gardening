// Harvest Hollow — sound: tiny synthesized blips from WebAudio, no audio
// files. Everything is guarded so a browser without audio still plays.

let ctx = null;

function audioCtx() {
  if (ctx !== null) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

/** One short tone: frequency in Hz, length in seconds, 'sine' or 'triangle'. */
function blip(freq, dur, type = 'sine', when = 0) {
  const ac = audioCtx();
  if (ac === null) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}

export const sfx = {
  plant() { blip(320, 0.12, 'triangle'); blip(420, 0.1, 'triangle', 0.07); },
  water() { blip(520, 0.09, 'sine'); blip(460, 0.09, 'sine', 0.06); blip(600, 0.12, 'sine', 0.12); },
  harvest() { blip(660, 0.1, 'triangle'); blip(880, 0.16, 'triangle', 0.08); },
  coin() { blip(990, 0.08, 'sine'); blip(1320, 0.14, 'sine', 0.07); },
  error() { blip(160, 0.15, 'sine'); },
  day() { blip(392, 0.12, 'triangle'); blip(523, 0.12, 'triangle', 0.1); blip(659, 0.2, 'triangle', 0.2); },
};
