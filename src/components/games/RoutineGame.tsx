/* Reusable BabyBus-inspired Routine & Interactive Action Engine
 * Powers: Morning Routine Adventure, DoodleRaft Kitchen, and Laundry Lagoon.
 * Includes both sequencing AND a tactile BabyBus mini-action (e.g., tap to brush bubbles)! */

import { useRef, useState } from 'react';
import { Check, ArrowUp, ArrowDown, Sparkles } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

interface RoutineStep {
  id: string;
  label: string;
  labelEs: string;
  artId: string;
}

const ROUTINE_SETS: Record<string, {
  title: string;
  titleEs: string;
  mascot: 'toby' | 'willow';
  actionTitle: string;
  actionTitleEs: string;
  actionArtId: string;
  steps: RoutineStep[];
}> = {
  morning: {
    title: 'Morning Routine Adventure',
    titleEs: 'Aventura de la Mañana',
    mascot: 'toby',
    actionTitle: 'Tap 5 times to brush Toby’s sparkling smile!',
    actionTitleEs: '¡Toca 5 veces para cepillar la sonrisa de Toby!',
    actionArtId: 'toothbrush',
    steps: [
      { id: 'wake', label: 'Wake up & stretch', labelEs: 'Despertar y estirarse', artId: 'sunrise' },
      { id: 'brush', label: 'Brush teeth', labelEs: 'Cepillarse los dientes', artId: 'toothbrush' },
      { id: 'wash', label: 'Wash hands & face', labelEs: 'Lavarse manos y cara', artId: 'soap' },
      { id: 'dress', label: 'Put on clothes', labelEs: 'Ponerse la ropa', artId: 'tshirt' },
      { id: 'pack', label: 'Pack backpack', labelEs: 'Preparar mochila', artId: 'backpack' },
    ],
  },
  kitchen: {
    title: 'DoodleRaft Kitchen',
    titleEs: 'Cocina DoodleRaft',
    mascot: 'willow',
    actionTitle: 'Tap 5 times to stir the berry snack bowl!',
    actionTitleEs: '¡Toca 5 veces para mezclar el tazón de fresas!',
    actionArtId: 'berries',
    steps: [
      { id: 'hands', label: 'Wash hands first', labelEs: 'Lavar manos primero', artId: 'soap' },
      { id: 'gather', label: 'Gather fruit & bowl', labelEs: 'Reunir fruta y tazón', artId: 'bowl' },
      { id: 'rinse', label: 'Rinse berries', labelEs: 'Enjuagar fresas', artId: 'berries' },
      { id: 'mix', label: 'Stir snack together', labelEs: 'Mezclar el bocadillo', artId: 'apple' },
    ],
  },
  laundry: {
    title: 'Laundry Lagoon',
    titleEs: 'Laguna de Lavandería',
    mascot: 'toby',
    actionTitle: 'Tap 5 times to fold the cozy socks!',
    actionTitleEs: '¡Toca 5 veces para doblar los calcetines!',
    actionArtId: 'sock',
    steps: [
      { id: 'sort', label: 'Sort lights & darks', labelEs: 'Separar colores', artId: 'tshirt' },
      { id: 'wash', label: 'Wash in machine', labelEs: 'Lavar en lavadora', artId: 'soap' },
      { id: 'dry', label: 'Dry clothes', labelEs: 'Secar la ropa', artId: 'sunrise' },
      { id: 'fold', label: 'Match socks & fold', labelEs: 'Emparejar y doblar', artId: 'sock' },
    ],
  },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RoutineGame({ config, variant = 'morning', onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const def = ROUTINE_SETS[variant] ?? ROUTINE_SETS.morning;
  const maxSteps = config.difficulty === 'easy' ? 3 : def.steps.length;
  const target = def.steps.slice(0, maxSteps);
  const [order, setOrder] = useState<RoutineStep[]>(() => shuffle(target));
  const [phase, setPhase] = useState<'order' | 'action'>('order');
  const [taps, setTaps] = useState(0);
  const [burst, setBurst] = useState(false);
  const [speech, setSpeech] = useState(
    es ? 'Ordena los pasos del primero al último.' : 'Help me put the routine steps in order!'
  );
  const startRef = useRef(Date.now());

  const move = (idx: number, dir: -1 | 1) => {
    const to = idx + dir;
    if (to < 0 || to >= order.length) return;
    playChime('tap', config.soundEnabled);
    const next = [...order];
    [next[idx], next[to]] = [next[to], next[idx]];
    setOrder(next);
  };

  const checkOrder = () => {
    const exact = order.every((step, i) => step.id === target[i].id);
    if (exact) {
      playChime('success', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current, 'Correct sequence');
      const nextMsg = es ? def.actionTitleEs : def.actionTitle;
      setSpeech(nextMsg);
      speakPrompt(nextMsg, config.language, config.soundEnabled);
      setPhase('action');
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - startRef.current);
      const firstWrong = order.findIndex((s, i) => s.id !== target[i].id);
      setSpeech(
        es
          ? `¡Casi! Revisa el paso #${firstWrong + 1}.`
          : `So close! Check step #${firstWrong + 1} — what happens first?`
      );
    }
    startRef.current = Date.now();
  };

  const tapAction = () => {
    playChime('pop', config.soundEnabled);
    const next = taps + 1;
    setTaps(next);
    if (next >= 5) {
      setBurst(true);
      playChime('celebrate', config.soundEnabled);
      onTrial('independent', undefined, 'Interactive routine action');
      setTimeout(() => {
        setBurst(false);
        onComplete(`${def.title}: sequenced ${target.length} steps & completed interactive play`);
      }, config.reduceMotion ? 150 : 600);
    }
  };

  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-mint-50 via-cream-50 to-honey-50 p-5 sm:p-8 border-4 border-white shadow-float">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <AnimatedCharacter
          id={def.mascot}
          size="lg"
          mood={taps >= 5 || phase === 'action' ? 'cheering' : 'happy'}
          reduceMotion={config.reduceMotion}
          onTap={() => speakPrompt(speech, config.language, config.soundEnabled)}
        />
        <SpeechBubble speaker={def.mascot === 'toby' ? 'Toby' : 'Willow'} text={speech} />
      </div>

      {phase === 'order' ? (
        <div className="space-y-3 max-w-xl mx-auto">
          {order.map((step, i) => {
            const isCorrectSpot = config.showHints && step.id === target[i].id;
            return (
              <div
                key={step.id}
                className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-3xl border-2 transition ${
                  isCorrectSpot ? 'bg-mint-100 border-mint-400' : 'bg-white border-cream-300 shadow-soft'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-forest-700 text-cream-50 font-display font-extrabold text-sm grid place-items-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="w-11 h-11 rounded-2xl bg-cream-100 border border-cream-200 grid place-items-center shrink-0">
                    <GameArt id={step.artId} size={32} />
                  </div>
                  <span className="font-bold text-forest-800 text-sm sm:text-base">{es ? step.labelEs : step.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="p-2.5 rounded-2xl bg-cream-100 hover:bg-mint-200 disabled:opacity-30 transition">
                    <ArrowUp className="w-4 h-4 text-forest-700" />
                  </button>
                  <button onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label="Move down" className="p-2.5 rounded-2xl bg-cream-100 hover:bg-mint-200 disabled:opacity-30 transition">
                    <ArrowDown className="w-4 h-4 text-forest-700" />
                  </button>
                </div>
              </div>
            );
          })}

          <button onClick={checkOrder} className="btn-primary w-full py-3.5 text-base mt-2">
            <Check className="w-5 h-5" /> {es ? 'Revisar orden' : 'Check My Order'}
          </button>
        </div>
      ) : (
        <div className="max-w-md mx-auto bg-white rounded-[2rem] p-8 border-2 border-honey-300 text-center space-y-5 shadow-card animate-dr-pop">
          <Sparkles className="w-8 h-8 text-honey-500 mx-auto" />
          <h4 className="font-display font-extrabold text-xl text-forest-800">
            {es ? def.actionTitleEs : def.actionTitle}
          </h4>
          <button
            onClick={tapAction}
            className="w-36 h-36 rounded-full bg-gradient-to-br from-mint-200 to-honey-200 border-4 border-white shadow-float mx-auto grid place-items-center transition active:scale-90 hover:scale-105"
          >
            <GameArt id={def.actionArtId} size={74} />
          </button>
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n} className={`w-4 h-4 rounded-full transition ${n < taps ? 'bg-mint-400 scale-110' : 'bg-cream-200'}`} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
