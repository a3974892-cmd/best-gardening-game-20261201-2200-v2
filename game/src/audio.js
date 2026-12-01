// Sunnybrook Garden — tiny WebAudio sounds, no audio files.
// A soft blip for planting, a splash for watering, a little arpeggio for
// harvest. The M key (or the mute button) silences them all.

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, delay, length, type, gainValue) {
  const ac = ctx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ac.currentTime + delay;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainValue, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export const sfx = {
  plant() {
    tone(520, 0, 0.12, 'sine', 0.12);
    tone(660, 0.07, 0.12, 'sine', 0.1);
  },
  water() {
    tone(900, 0, 0.18, 'triangle', 0.07);
    tone(620, 0.06, 0.2, 'triangle', 0.06);
    tone(420, 0.12, 0.22, 'triangle', 0.05);
  },
  harvest() {
    tone(523, 0, 0.12, 'sine', 0.12);
    tone(659, 0.08, 0.12, 'sine', 0.12);
    tone(784, 0.16, 0.2, 'sine', 0.12);
  },
  coin() {
    tone(988, 0, 0.1, 'sine', 0.1);
    tone(1319, 0.06, 0.18, 'sine', 0.1);
  },
  day() {
    tone(392, 0, 0.15, 'sine', 0.09);
    tone(523, 0.12, 0.25, 'sine', 0.09);
  },
  error() {
    tone(180, 0, 0.15, 'square', 0.05);
  },
  wither() {
    tone(330, 0, 0.2, 'sawtooth', 0.04);
    tone(220, 0.15, 0.3, 'sawtooth', 0.04);
  },
};
