/* Dedicated Scene Games:
 * 1. SafetyTownGame (safety-town): Interactive crosswalk, street signs & home/community safety choices.
 * 2. TreasureSortGame (treasure-sort): Objects travel on a river raft to sort into illustrated bins. */

import { useState } from 'react';
import { ShieldCheck, Check, Volume2 } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

/* ==================== 1. SAFETY TOWN ==================== */
interface SafetyScenario {
  sceneTitle: string;
  sceneTitleEs: string;
  signLabel: string;
  prompt: string;
  promptEs: string;
  choices: { label: string; labelEs: string; safe: boolean }[];
}

const SAFETY_SCENES: SafetyScenario[] = [
  {
    sceneTitle: 'River Crosswalk',
    sceneTitleEs: 'Cruce Peatonal',
    signLabel: 'CROSSWALK',
    prompt: 'You want to cross the street at the crosswalk. What is the safe step?',
    promptEs: 'Quieres cruzar la calle. ¿Cuál es el paso seguro?',
    choices: [
      { label: 'Stop, look both ways, and hold an adult’s hand', labelEs: 'Detenerse, mirar a ambos lados y tomar la mano de un adulto', safe: true },
      { label: 'Run across quickly without looking', labelEs: 'Correr rápido sin mirar', safe: false },
    ],
  },
  {
    sceneTitle: 'Warm Kitchen',
    sceneTitleEs: 'Cocina Segura',
    signLabel: 'CAUTION HOT',
    prompt: 'A pot on the stove has steam coming out. What should you do?',
    promptEs: 'Sale vapor de una olla caliente. ¿Qué debes hacer?',
    choices: [
      { label: 'Stay back and ask an adult for help', labelEs: 'Mantener distancia y pedir ayuda a un adulto', safe: true },
      { label: 'Touch the pot handle to check', labelEs: 'Tocar la olla para revisar', safe: false },
    ],
  },
  {
    sceneTitle: 'Red Stop Sign',
    sceneTitleEs: 'Señal de Alto',
    signLabel: 'STOP',
    prompt: 'You see a red octagon STOP sign at the corner.',
    promptEs: 'Ves una señal roja que dice STOP / ALTO.',
    choices: [
      { label: 'Stop and wait before moving forward', labelEs: 'Detenerse y esperar antes de avanzar', safe: true },
      { label: 'Keep riding without slowing down', labelEs: 'Seguir sin detenerse', safe: false },
    ],
  },
];

export function SafetyTownGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const count = config.difficulty === 'easy' ? 1 : config.difficulty === 'challenge' ? 3 : 2;
  const rounds = SAFETY_SCENES.slice(0, count);
  const [idx, setIdx] = useState(0);
  const [burst, setBurst] = useState(false);
  const [feedback, setFeedback] = useState('');
  const scene = rounds[idx % rounds.length];

  const choose = (c: { label: string; labelEs: string; safe: boolean }) => {
    if (c.safe) {
      playChime('success', config.soundEnabled);
      onTrial(config.showHints ? 'prompted' : 'independent');
      setBurst(true);
      setFeedback(es ? '¡Elección segura!' : 'Safe choice!');
      window.setTimeout(() => {
        setBurst(false);
        setFeedback('');
        if (idx + 1 >= rounds.length) {
          onComplete(`Safety Town (${config.difficulty}): practiced ${rounds.length} safety scenarios (clinician-guided; does not certify real-world safety)`);
        } else {
          setIdx(idx + 1);
        }
      }, 550);
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setFeedback(es ? 'Pensemos juntos en la opción más segura.' : 'Let’s pause and pick the safer choice together.');
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <AnimatedCharacter id="toby" size="md" mood={burst ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
          <SpeechBubble speaker="Toby" text={es ? scene.promptEs : scene.prompt} />
        </div>
        <button onClick={() => speakPrompt(es ? scene.promptEs : scene.prompt, config.language, true)} className="btn-secondary !py-2 !px-3 min-h-[44px] text-xs">
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* Illustrated Street Sign & Scene Strip */}
      <div className="rounded-2xl bg-cream-50 border border-cream-300 p-5 flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-forest-400 uppercase">{es ? scene.sceneTitleEs : scene.sceneTitle}</div>
          <div className="font-display font-bold text-lg text-forest-700 mt-0.5">{scene.signLabel}</div>
        </div>
        <div className="w-16 h-16 rounded-2xl bg-terracotta/15 border-2 border-terracotta text-forest-700 grid place-items-center font-extrabold text-xs text-center px-1">
          <ShieldCheck className="w-6 h-6 text-terracotta" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {scene.choices.map((c, i) => (
          <button
            key={i}
            onClick={() => choose(c)}
            className={`p-4 rounded-2xl border-2 text-left font-bold text-sm text-forest-700 min-h-[68px] transition ${
              config.showHints && c.safe ? 'bg-honey-100 border-honey-300' : 'bg-cream-50 border-cream-300 hover:border-teal-500'
            }`}
          >
            {es ? c.labelEs : c.label}
          </button>
        ))}
      </div>
      {feedback && <p className="text-xs font-bold text-teal-500 text-center">{feedback}</p>}
      <p className="text-[11px] font-semibold text-forest-500 text-center">
        {es
          ? 'Escenario simulado: revisar con el profesional tratante antes de generalizar a la comunidad.'
          : 'Simulated safety scenario: review with the treating clinician; game completion does not certify real-world safety.'}
      </p>
    </div>
  );
}

