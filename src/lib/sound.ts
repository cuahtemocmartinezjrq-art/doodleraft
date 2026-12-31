/* Gentle, optional Web Audio feedback chimes & Web Speech read-aloud.
 * Zero external audio files required; respects therapist sound toggle. */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq: number, duration = 0.16, delay = 0, gainPeak = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playChime(kind: 'tap' | 'success' | 'tryAgain' | 'celebrate', enabled: boolean) {
  if (!enabled) return;
  if (kind === 'tap') {
    tone(523.25, 0.08, 0, 0.05);
  } else if (kind === 'success') {
    tone(523.25, 0.14, 0, 0.08);
    tone(659.25, 0.2, 0.09, 0.08);
  } else if (kind === 'tryAgain') {
    // Gentle low marimba nudge — never a harsh buzzer!
    tone(329.63, 0.16, 0, 0.05);
  } else if (kind === 'celebrate') {
    tone(523.25, 0.16, 0, 0.08);
    tone(659.25, 0.16, 0.1, 0.08);
    tone(783.99, 0.18, 0.2, 0.09);
    tone(1046.5, 0.34, 0.31, 0.09);
  }
}

export function speakPrompt(text: string, lang: 'en' | 'es', enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'es' ? 'es-US' : 'en-US';
    u.rate = 0.92;
    u.pitch = 1.05;
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore speech errors in headless browsers */
  }
}
