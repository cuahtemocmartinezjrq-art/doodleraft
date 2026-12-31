/* Flagship Game 1: DoodleRaft Dress-Up Adventure (BabyBus-inspired iPad Edition)
 * Features Ollie the Otter with live speech bubbles, natural voice replay,
 * tap-or-drag clothing cards, interactive zipper/buckle fasteners, and SparkleBurst FX. */

import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles, Sun, CloudRain, Snowflake, Volume2 } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { pickLine, playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

type WeatherId = 'sunny' | 'rainy' | 'snowy';

interface ClothingItem {
  id: string;
  label: string;
  labelEs: string;
  emoji: string;
  slot: 'top' | 'hat' | 'boots' | 'sunglasses' | 'backpack';
  forWeather: WeatherId[];
}

const ITEMS: ClothingItem[] = [
  { id: 'tshirt', label: 'T-Shirt', labelEs: 'Camiseta', emoji: '👕', slot: 'top', forWeather: ['sunny'] },
  { id: 'raincoat', label: 'Raincoat', labelEs: 'Impermeable', emoji: '🧥', slot: 'top', forWeather: ['rainy'] },
  { id: 'coat', label: 'Winter Coat', labelEs: 'Abrigo', emoji: '🧣', slot: 'top', forWeather: ['snowy'] },
  { id: 'sunhat', label: 'Sun Hat', labelEs: 'Sombrero', emoji: '👒', slot: 'hat', forWeather: ['sunny'] },
  { id: 'rainhat', label: 'Rain Hat', labelEs: 'Gorro Lluvia', emoji: '⛑️', slot: 'hat', forWeather: ['rainy'] },
  { id: 'beanie', label: 'Warm Beanie', labelEs: 'Gorro', emoji: '🧶', slot: 'hat', forWeather: ['snowy'] },
  { id: 'boots', label: 'Rain Boots', labelEs: 'Botas', emoji: '🥾', slot: 'boots', forWeather: ['rainy', 'snowy'] },
  { id: 'sunglasses', label: 'Sunglasses', labelEs: 'Gafas', emoji: '🕶️', slot: 'sunglasses', forWeather: ['sunny'] },
  { id: 'backpack', label: 'Adventure Pack', labelEs: 'Mochila', emoji: '🎒', slot: 'backpack', forWeather: ['sunny', 'rainy', 'snowy'] },
];

const WEATHER_META: Record<WeatherId, { label: string; labelEs: string; bg: string; icon: typeof Sun; tip: string; tipEs: string }> = {
  sunny: { label: 'Sunny River Day!', labelEs: '¡Día Soleado!', bg: 'from-honey-100 via-cream-50 to-mint-100', icon: Sun, tip: 'Warm & bright! Let’s stay cool.', tipEs: '¡Hace sol! Vamos a vestirnos frescos.' },
  rainy: { label: 'Rainy Puddle Day!', labelEs: '¡Día de Lluvia!', bg: 'from-sky-100 via-cream-50 to-mint-100', icon: CloudRain, tip: 'Splashy puddles outside!', tipEs: '¡Hay charcos divertidos afuera!' },
  snowy: { label: 'Snowy Trail Day!', labelEs: '¡Día de Nieve!', bg: 'from-sky-100 via-white to-mint-50', icon: Snowflake, tip: 'Brrr! Let’s bundle up warm.', tipEs: '¡Hace frío! A abrigarse.' },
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
  const [burst, setBurst] = useState(false);
  const [speech, setSpeech] = useState<string>(es ? `¡Ayúdame a vestirme para un ${meta.labelEs}!` : `Help me dress for a ${meta.label}!`);
  const [usedHint, setUsedHint] = useState(false);
  const roundStart = useRef(Date.now());

  const requiredItems = ITEMS.filter((it) => it.forWeather.includes(weather));
  const targetCount = config.difficulty === 'easy' ? 2 : 3;
  const needed = requiredItems.slice(0, targetCount);

  useEffect(() => {
    const promptText = es
      ? `¡Hola! Ayuda a Ollie a vestirse para un ${meta.labelEs}`
      : `Hi! Help Ollie get dressed for a ${meta.label}`;
    setSpeech(promptText);
    speakPrompt(promptText, config.language, config.soundEnabled);
    roundStart.current = Date.now();
  }, [weather, es, meta.label, meta.labelEs, config.language, config.soundEnabled]);

  const tryItem = (item: ClothingItem) => {
    const isMatch = needed.some((n) => n.id === item.id);
    if (worn[item.slot] === item.id) return;

    if (isMatch) {
      playChime('pop', config.soundEnabled);
      onTrial(usedHint ? 'prompted' : 'independent', Date.now() - roundStart.current, usedHint ? 'Visual hint' : undefined);
      setUsedHint(false);
      roundStart.current = Date.now();
      const nextWorn = { ...worn, [item.slot]: item.id };
      setWorn(nextWorn);
      const msg = es
        ? pickLine([`¡Me encanta! ¡${item.labelEs} puesto!`, `¡Súper! ${item.labelEs} se ve genial.`])
        : pickLine([`Yay! ${item.label} fits great!`, `Ooh, cozy! Nice ${item.label}!`, `Awesome pick! ${item.label} is on!`]);
      setSpeech(msg);
      speakPrompt(msg, config.language, config.soundEnabled);

      const allDone = needed.every((n) => nextWorn[n.slot] === n.id);
      if (allDone) {
        setBurst(true);
        playChime('success', config.soundEnabled);
        setTimeout(() => {
          setBurst(false);
          setPhase('fastener');
          setZipLevel(0);
          setButtonsDone([false, false, false]);
          const nextMsg = weather === 'sunny'
            ? (es ? '¡Ahora abrocha los 3 broches!' : 'Now tap all 3 pack buckles!')
            : (es ? '¡Ahora sube el cierre!' : 'Now zip up my jacket!');
          setSpeech(nextMsg);
          speakPrompt(nextMsg, config.language, config.soundEnabled);
        }, config.reduceMotion ? 200 : 750);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - roundStart.current);
      const msg = es
        ? `¡Buen intento! Escoge algo para ${meta.labelEs.toLowerCase()}`
        : `Good try! Let’s pick something for a ${meta.label.toLowerCase()}`;
      setSpeech(msg);
      if (config.showHints) setUsedHint(true);
    }
  };

  const finishRound = () => {
    setBurst(true);
    playChime('celebrate', config.soundEnabled);
    setTimeout(() => {
      setBurst(false);
      if (roundIdx + 1 >= totalScenarios) {
        onComplete(`Completed ${totalScenarios} weather outfit & fastener sequence(s)`);
      } else {
        setRoundIdx((i) => i + 1);
        setWorn({});
        setPhase('dress');
      }
    }, config.reduceMotion ? 150 : 600);
  };

  const fastenerDone = weather === 'sunny' ? buttonsDone.every(Boolean) : zipLevel >= 100;

  const visibleOptions = config.choices === 2
    ? [...needed.slice(0, 2), ...ITEMS.filter((i) => !needed.includes(i)).slice(0, 1)]
    : config.choices === 4
      ? ITEMS
      : [...needed, ...ITEMS.filter((i) => !needed.some((n) => n.id === i.id)).slice(0, 3)];

  return (
    <div className={`rounded-[2rem] bg-gradient-to-b ${meta.bg} p-5 sm:p-8 border-4 border-white shadow-float relative overflow-hidden`}>
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />

      <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
        <div className="flex items-center gap-2.5 bg-white/95 px-4 py-2 rounded-2xl border border-cream-300 shadow-soft">
          <WeatherIcon className="w-5 h-5 text-forest-700" />
          <div>
            <div className="font-display font-extrabold text-forest-800 text-sm">{es ? meta.labelEs : meta.label}</div>
            <div className="text-xs text-forest-500">{es ? meta.tipEs : meta.tip}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => speakPrompt(speech, config.language, true)}
            className="btn-secondary !py-1.5 !px-3 text-xs rounded-full"
            title="Hear Ollie"
          >
            <Volume2 className="w-3.5 h-3.5" /> {es ? 'Escuchar' : 'Hear Ollie'}
          </button>
          <span className="badge bg-white/95 text-forest-700 border border-cream-300 py-1.5 px-3">
            {es ? `Escena ${roundIdx + 1}/${totalScenarios}` : `Outfit ${roundIdx + 1}/${totalScenarios}`}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        {/* Daisy interactive drop/tap stage */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            const found = ITEMS.find((it) => it.id === id);
            if (found) tryItem(found);
          }}
          className="relative overflow-hidden flex flex-col items-center justify-center bg-white/90 backdrop-blur rounded-[2rem] p-6 border-2 border-white shadow-card min-h-[330px] gap-4"
        >
          {/* Subtle animated weather particles */}
          {!config.reduceMotion && weather === 'rainy' && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40">
              {[12, 28, 46, 65, 84].map((left, idx) => (
                <div
                  key={left}
                  className="absolute top-0 w-1 h-4 rounded-full bg-sky-400 animate-dr-fall"
                  style={{ left: `${left}%`, animationDelay: `${idx * 0.35}s` }}
                />
              ))}
            </div>
          )}
          {!config.reduceMotion && weather === 'snowy' && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-60">
              {[15, 34, 52, 71, 88].map((left, idx) => (
                <div
                  key={left}
                  className="absolute top-0 w-2.5 h-2.5 rounded-full bg-sky-200 border border-white animate-dr-fall"
                  style={{ left: `${left}%`, animationDelay: `${idx * 0.42}s` }}
                />
              ))}
            </div>
          )}

          <SpeechBubble speaker="Daisy" text={speech} />

          <div className="relative flex items-center justify-center">
            <AnimatedCharacter
              id="daisy"
              size="xl"
              mood={phase === 'fastener' && fastenerDone ? 'cheering' : Object.keys(worn).length > 0 ? 'happy' : 'calm'}
              reduceMotion={config.reduceMotion}
              onTap={() => speakPrompt(speech, config.language, config.soundEnabled)}
            />
          </div>

          <div className="flex gap-2 flex-wrap justify-center">
            {needed.map((it) => {
              const done = worn[it.slot] === it.id;
              return (
                <span
                  key={it.id}
                  className={`badge py-1.5 px-3 transition-all ${
                    done ? 'bg-mint-200 text-forest-900 shadow-soft animate-dr-pop' : 'bg-cream-200 text-forest-500'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5 text-forest-700" /> : <GameArt id={it.id} size={18} />}
                  {es ? it.labelEs : it.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Wardrobe or Fastener */}
        {phase === 'dress' ? (
          <div className="space-y-4">
            <h3 className="font-display font-extrabold text-xl text-forest-800">
              {es ? 'Toca o arrastra la ropa hacia Daisy:' : 'Tap or drag clothes onto Daisy:'}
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
                    className={`rounded-3xl p-4 border-2 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${
                      config.targetSize === 'large' ? 'min-h-[124px]' : 'min-h-[108px]'
                    } ${
                      isWorn
                        ? 'bg-mint-100 border-mint-400 opacity-65 scale-95'
                        : isHinted
                          ? 'bg-honey-100 border-honey-400 ring-4 ring-honey-200 shadow-card animate-dr-pop'
                          : 'bg-white border-cream-300 hover:border-forest-600 hover:-translate-y-1 shadow-card'
                    }`}
                  >
                    <GameArt id={item.id} size={50} />
                    <span className="text-xs font-extrabold text-forest-800 text-center">
                      {es ? item.labelEs : item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 border-2 border-honey-300 shadow-card space-y-5">
            <div>
              <span className="badge bg-honey-200 text-forest-900 mb-2">
                <Sparkles className="w-3 h-3" /> {es ? 'Paso final' : 'Final step'}
              </span>
              <h3 className="font-display font-extrabold text-xl text-forest-800">
                {weather === 'sunny'
                  ? (es ? '¡Toca los 3 broches de la mochila!' : 'Snap all 3 pack buckles!')
                  : (es ? '¡Sube el cierre hasta arriba!' : 'Zip up Ollie’s jacket!')}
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
                      playChime('pop', config.soundEnabled);
                    }}
                    className={`w-20 h-20 rounded-full border-4 font-display font-extrabold text-xl transition-all active:scale-90 ${
                      ok
                        ? 'bg-mint-300 border-forest-700 text-forest-900 scale-105 shadow-soft'
                        : 'bg-cream-100 border-dashed border-forest-400 text-forest-600 hover:bg-honey-100'
                    }`}
                  >
                    {ok ? <Check className="w-8 h-8 mx-auto" /> : i + 1}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4 py-2">
                <div className="h-7 rounded-full bg-cream-200 overflow-hidden border-2 border-cream-300">
                  <div className="h-full bg-mint-400 transition-all duration-150" style={{ width: `${zipLevel}%` }} />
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
                  className="w-full accent-forest-700 h-10 cursor-pointer"
                />
                <div className="flex justify-between text-xs font-extrabold text-forest-600">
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
              className="btn-mint w-full text-base py-3.5"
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