/* ==================== 2. TREASURE SORT (RAFT CONVEYOR) ==================== */
interface SortCargo {
  id: string;
  artId: string;
  label: string;
  bin: 'eat' | 'wear';
}

const CARGO: SortCargo[] = [
  { id: 'c1', artId: 'apple', label: 'Apple', bin: 'eat' },
  { id: 'c2', artId: 'raincoat', label: 'Raincoat', bin: 'wear' },
  { id: 'c3', artId: 'banana', label: 'Banana', bin: 'eat' },
  { id: 'c4', artId: 'boots', label: 'Rain Boots', bin: 'wear' },
  { id: 'c5', artId: 'cheese', label: 'Cheese', bin: 'eat' },
  { id: 'c6', artId: 'sunhat', label: 'Sun Hat', bin: 'wear' },
];

export function TreasureSortGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const count = config.difficulty === 'easy' ? 3 : config.difficulty === 'challenge' ? 6 : 4;
  const items = CARGO.slice(0, count);
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState('');
  const current = items[idx];

  const dropInBin = (bin: 'eat' | 'wear') => {
    if (!current) return;
    if (current.bin === bin) {
      playChime('pop', config.soundEnabled);
      onTrial(config.showHints ? 'prompted' : 'independent');
      setFeedback('');
      if (idx + 1 >= items.length) {
        onComplete(`Treasure Sort (${config.difficulty}): sorted ${items.length} raft items by function`);
      } else {
        setIdx(idx + 1);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setFeedback(es ? '¿Esto se come o se usa para vestir?' : 'Hmm, do we eat this or wear it?');
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5 text-center">
      <div className="flex items-center justify-center gap-3">
        <AnimatedCharacter id="willow" size="md" mood="happy" reduceMotion={config.reduceMotion} />
        <SpeechBubble speaker="Willow" text={es ? 'Mueve cada objeto de la balsa a su caja.' : 'Sort each item from the river raft into the right bin!'} />
      </div>

      {/* Little River Raft Stage */}
      {current && (
        <div className="rounded-2xl bg-sky-100/50 border border-sky-200 p-6 flex flex-col items-center gap-2">
          <div className="px-6 py-4 rounded-2xl bg-honey-100 border-2 border-forest-700 shadow-card inline-flex flex-col items-center gap-2">
            <GameArt id={current.artId} size={60} />
            <span className="text-xs font-extrabold text-forest-700">{current.label} ({idx + 1}/{items.length})</span>
          </div>
          <span className="text-[11px] font-bold text-forest-400">Floating on the river raft</span>
        </div>
      )}

      {/* Illustrated Bins */}
      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
        <button
          onClick={() => dropInBin('eat')}
          className={`p-5 rounded-2xl border-2 font-bold text-forest-700 min-h-[84px] flex items-center justify-center gap-2 ${
            config.showHints && current?.bin === 'eat' ? 'bg-honey-100 border-honey-300' : 'bg-sage/60 border-forest-300 hover:border-teal-500'
          }`}
        >
          <Check className="w-4 h-4 text-teal-500" /> {es ? 'Comida' : 'Things We Eat'}
        </button>
        <button
          onClick={() => dropInBin('wear')}
          className={`p-5 rounded-2xl border-2 font-bold text-forest-700 min-h-[84px] flex items-center justify-center gap-2 ${
            config.showHints && current?.bin === 'wear' ? 'bg-honey-100 border-honey-300' : 'bg-cream-50 border-cream-300 hover:border-teal-500'
          }`}
        >
          <Check className="w-4 h-4 text-teal-500" /> {es ? 'Ropa' : 'Things We Wear'}
        </button>
      </div>
      {feedback && <p className="text-xs font-bold text-terracotta">{feedback}</p>}
    </div>
  );
}
