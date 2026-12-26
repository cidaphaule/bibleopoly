// Gentle Web Audio API sound effects (no external audio assets required)
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration = 0.12,
  type: OscillatorType = 'sine',
  gainValue = 0.06,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context restriction errors
  }
}

export function playDiceSound() {
  for (let i = 0; i < 4; i++) {
    playTone(190 + Math.random() * 140, 0.045, 'triangle', 0.05, i * 0.065);
  }
  playTone(340, 0.11, 'sine', 0.06, 0.28);
}

export function playCardFlipSound() {
  playTone(420, 0.07, 'sine', 0.045, 0);
  playTone(580, 0.09, 'sine', 0.035, 0.04);
}

export function playClaimSound() {
  playTone(523.25, 0.14, 'sine', 0.055, 0);
  playTone(659.25, 0.16, 'sine', 0.055, 0.08);
  playTone(783.99, 0.24, 'sine', 0.06, 0.16);
}

export function playVictorySound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.34, 'triangle', 0.06, idx * 0.11);
  });
}

export function playClickSound() {
  playTone(480, 0.04, 'sine', 0.03, 0);
}
