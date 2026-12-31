/* Reusable Sequencing & Daily Routine Engine
 * Powers: Morning Routine Adventure, DoodleRaft Kitchen, and Laundry Lagoon. */

import { useRef, useState } from 'react';
import { Check, ArrowUp, ArrowDown, Sparkles } from 'lucide-react';
import { TobyTurtle, WillowDuck } from '@/components/Mascots';
import { playChime } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

interface RoutineStep {
  id: string;
  label: string;
  labelEs: string;
  emoji: string;
}

const ROUTINE_SETS: Record<string, { title: string; titleEs: string; mascot: 'toby' | 'willow'; steps: RoutineStep[]; safetyQ?: { prompt: string; promptEs: string; choices: { label: string; labelEs: string; safe: boolean; emoji: string }[] } }> = {
  morning: {
    title: 'Morning Routine Adventure',
    titleEs: 'Aventura de la Mañana',
    mascot: 'toby',
    steps: [
      { id: 'wake', label: 'Wake up & stretch', labelEs: 'Despertar y estirarse', emoji: '🌅' },
      { id: 'brush', label: 'Brush teeth', labelEs: 'Cepillarse los dientes', emoji: '🪥' },
      { id: 'wash', label: 'Wash hands & face', labelEs: 'Lavarse manos y cara', emoji: '🧼' },
      { id: 'dress', label: 'Put on clothes', labelEs: 'Ponerse la ropa', emoji: '👕' },
      { id: 'pack', label: 'Pack backpack', labelEs: 'Preparar mochila', emoji: '🎒' },
    ],
  },
  kitchen: {
    title: 'DoodleRaft Kitchen',
    titleEs: 'Cocina DoodleRaft',
    mascot: 'willow',
    steps: [
      { id: 'hands', label: 'Wash hands first', labelEs: 'Lavar manos primero', emoji: '🧼' },
      { id: 'gather', label: 'Gather fruit & bowl', labelEs: 'Reunir fruta y tazón', emoji: '🥣' },
      { id: 'rinse', label: 'Rinse berries', labelEs: 'Enjuagar fresas', emoji: '🍓' },
      { id: 'mix', label: 'Stir snack together', labelEs: 'Mezclar el bocadillo', emoji: '🥄' },
    ],
    safetyQ: {
      prompt: 'The stove looks hot! What is the safest choice?',
      promptEs: '¡La estufa se ve caliente! ¿Qué es lo más seguro?',
      choices: [
        { label: 'Ask a grown-up for help', labelEs: 'Pedir ayuda a un adulto', safe: true, emoji: '🙋' },
        { label: 'Touch it to check', labelEs: 'Tocarla para revisar', safe: false, emoji: '🔥' },
      ],
    },
  },
  laundry: {
    title: 'Laundry Lagoon',
    titleEs: 'Laguna de Lavandería',
    mascot: 'toby',
    steps: [
      { id: 'sort', label: 'Sort lights & darks', labelEs: 'Separar colores', emoji: '🧺' },
      { id: 'wash', label: 'Wash in machine', labelEs: 'Lavar en lavadora', emoji: '🫧' },
      { id: 'dry', label: 'Dry clothes', labelEs: 'Secar la ropa', emoji: '💨' },
      { id: 'fold', label: 'Match socks & fold', labelEs: 'Emparejar y doblar', emoji: '🧦' },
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
  const [phase, setPhase] = useState<'order' | 'safety'>('order');
  const [feedback, setFeedback] = useState<string | null>(null);
  const startRef = useRef(Date.now());

  const move = (idx: number, dir: -1 | 1) => {
    const to = idx + dir;
    if (to < 0 || to >= order.length) return;
    playChime('tap', config.soundEnabled);
    const next = [...order];
    [next[idx], next[to]] = [next[to], next[idx]];
    setOrder(next);
    setFeedback(null);
  };

  const checkOrder = () => {
    const exact = order.every((step, i) => step.id === target[i].id);
    if (exact) {
      playChime('success', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current, 'Correct sequence');
      if (def.safetyQ) {
        setPhase('safety');
        setFeedback(null);
      } else {
        onComplete(`${def.title}: sequenced ${target.length} steps accurately`);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - startRef.current);
      const firstWrong = order.findIndex((s, i) => s.id !== target[i].id);
      setFeedback(
        es
          ? `¡Casi! Revisa el paso ${firstWrong + 1}.`
          : `So close! Check step #${firstWrong + 1} — what should happen first?`
      );
    }
    startRef.current = Date.now();
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-mint-50 via-cream-50 to-honey-50 p-5 sm:p-8 border-2 border-mint-200 shadow-card">
      <div className="flex items-center gap-4 mb-5">
        {def.mascot === 'toby' ? <TobyTurtle size={68} /> : <WillowDuck size={68} />}
        <div>
          <h3 className="font-display font-extrabold text-xl text-forest-800">{es ? def.titleEs : def.title}</h3>
          <p className="text-sm text-forest-500">
            {phase === 'order'
              ? (es ? 'Ordena los pasos del primero al último.' : 'Put the routine steps in order from first to last.')
              : (es ? '¡Pregunta rápida de seguridad!' : 'Quick safety check!')}
          </p>
        </div>
      </div>

      {phase === 'order' ? (
        <div className="space-y-3 max-w-xl mx-auto">
          {order.map((step, i) => {
            const isCorrectSpot = config.showHints && step.id === target[i].id;
            return (
              <div
                key={step.id}
                className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border-2 transition ${
                  isCorrectSpot ? 'bg-mint-100 border-mint-400' : 'bg-white border-cream-300 shadow-soft'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-forest-700 text-cream-50 font-display font-extrabold text-sm grid place-items-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-2xl">{step.emoji}</span>
                  <span className="font-bold text-forest-800 text-sm sm:text-base">
                    {es ? step.labelEs : step.label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="Move up"
                    className="p-2 rounded-xl bg-cream-100 hover:bg-mint-200 disabled:opacity-30 transition"
                  >
                    <ArrowUp className="w-4 h-4 text-forest-700" />
                  </button>
                  <button
                    onClick={() => move(i, 1)}
                    disabled={i === order.length - 1}
                    aria-label="Move down"
                    className="p-2 rounded-xl bg-cream-100 hover:bg-mint-200 disabled:opacity-30 transition"
                  >
                    <ArrowDown className="w-4 h-4 text-forest-700" />
                  </button>
                </div>
              </div>
            );
          })}

          {feedback && (
            <div className="rounded-xl bg-honey-100 px-4 py-2.5 text-sm font-bold text-forest-800 text-center">
              {feedback}
            </div>
          )}

          <button onClick={checkOrder} className="btn-primary w-full py-3 text-base mt-2">
            <Check className="w-5 h-5" /> {es ? 'Revisar orden' : 'Check My Order'}
          </button>
        </div>
      ) : (
        <div className="max-w-lg mx-auto bg-white rounded-3xl p-6 border-2 border-honey-300 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-honey-500 mx-auto" />
          <h4 className="font-display font-extrabold text-lg text-forest-800">
            {es ? def.safetyQ!.promptEs : def.safetyQ!.prompt}
          </h4>
          <div className="grid sm:grid-cols-2 gap-3">
            {def.safetyQ!.choices.map((c) => (
              <button
                key={c.label}
                onClick={() => {
                  if (c.safe) {
                    playChime('celebrate', config.soundEnabled);
                    onTrial('independent', Date.now() - startRef.current, 'Safe kitchen choice');
                    onComplete(`${def.title}: sequenced routine & selected safe kitchen response`);
                  } else {
                    playChime('tryAgain', config.soundEnabled);
                    onTrial('incorrect', Date.now() - startRef.current);
                    setFeedback(es ? 'Hot! ¡Mejor pedir ayuda!' : 'Hot! Asking a grown-up keeps us safe.');
                  }
                }}
                className="rounded-2xl p-5 border-2 border-cream-300 bg-cream-50 hover:border-forest-600 transition flex flex-col items-center gap-2 font-bold text-forest-800"
              >
                <span className="text-4xl">{c.emoji}</span>
                <span>{es ? c.labelEs : c.label}</span>
              </button>
            ))}
          </div>
          {feedback && <p className="text-sm font-bold text-coral-700">{feedback}</p>}
        </div>
      )}
    </div>
  );
}
