/* Dedicated Scene Games:
 * 1. DoodleRaft Kitchen: Interactive countertop & sink scene (select ingredients, rinse at faucet, add to bowl, mix, serve).
 * 2. Laundry Lagoon: Interactive laundry room (sort lights/darks into baskets, pair matching socks, run washer, fold). */

import { useState } from 'react';
import { Check, Droplets, RotateCw, Sparkles, Utensils } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

/* ==================== 1. DOODLERAFT KITCHEN ==================== */
const RECIPES = {
  easy: { name: 'Berry Bowl', nameEs: 'Tazón de Fresas', items: ['berries', 'apple'] },
  standard: { name: 'Fruit & Yogurt Snack', nameEs: 'Merienda de Fruta y Yogur', items: ['yogurt', 'berries', 'banana', 'apple'] },
  challenge: { name: 'River Picnic Salad', nameEs: 'Ensalada del Río', items: ['berries', 'banana', 'apple', 'carrot'] },
};

export function KitchenGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const recipe = RECIPES[config.difficulty] ?? RECIPES.standard;
  const [step, setStep] = useState<'gather' | 'rinse' | 'mix' | 'serve'>('gather');
  const [gathered, setGathered] = useState<string[]>([]);
  const [rinsed, setRinsed] = useState(false);
  const [stirs, setStirs] = useState(0);
  const [burst, setBurst] = useState(false);
  const [speech, setSpeech] = useState(
    es ? `¡Preparamos ${recipe.nameEs}! Elige los ingredientes.` : `Let’s make a ${recipe.name}! Pick the ingredients from the shelf.`
  );

  const pantry = ['yogurt', 'berries', 'banana', 'apple', 'carrot', 'cheese', 'bread'];

  const pickIngredient = (id: string) => {
    if (gathered.includes(id)) return;
    if (recipe.items.includes(id)) {
      playChime('pop', config.soundEnabled);
      onTrial(config.showHints ? 'prompted' : 'independent', undefined, config.showHints ? 'Visual hint' : undefined);
      const next = [...gathered, id];
      setGathered(next);
      if (next.length >= recipe.items.length) {
        setStep('rinse');
        const msg = es ? '¡Bien! Ahora enjuaga la fruta en el fregadero.' : 'Great! Now tap the faucet to rinse the fruit!';
        setSpeech(msg);
        speakPrompt(msg, config.language, config.soundEnabled);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setSpeech(es ? 'Ese no está en la receta de hoy.' : 'That item is not in today’s picture recipe!');
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <AnimatedCharacter id="willow" size="md" mood={step === 'serve' ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
          <SpeechBubble speaker="Willow" text={speech} />
        </div>
        <span className="badge bg-sage text-forest-700">
          <Utensils className="w-3.5 h-3.5" /> {es ? recipe.nameEs : recipe.name}
        </span>
      </div>

      {/* Visual Recipe Card */}
      <div className="rounded-2xl bg-cream-50 border border-cream-300 p-3 flex items-center gap-3 flex-wrap">
        <span className="text-xs font-bold text-forest-700 uppercase tracking-wide">{es ? 'Receta:' : 'Recipe:'}</span>
        {recipe.items.map((id) => (
          <span key={id} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold ${gathered.includes(id) ? 'bg-sage border-teal-500 text-forest-700' : 'bg-white border-cream-300 text-forest-700'}`}>
            <GameArt id={id} size={22} /> {gathered.includes(id) && <Check className="w-3.5 h-3.5 text-teal-500" />}
          </span>
        ))}
      </div>

      {step === 'gather' && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {pantry.map((id) => {
            const picked = gathered.includes(id);
            const hint = config.showHints && recipe.items.includes(id) && !picked;
            return (
              <button
                key={id}
                onClick={() => pickIngredient(id)}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 min-h-[100px] transition ${
                  picked ? 'bg-sage border-teal-500 opacity-60' : hint ? 'bg-honey-50 border-honey-300' : 'bg-cream-50 border-cream-300 hover:border-teal-500'
                }`}
              >
                <GameArt id={id} size={46} />
                <span className="text-xs font-bold capitalize text-forest-700">{id}</span>
              </button>
            );
          })}
        </div>
      )}

      {step === 'rinse' && (
        <div className="rounded-2xl bg-sky-100/60 border border-sky-200 p-6 text-center space-y-4">
          <div className="flex justify-center gap-3">
            {gathered.map((id) => <GameArt key={id} id={id} size={48} />)}
          </div>
          <button
            onClick={() => {
              setRinsed(true);
              playChime('pop', config.soundEnabled);
              onTrial('independent');
              setTimeout(() => {
                setStep('mix');
                setSpeech(es ? '¡Limpio! Toca el tazón 4 veces para mezclar.' : 'Clean! Tap the bowl 4 times to mix everything together!');
              }, 350);
            }}
            className="btn-primary px-6 py-3 min-h-[48px]"
          >
            <Droplets className="w-4 h-4" /> {rinsed ? 'Rinsed!' : (es ? 'Enjuagar fruta' : 'Rinse at Faucet')}
          </button>
        </div>
      )}

      {step === 'mix' && (
        <div className="rounded-2xl bg-honey-50 border border-honey-200 p-6 text-center space-y-4">
          <button
            onClick={() => {
              playChime('pop', config.soundEnabled);
              const next = stirs + 1;
              setStirs(next);
              if (next >= 4) {
                setBurst(true);
                playChime('celebrate', config.soundEnabled);
                onTrial('independent');
                setStep('serve');
                setSpeech(es ? '¡Listo para servir!' : 'Yum! Ready to serve!');
              }
            }}
            className="w-32 h-32 rounded-full bg-white border-4 border-honey-300 shadow-card mx-auto grid place-items-center hover:scale-105 active:scale-95 transition"
          >
            <GameArt id="bowl" size={68} />
          </button>
          <p className="text-sm font-bold text-forest-700">{stirs} / 4 {es ? 'mezclas' : 'stirs'}</p>
        </div>
      )}

      {step === 'serve' && (
        <div className="rounded-2xl bg-sage/50 border border-sage p-6 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-teal-500 mx-auto" />
          <p className="font-display font-bold text-xl text-forest-700">{es ? '¡Snack saludable listo!' : 'Healthy snack ready to serve!'}</p>
          <button onClick={() => onComplete(`DoodleRaft Kitchen: prepared ${recipe.name} (${gathered.length} ingredients)`)} className="btn-primary px-8 py-3 min-h-[48px]">
            {es ? 'Completar →' : 'Finish Kitchen Mission →'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ==================== 2. LAUNDRY LAGOON ==================== */
interface LaundryItem {
  id: string;
  label: string;
  basket: 'lights' | 'darks';
  artId: string;
}

const LAUNDRY_ITEMS: LaundryItem[] = [
  { id: 'l1', label: 'White T-Shirt', basket: 'lights', artId: 'tshirt' },
  { id: 'l2', label: 'Yellow Coat', basket: 'lights', artId: 'raincoat' },
  { id: 'l3', label: 'Dark Pack', basket: 'darks', artId: 'backpack' },
  { id: 'l4', label: 'Blue Boots', basket: 'darks', artId: 'boots' },
  { id: 'l5', label: 'Warm Sock', basket: 'lights', artId: 'sock' },
  { id: 'l6', label: 'Red Coat', basket: 'darks', artId: 'coat' },
];

export function LaundryGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const count = config.difficulty === 'easy' ? 3 : config.difficulty === 'challenge' ? 6 : 4;
  const items = LAUNDRY_ITEMS.slice(0, count);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'sort' | 'wash' | 'fold'>('sort');
  const [washed, setWashed] = useState(false);
  const [folds, setFolds] = useState(0);
  const [speech, setSpeech] = useState(es ? 'Separa la ropa en claros u oscuros.' : 'Sort each item into Lights or Darks basket!');

  const current = items[idx];

  const sortInto = (basket: 'lights' | 'darks') => {
    if (!current) return;
    if (current.basket === basket) {
      playChime('pop', config.soundEnabled);
      onTrial(config.showHints ? 'prompted' : 'independent');
      if (idx + 1 >= items.length) {
        setPhase('wash');
        setSpeech(es ? '¡Ahora pon la lavadora en marcha!' : 'Great sorting! Now start the washing machine!');
      } else {
        setIdx(idx + 1);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setSpeech(es ? 'Prueba la otra canasta.' : 'Check the color — try the other basket!');
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5">
      <div className="flex items-center gap-3">
        <AnimatedCharacter id="toby" size="md" mood={phase === 'fold' ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
        <SpeechBubble speaker="Toby" text={speech} />
      </div>

      {phase === 'sort' && current && (
        <div className="space-y-5 text-center">
          <div className="inline-flex flex-col items-center gap-2 p-5 rounded-2xl bg-cream-50 border border-cream-300">
            <GameArt id={current.artId} size={64} />
            <span className="font-bold text-sm text-forest-700">{current.label} ({idx + 1}/{items.length})</span>
          </div>
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <button
              onClick={() => sortInto('lights')}
              className={`p-5 rounded-2xl border-2 font-bold text-forest-700 min-h-[88px] ${
                config.showHints && current.basket === 'lights' ? 'bg-honey-100 border-honey-300' : 'bg-cream-50 border-cream-300 hover:border-teal-500'
              }`}
            >
              {es ? 'Ropa Clara' : 'Lights Basket'}
            </button>
            <button
              onClick={() => sortInto('darks')}
              className={`p-5 rounded-2xl border-2 font-bold text-forest-700 min-h-[88px] ${
                config.showHints && current.basket === 'darks' ? 'bg-honey-100 border-honey-300' : 'bg-sage/60 border-forest-300 hover:border-teal-500'
              }`}
            >
              {es ? 'Ropa Oscura' : 'Darks Basket'}
            </button>
          </div>
        </div>
      )}

      {phase === 'wash' && (
        <div className="text-center p-6 rounded-2xl bg-sky-100/50 border border-sky-200 space-y-4">
          <div className={`w-28 h-28 rounded-full border-4 border-forest-700 bg-white mx-auto grid place-items-center ${washed && !config.reduceMotion ? 'animate-spin' : ''}`}>
            <RotateCw className="w-10 h-10 text-teal-500" />
          </div>
          <button
            onClick={() => {
              setWashed(true);
              playChime('success', config.soundEnabled);
              onTrial('independent');
              setTimeout(() => {
                setPhase('fold');
                setSpeech(es ? '¡Limpio! Empareja y dobla 3 pares de calcetines.' : 'Clean! Tap 3 pairs of socks to match and fold!');
              }, 600);
            }}
            className="btn-primary px-6 py-3 min-h-[48px]"
          >
            {es ? 'Iniciar Lavadora' : 'Start Washer'}
          </button>
        </div>
      )}

      {phase === 'fold' && (
        <div className="text-center p-6 rounded-2xl bg-cream-50 border border-cream-300 space-y-4">
          <div className="flex justify-center gap-4">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                disabled={i < folds}
                onClick={() => {
                  playChime('pop', config.soundEnabled);
                  const next = folds + 1;
                  setFolds(next);
                  onTrial('independent');
                  if (next >= 3) onComplete(`Laundry Lagoon: sorted ${items.length} items, washed, and folded 3 sock pairs`);
                }}
                className={`p-4 rounded-2xl border-2 min-h-[84px] min-w-[84px] grid place-items-center ${
                  i < folds ? 'bg-sage border-teal-500 opacity-60' : 'bg-white border-cream-300 hover:border-teal-500'
                }`}
              >
                <GameArt id="sock" size={44} />
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-forest-400">{folds} / 3 {es ? 'pares doblados' : 'pairs folded'}</p>
        </div>
      )}
    </div>
  );
}
