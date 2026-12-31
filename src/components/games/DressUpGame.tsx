/* Flagship Game 1: DoodleRaft Dress-Up Adventure
 * Original mascot Ollie the Otter gets ready for sunny, rainy, or snowy river weather.
 * Includes weather-smart clothing choice, sequencing, and a simulated zipper/button step.
 * Clearly distinguishes simulated knowledge from actual physical dressing. */

import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles, Sun, CloudRain, Snowflake } from 'lucide-react';
import { OllieOtter } from '@/components/Mascots';
import { playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

type WeatherId = 'sunny' | 'rainy' | 'snowy';

interface ClothingItem {
  id: string;
  label: string;
  labelEs: string;
  emoji: string;
  slot: 'top' | 'hat' | 'boots' | 'sunglasses' | 'backpack';
  forWeather: WeatherId[];
  orderStep: number;
}

const ITEMS: ClothingItem[] = [
  { id: 'tshirt', label: 'T-Shirt', labelEs: 'Camiseta', emoji: '👕', slot: 'top', forWeather: ['sunny'], orderStep: 1 },
  { id: 'raincoat', label: 'Raincoat', labelEs: 'Impermeable', emoji: '🧥', slot: 'top', forWeather: ['rainy'], orderStep: 1 },
  { id: 'coat', label: 'Winter Coat', labelEs: 'Abrigo', emoji: '🧤', slot: 'top', forWeather: ['snowy'], orderStep: 1 },
  { id: 'sunhat', label: 'Sun Hat', labelEs: 'Sombrero', emoji: '👒', slot: 'hat', forWeather: ['sunny'], orderStep: 2 },
  { id: 'rainhat', label: 'Rain Hat', labelEs: 'Gorro Lluvia', emoji: '⛑️', slot: 'hat', forWeather: ['rainy'], orderStep: 2 },
  { id: 'beanie', label: 'Warm Beanie', labelEs: 'Gorro', emoji: '🧶', slot: 'hat', forWeather: ['snowy'], orderStep: 2 },
  { id: 'boots', label: 'Rain Boots', labelEs: 'Botas', emoji: '🥾', slot: 'boots', forWeather: ['rainy', 'snowy'], orderStep: 3 },
  { id: 'sunglasses', label: 'Sunglasses', labelEs: 'Gafas', emoji: '🕶️', slot: 'sunglasses', forWeather: ['sunny'], orderStep: 3 },
  { id: 'backpack', label: 'Adventure Pack', labelEs: 'Mochila', emoji: '🎒', slot: 'backpack', forWeather: ['sunny', 'rainy', 'snowy'], orderStep: 4 },
];

const WEATHER_META: Record<WeatherId, { label: string; labelEs: string; bg: string; icon: typeof Sun; tip: string; tipEs: string }> = {
  sunny: { label: 'Sunny Day!', labelEs: '¡Día Soleado!', bg: 'from-honey-100 via-cream-50 to-mint-100', icon: Sun, tip: 'It is warm and bright outside.', tipEs: 'Hace calor y hay sol afuera.' },
  rainy: { label: 'Rainy River!', labelEs: '¡Día de Lluvia!', bg: 'from-sky-100 via-cream-50 to-mint-100', icon: CloudRain, tip: 'Puddles are waiting outside!', tipEs: '¡Hay charcos y lluvia afuera!' },
  snowy: { label: 'Snowy Trail!', labelEs: '¡Día de Nieve!', bg: 'from-sky-100 via-white to-forest-50', icon: Snowflake, tip: 'It is chilly and snowy today.', tipEs: 'Hace frío y cae nieve hoy.' },
};

const WEATHER_ORDER: WeatherId[] = ['rainy', 'sunny', 'snowy'];

export default function DressUpGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [roundIdx, setRoundIdx] = useState(0);
  const totalScenarios = Math.min(config.difficulty === 'easy' ? 1 : config.difficulty === 'challenge' ? 3 : 2, WEATHER_ORDER.length);
  const weather = WEATHER_ORDER[roundIdx % WEATHER_ORDER.length];
  const meta = WEATHER_META[weather];
  const WeatherIcon = meta.icon;

  const [worn, setWorn] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<'dress' | 'fastener'>('dress');
  const [zipLevel, setZipLevel] = useState(0);
  const [buttonsDone, setButtonsDone] = useState<boolean[]>([false, false, false]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const roundStart = useRef(Date.now());

  const requiredItems = ITEMS.filter((it) => it.forWeather.includes(weather));
  const targetCount = config.difficulty === 'easy' ? 2 : 3;
  const needed = requiredItems.slice(0, targetCount);

  useEffect(() => {
    const promptText = es
      ? `¡Ayuda a Ollie a vestirse para un ${meta.labelEs}`
      : `Help Ollie get dressed for a ${meta.label}`;
    speakPrompt(promptText, config.language, config.soundEnabled);
    roundStart.current = Date.now();
  }, [weather, es, meta.label, meta.labelEs, config.language, config.soundEnabled]);

  const tryItem = (item: ClothingItem) => {
    const isMatch = needed.some((n) => n.id === item.id);
    if (worn[item.slot] === item.id) return;

    if (isMatch) {
      playChime('success', config.soundEnabled);
      onTrial(usedHint ? 'prompted' : 'independent', Date.now() - roundStart.current, usedHint ? 'Visual hint' : undefined);
      setUsedHint(false);
      roundStart.current = Date.now();
      const nextWorn = { ...worn, [item.slot]: item.id };
      setWorn(nextWorn);
      setFeedback(es ? `¡Genial! ${item.labelEs} listo.` : `Nice choice! ${item.label} is on.`);

      const allDone = needed.every((n) => nextWorn[n.slot] === n.id);
      if (allDone) {
        setTimeout(() => {
          setPhase('fastener');
          setZipLevel(0);
          setButtonsDone([false, false, false]);
          setFeedback(null);
        }, config.reduceMotion ? 200 : 650);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - roundStart.current);
      setFeedback(
        es
          ? `Hmm, prueba algo para ${meta.labelEs.toLowerCase()}`
          : `Good try! Let’s pick something that matches ${meta.label.toLowerCase()}`
      );
      if (config.showHints) setUsedHint(true);
    }
  };

  const finishRound = () => {
    playChime('celebrate', config.soundEnabled);
    if (roundIdx + 1 >= totalScenarios) {
      onComplete(`Completed ${totalScenarios} weather outfit & fastener sequence(s)`);
    } else {
      setRoundIdx((i) => i + 1);
      setWorn({});
      setPhase('dress');
      setFeedback(null);
    }
  };

  const fastenerDone = weather === 'sunny'
    ? buttonsDone.every(Boolean)
    : zipLevel >= 100;

  const visibleOptions = config.choices === 2
    ? [...needed.slice(0, 2), ...ITEMS.filter((i) => !needed.includes(i)).slice(0, 1)]
    : config.choices === 4
      ? ITEMS
      : [...needed, ...ITEMS.filter((i) => !needed.some((n) => n.id === i.id)).slice(0, 3)];

  return (
    <div className={`rounded-3xl bg-gradient-to-b ${meta.bg} p-5 sm:p-8 border-2 border-mint-200 shadow-card`}>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
        <div className="flex items-center gap-2.5 bg-white/90 px-4 py-2 rounded-2xl border border-cream-300 shadow-soft">
          <WeatherIcon className="w-5 h-5 text-forest-700" />
          <div>
            <div className="font-display font-extrabold text-forest-800 text-sm">{es ? meta.labelEs : meta.label}</div>
            <div className="text-xs text-forest-500">{es ? meta.tipEs : meta.tip}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge bg-white/90 text-forest-700 border border-cream-300">
            {es ? `Escena ${roundIdx + 1}/${totalScenarios}` : `Outfit ${roundIdx + 1}/${totalScenarios}`}
          </span>
          {config.theme === 'dinosaurs' && (
            <span className="badge bg-mint-200 text-forest-800">🦕 Dino Mode</span>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        {/* Ollie Stage */}
        <div className="flex flex-col items-center justify-center bg-white/75 backdrop-blur rounded-3xl p-6 border border-white shadow-soft min-h-[280px]">
          <OllieOtter
            size={170}
            mood={phase === 'fastener' && fastenerDone ? 'cheering' : feedback?.startsWith('Nice') || feedback?.startsWith('¡Genial') ? 'waving' : 'happy'}
            animate={!config.reduceMotion}
            outfit={{
              hat: (worn.hat as 'none' | 'sunhat' | 'rainhat' | 'beanie') ?? 'none',
              top: (worn.top as 'none' | 'tshirt' | 'sweater' | 'raincoat' | 'coat') ?? 'none',
              boots: Boolean(worn.boots),
              sunglasses: Boolean(worn.sunglasses),
              backpack: Boolean(worn.backpack),
              scarf: !worn.top,
            }}
          />
          <div className="mt-3 flex gap-1.5 flex-wrap justify-center">
            {needed.map((it) => {
              const done = worn[it.slot] === it.id;
              return (
                <span
                  key={it.id}
                  className={`badge ${done ? 'bg-mint-300 text-forest-900' : 'bg-cream-200 text-forest-500'}`}
                >
                  {done && <Check className="w-3 h-3" />}
                  {es ? it.labelEs : it.label}
                </span>
              );
            })}
          </div>
          {feedback && (
            <div className="mt-3 text-sm font-bold text-forest-700 bg-honey-100 px-4 py-1.5 rounded-full">
              {feedback}
            </div>
          )}
        </div>

        {/* Right interaction panel */}
        {phase === 'dress' ? (
          <div className="space-y-4">
            <h3 className="font-display font-extrabold text-xl text-forest-800">
              {es ? 'Elige la ropa correcta para Ollie:' : 'Tap the right clothes for Ollie:'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {visibleOptions.map((item) => {
                const isWorn = worn[item.slot] === item.id;
                const isHinted = config.showHints && needed.some((n) => n.id === item.id) && !isWorn && usedHint;
                return (
                  <button
                    key={item.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                    onClick={() => tryItem(item)}
                    className={`rounded-2xl p-4 border-2 flex flex-col items-center gap-1.5 transition-all ${
                      config.targetSize === 'large' ? 'min-h-[112px]' : 'min-h-[92px]'
                    } ${
                      isWorn
                        ? 'bg-mint-100 border-mint-400 opacity-65'
                        : isHinted
                          ? 'bg-honey-100 border-honey-400 ring-2 ring-honey-300'
                          : 'bg-white border-cream-300 hover:border-forest-500 hover:-translate-y-0.5 shadow-soft'
                    }`}
                  >
                    <span className="text-3xl">{item.emoji}</span>
                    <span className="text-xs font-bold text-forest-800 text-center">
                      {es ? item.labelEs : item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-forest-500/80">
              {es
                ? 'Nota: Juego simulado para secuencia y vocabulario; no reemplaza la práctica física real.'
                : 'Note: Builds cognitive sequencing and dressing vocabulary; pair with real clothing for physical motor practice.'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 border-2 border-honey-300 shadow-soft space-y-5">
            <div>
              <span className="badge bg-honey-200 text-forest-900 mb-2">
                <Sparkles className="w-3 h-3" /> {es ? 'Paso final' : 'Final step'}
              </span>
              <h3 className="font-display font-extrabold text-xl text-forest-800">
                {weather === 'sunny'
                  ? (es ? 'Abrocha los 3 broches de la mochila' : 'Snap all 3 pack buckles!')
                  : (es ? 'Sube el cierre hasta arriba' : 'Zip up Ollie’s jacket!')}
              </h3>
            </div>

            {weather === 'sunny' ? (
              <div className="flex justify-center gap-4 py-4">
                {buttonsDone.map((ok, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const next = [...buttonsDone];
                      next[i] = true;
                      setButtonsDone(next);
                      playChime('tap', config.soundEnabled);
                    }}
                    className={`w-20 h-20 rounded-full border-4 font-display font-extrabold text-lg transition-all ${
                      ok
                        ? 'bg-mint-300 border-forest-700 text-forest-900 scale-105'
                        : 'bg-cream-100 border-dashed border-forest-400 text-forest-600 hover:bg-honey-100'
                    }`}
                  >
                    {ok ? <Check className="w-7 h-7 mx-auto" /> : i + 1}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3 py-2">
                <div className="h-6 rounded-full bg-cream-200 overflow-hidden border border-cream-300 relative">
                  <div
                    className="h-full bg-mint-400 transition-all duration-150"
                    style={{ width: `${zipLevel}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={zipLevel}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setZipLevel(v);
                    if (v >= 100) playChime('success', config.soundEnabled);
                  }}
                  aria-label="Zip jacket slider"
                  className="w-full accent-forest-700 h-8 cursor-pointer"
                />
                <div className="flex justify-between text-xs font-bold text-forest-500">
                  <span>{es ? 'Abierto' : 'Open'}</span>
                  <span>{zipLevel}%</span>
                  <span>{es ? '¡Cerrado!' : 'Zipped!'}</span>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                onTrial('independent', Date.now() - roundStart.current, 'Simulated fastener');
                finishRound();
              }}
              disabled={!fastenerDone}
              className="btn-primary w-full text-base py-3"
            >
              {roundIdx + 1 >= totalScenarios
                ? (es ? '¡Terminar aventura!' : 'Finish Dress-Up Adventure!')
                : (es ? 'Siguiente clima →' : 'Next Weather Outfit →')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
