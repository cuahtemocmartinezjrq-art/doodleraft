/* Natural-sounding Web Speech voice selector + gentle Web Audio tactile SFX.
 * Picks the warmest available English/Spanish voice on iPad, Mac, Windows, and Chrome
 * instead of falling back to robotic default voices. */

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

function tone(freq: number, duration = 0.16, delay = 0, gainPeak = 0.08, type: OscillatorType = 'sine') {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playChime(kind: 'tap' | 'pop' | 'success' | 'tryAgain' | 'celebrate' | 'coin', enabled: boolean) {
  if (!enabled) return;
  if (kind === 'tap') {
    tone(587.33, 0.07, 0, 0.05, 'triangle');
  } else if (kind === 'pop') {
    tone(440, 0.06, 0, 0.06, 'sine');
    tone(660, 0.08, 0.04, 0.05, 'sine');
  } else if (kind === 'coin') {
    tone(987.77, 0.09, 0, 0.07, 'triangle');
    tone(1318.51, 0.18, 0.07, 0.07, 'triangle');
  } else if (kind === 'success') {
    tone(523.25, 0.12, 0, 0.08, 'triangle');
    tone(659.25, 0.14, 0.08, 0.08, 'triangle');
    tone(783.99, 0.2, 0.16, 0.08, 'triangle');
  } else if (kind === 'tryAgain') {
    tone(329.63, 0.14, 0, 0.05, 'sine');
  } else if (kind === 'celebrate') {
    tone(523.25, 0.14, 0, 0.08, 'triangle');
    tone(659.25, 0.14, 0.09, 0.08, 'triangle');
    tone(783.99, 0.16, 0.18, 0.09, 'triangle');
    tone(1046.5, 0.34, 0.27, 0.1, 'triangle');
  }
}

const PREFERRED_VOICES_EN = [
  'Samantha',
  'Ava',
  'Allison',
  'Nicky',
  'Karen',
  'Google US English',
  'Microsoft Aria',
  'Microsoft Jenny',
  'Natural',
];

const PREFERRED_VOICES_ES = [
  'Paulina',
  'Monica',
  'Luciana',
  'Google español',
  'Microsoft Sabina',
  'Microsoft Dalia',
];

function pickFriendlyVoice(lang: 'en' | 'es'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const prefix = lang === 'es' ? 'es' : 'en';
  const prefs = lang === 'es' ? PREFERRED_VOICES_ES : PREFERRED_VOICES_EN;

  for (const name of prefs) {
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix) && v.name.includes(name));
    if (match) return match;
  }

  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix) && !v.name.toLowerCase().includes('compact')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
    null
  );
}

export function speakPrompt(text: string, lang: 'en' | 'es', enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'es' ? 'es-MX' : 'en-US';
    const voice = pickFriendlyVoice(lang);
    if (voice) u.voice = voice;
    u.rate = 0.94;
    u.pitch = 1.1;
    u.volume = 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore speech errors in headless environments */
  }
}

export function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

