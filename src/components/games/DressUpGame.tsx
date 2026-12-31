/* Flagship Game 1: DoodleRaft Dress-Up Adventure (Phase 3 Complete Rebuild)
 * - Features full-body animated Daisy the Dinosaur (<DaisyFullBodyRig />)
 * - Daisy begins completely bare of weather-specific clothing
 * - Illustrated weather environments (Rainy Day with clouds/rain/puddles, Snowy, Sunny Beach, Windy, Bedtime, School, Swimming, Birthday, Cold)
 * - True pointer drag-and-drop (Daisy raises her arms while dragging!) + tap-to-place + keyboard accessibility
 * - Real-time garment attachment on Daisy's body, interactive upward zipper & buttons, and puddle-jumping celebration! */

import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles, Sun, CloudRain, Snowflake, Wind, Moon, Backpack, Waves, PartyPopper, Volume2, Hand } from 'lucide-react';
import DaisyFullBodyRig, { type DaisyMood, type DaisyWornLayers } from '@/components/characters/DaisyFullBodyRig';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import { ART_ASSETS } from '@/lib/artAssets';
import { computeTrialOutcome } from '@/lib/clinicalScoring';
import type { PlayableGameProps } from '@/components/games/types';

type ScenarioId = 'rainy' | 'snowy' | 'sunny' | 'windy' | 'bedtime' | 'school' | 'swimming' | 'party' | 'cold';

interface ClothingOption {
  id: string;
  label: string;
  labelEs: string;
  artId: string;
  slot: keyof DaisyWornLayers;
  value: string | boolean;
  forScenarios: ScenarioId[];
  wrongReason?: string;
  wrongReasonEs?: string;
}

const CLOTHING_OPTIONS: ClothingOption[] = [
  { id: 'raincoat', label: 'Yellow Raincoat', labelEs: 'Impermeable Amarillo', artId: 'raincoat', slot: 'top', value: 'raincoat', forScenarios: ['rainy'] },
  { id: 'boots', label: 'Rain Boots', labelEs: 'Botas de Lluvia', artId: 'boots', slot: 'footwear', value: 'boots', forScenarios: ['rainy', 'snowy', 'cold'] },
  { id: 'rainhat', label: 'Rain Hat', labelEs: 'Gorro de Lluvia', artId: 'rainhat', slot: 'hat', value: 'rainhat', forScenarios: ['rainy'] },
  { id: 'umbrella', label: 'Umbrella', labelEs: 'Paraguas', artId: 'sunhat', slot: 'hand', value: 'umbrella', forScenarios: ['rainy'] },
  { id: 'tshirt', label: 'T-Shirt', labelEs: 'Camiseta', artId: 'tshirt', slot: 'top', value: 'tshirt', forScenarios: ['sunny'], wrongReason: 'A T-shirt will get soaked in the rain!', wrongReasonEs: '¡Una camiseta se mojaría!' },
  { id: 'sunglasses', label: 'Sunglasses', labelEs: 'Gafas de Sol', artId: 'sunglasses', slot: 'eyewear', value: 'sunglasses', forScenarios: ['sunny', 'swimming'], wrongReason: 'Those sunglasses are great for sunshine! What could help keep me dry?', wrongReasonEs: '¡Esas gafas son para el sol! ¿Qué me ayuda a mantenerme seca?' },
  { id: 'coat', label: 'Winter Coat', labelEs: 'Abrigo de Invierno', artId: 'coat', slot: 'top', value: 'coat', forScenarios: ['snowy', 'cold'] },
  { id: 'beanie', label: 'Warm Beanie', labelEs: 'Gorro Caliente', artId: 'beanie', slot: 'hat', value: 'beanie', forScenarios: ['snowy', 'cold'] },
  { id: 'sunhat', label: 'Sun Hat', labelEs: 'Sombrero de Sol', artId: 'sunhat', slot: 'hat', value: 'sunhat', forScenarios: ['sunny'] },
  { id: 'sandals', label: 'Sandals', labelEs: 'Sandalias', artId: 'boots', slot: 'footwear', value: 'sandals', forScenarios: ['sunny', 'swimming'], wrongReason: 'Sandals let water and cold toes get wet!', wrongReasonEs: '¡Las sandalias dejan entrar el agua!' },
  { id: 'windbreaker', label: 'Windbreaker', labelEs: 'Cortavientos', artId: 'raincoat', slot: 'top', value: 'windbreaker', forScenarios: ['windy'] },
  { id: 'sneakers', label: 'Sneakers', labelEs: 'Tenis', artId: 'boots', slot: 'footwear', value: 'sneakers', forScenarios: ['windy', 'school', 'party'] },
  { id: 'backpack', label: 'School Pack', labelEs: 'Mochila', artId: 'backpack', slot: 'backpack', value: true, forScenarios: ['school', 'windy'] },
  { id: 'pajamas', label: 'Pajamas', labelEs: 'Pijama', artId: 'tshirt', slot: 'top', value: 'pajamas', forScenarios: ['bedtime'] },
  { id: 'sleepcap', label: 'Sleep Cap', labelEs: 'Gorro de Dormir', artId: 'beanie', slot: 'hat', value: 'sleepcap', forScenarios: ['bedtime'] },
  { id: 'slippers', label: 'Cozy Slippers', labelEs: 'Pantuflas', artId: 'boots', slot: 'footwear', value: 'slippers', forScenarios: ['bedtime'] },
  { id: 'uniform', label: 'School Shirt', labelEs: 'Camisa Escolar', artId: 'tshirt', slot: 'top', value: 'uniform', forScenarios: ['school'] },
  { id: 'swimsuit', label: 'Swimsuit', labelEs: 'Traje de Baño', artId: 'tshirt', slot: 'top', value: 'swimsuit', forScenarios: ['swimming'] },
  { id: 'partyvest', label: 'Party Vest', labelEs: 'Chaleco de Fiesta', artId: 'tshirt', slot: 'top', value: 'partyvest', forScenarios: ['party'] },
  { id: 'partyhat', label: 'Party Hat', labelEs: 'Gorro de Fiesta', artId: 'rainhat', slot: 'hat', value: 'partyhat', forScenarios: ['party'] },
];

const SCENARIOS: Record<ScenarioId, {
  label: string;
  labelEs: string;
  sky: string;
  prompt: string;
  promptEs: string;
  icon: typeof Sun;
  fastenerType: 'zipper' | 'buttons' | 'none';
}> = {
  rainy: {
    label: 'Rainy Day',
    labelEs: 'Día de Lluvia',
    sky: 'from-[#C8E4F2] via-[#DDEEF5] to-[#DDF1DB]',
    prompt: "Oh! It's raining! Can you help me stay dry?",
    promptEs: '¡Oh! ¡Está lloviendo! ¿Me ayudas a mantenerme seca?',
    icon: CloudRain,
    fastenerType: 'zipper',
  },
  snowy: {
    label: 'Snowy Day',
    labelEs: 'Día de Nieve',
    sky: 'from-[#DCEEFB] via-[#F2F8FC] to-[#E6F4EF]',
    prompt: 'Brrr! Snowflakes are falling! Help me bundle up warm!',
    promptEs: '¡Brrr! ¡Cae nieve! ¡Ayúdame a abrigarme!',
    icon: Snowflake,
    fastenerType: 'buttons',
  },
  sunny: {
    label: 'Sunny Beach',
    labelEs: 'Playa Soleada',
    sky: 'from-[#FFEBA8] via-[#FFF6D6] to-[#DDF2FC]',
    prompt: 'What a bright sunny beach day! Help me stay cool and safe in the sun!',
    promptEs: '¡Qué día tan soleado! ¡Ayúdame a vestirme para la playa!',
    icon: Sun,
    fastenerType: 'none',
  },
  windy: {
    label: 'Windy Afternoon',
    labelEs: 'Tarde con Viento',
    sky: 'from-[#D7ECE4] via-[#EEF7F2] to-[#FFF9EE]',
    prompt: 'Whoosh! The wind is blowing! What should I wear outside?',
    promptEs: '¡Qué viento hace! ¿Qué debo ponerme afuera?',
    icon: Wind,
    fastenerType: 'zipper',
  },
  bedtime: {
    label: 'Bedtime',
    labelEs: 'Hora de Dormir',
    sky: 'from-[#D5D1EE] via-[#ECE9F9] to-[#FFF9EE]',
    prompt: 'Yawn... It is almost bedtime! Help me get cozy for sleep.',
    promptEs: 'Es hora de dormir. ¡Ayúdame a ponerme cómoda!',
    icon: Moon,
    fastenerType: 'none',
  },
  school: {
    label: 'School Morning',
    labelEs: 'Mañana Escolar',
    sky: 'from-[#FFE7AC] via-[#FFF9EE] to-[#DDF1DB]',
    prompt: 'Time for school! Let’s get dressed and grab my pack.',
    promptEs: '¡Hora de ir a la escuela! Vamos a vestirnos.',
    icon: Backpack,
    fastenerType: 'none',
  },
  swimming: {
    label: 'Swimming',
    labelEs: 'Natación',
    sky: 'from-[#BDE8F9] via-[#E5F6FD] to-[#FFF9EE]',
    prompt: 'Splash time at the cove! Help me get ready to swim!',
    promptEs: '¡Hora de nadar! ¡Ayúdame a prepararme!',
    icon: Waves,
    fastenerType: 'none',
  },
  party: {
    label: 'Birthday Party',
    labelEs: 'Fiesta de Cumpleaños',
    sky: 'from-[#FCDFE8] via-[#FFF4DF] to-[#DDF1DB]',
    prompt: 'Hooray! We are going to a birthday party! Help me dress up!',
    promptEs: '¡Hurra! ¡Vamos a una fiesta de cumpleaños!',
    icon: PartyPopper,
    fastenerType: 'none',
  },
  cold: {
    label: 'Cold Weather',
    labelEs: 'Clima Frío',
    sky: 'from-[#D5E9F6] via-[#EEF5FA] to-[#E8F1EB]',
    prompt: 'It is chilly out! Help me put on warm clothes.',
    promptEs: '¡Hace frío afuera! Ayúdame a abrigarme.',
    icon: Snowflake,
    fastenerType: 'buttons',
  },
};

const SCENARIO_LIST: ScenarioId[] = ['rainy', 'snowy', 'sunny', 'windy', 'bedtime', 'school', 'swimming', 'party', 'cold'];

export default function DressUpGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = SCENARIO_LIST[scenarioIdx];
  const meta = SCENARIOS[scenario];
  const ScenarioIcon = meta.icon;

  // Daisy ALWAYS starts bare of weather-specific clothing!
  const [worn, setWorn] = useState<DaisyWornLayers>({});
  const [phase, setPhase] = useState<'dress' | 'fastener' | 'celebrate'>('dress');
  const [zipLevel, setZipLevel] = useState(0);
  const [buttonsDone, setButtonsDone] = useState<boolean[]>([false, false, false]);
  const [mood, setMood] = useState<DaisyMood>('lookingUp');
  const [gaze, setGaze] = useState<'center' | 'up' | 'left' | 'right'>('up');
  const [speech, setSpeech] = useState<string>(es ? meta.promptEs : meta.prompt);
  const [usedHint, setUsedHint] = useState(false);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [draggingItem, setDraggingItem] = useState<ClothingOption | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const roundStart = useRef(Date.now());

  const requiredForScenario = CLOTHING_OPTIONS.filter((o) => o.forScenarios.includes(scenario));
  const neededCount = config.difficulty === 'easy' ? 2 : Math.min(3, requiredForScenario.length);
  const neededSlots = requiredForScenario.slice(0, neededCount);

  // Build distractor pool scaled by difficulty (Beginner: 2-3 total, Standard: 6, Challenge: 8)
  const distractors = CLOTHING_OPTIONS.filter((o) => !o.forScenarios.includes(scenario));
  const maxChoices = config.difficulty === 'easy' ? 3 : config.difficulty === 'standard' ? 6 : 8;
  const visibleChoices = [
    ...neededSlots,
    ...distractors.slice(0, Math.max(1, maxChoices - neededSlots.length)),
  ];

  useEffect(() => {
    setWorn({});
    setPhase('dress');
    setZipLevel(0);
    setButtonsDone([false, false, false]);
    setUsedHint(false);
    setHadWrongAttempt(false);
    setMood('lookingUp');
    setGaze('up');
    const txt = es ? meta.promptEs : meta.prompt;
    setSpeech(txt);
    speakPrompt(txt, config.language, config.soundEnabled);
    roundStart.current = Date.now();
  }, [scenario, es, meta.prompt, meta.promptEs, config.language, config.soundEnabled]);

  const countWornMatches = (w: DaisyWornLayers) =>
    requiredForScenario.filter((opt) => w[opt.slot] === opt.value).length;

  const applyItem = (opt: ClothingOption) => {
    if (phase !== 'dress') return;
    const isAppropriate = opt.forScenarios.includes(scenario);

    if (isAppropriate) {
      if (worn[opt.slot] === opt.value) return;
      playChime('pop', config.soundEnabled);
      const outcome = computeTrialOutcome({
        showHints: config.showHints || usedHint,
        hadWrongAttemptInStep: hadWrongAttempt,
      });
      onTrial(
        outcome,
        Date.now() - roundStart.current,
        outcome === 'prompted' ? 'Visual hint' : outcome === 'retried' ? 'Retry after feedback' : undefined,
      );
      setUsedHint(false);
      setHadWrongAttempt(false);
      roundStart.current = Date.now();

      const nextWorn: DaisyWornLayers = { ...worn, [opt.slot]: opt.value as never };
      setWorn(nextWorn);
      setMood('happy');
      setGaze('center');
      const okMsg = es ? `¡Sí! ¡${opt.labelEs} puesto!` : `Yay! My ${opt.label} is on!`;
      setSpeech(okMsg);
      speakPrompt(okMsg, config.language, config.soundEnabled);

      if (countWornMatches(nextWorn) >= neededCount) {
        if (config.difficulty !== 'easy' && meta.fastenerType !== 'none' && (nextWorn.top === 'raincoat' || nextWorn.top === 'coat' || nextWorn.top === 'windbreaker')) {
          setPhase('fastener');
          const fMsg = meta.fastenerType === 'zipper'
            ? (es ? '¡Ahora sube el cierre hacia arriba!' : 'Now pull my zipper up!')
            : (es ? '¡Ahora abrocha los 3 botones!' : 'Now fasten all 3 buttons!');
          setSpeech(fMsg);
          speakPrompt(fMsg, config.language, config.soundEnabled);
        } else {
          triggerCelebrate();
        }
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - roundStart.current);
      setHadWrongAttempt(true);
      setMood('tryAgain');
      setGaze('center');
      const fb = es
        ? (opt.wrongReasonEs ?? `¡Buen intento! ¿Qué sirve para ${meta.labelEs.toLowerCase()}?`)
        : (opt.wrongReason ?? `Those ${opt.label.toLowerCase()} are great another day! What fits ${meta.label.toLowerCase()}?`);
      setSpeech(fb);
      speakPrompt(fb, config.language, config.soundEnabled);
      if (config.showHints) setUsedHint(true);
    }
  };

  const triggerCelebrate = () => {
    setPhase('celebrate');
    setMood('jumping');
    setGaze('center');
    playChime('celebrate', config.soundEnabled);
    const msg = scenario === 'rainy'
      ? (es ? '¡Lista! ¡A saltar en el charco!' : 'All dressed! Watch me splash in the puddle!')
      : (es ? '¡Fantástico! ¡Daisy está lista!' : 'Hooray! Daisy is ready for the adventure!');
    setSpeech(msg);
    speakPrompt(msg, config.language, config.soundEnabled);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingItem) return;
    setDragPos({ x: e.clientX, y: e.clientY });
    setMood('armsUp');
    setGaze('right');
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!draggingItem) return;
    const rect = dropZoneRef.current?.getBoundingClientRect();
    const droppedOnDaisy = rect
      ? e.clientX >= rect.left - 30 && e.clientX <= rect.right + 30 && e.clientY >= rect.top - 30 && e.clientY <= rect.bottom + 30
      : false;
    if (droppedOnDaisy) {
      applyItem(draggingItem);
    } else {
      setMood('idle');
      setGaze('center');
    }
    setDraggingItem(null);
    setDragPos(null);
  };

  const toggleButton = (idx: number) => {
    const next = buttonsDone.map((b, i) => (i === idx ? true : b));
    setButtonsDone(next);
    playChime('pop', config.soundEnabled);
    if (next.every(Boolean)) {
      const outcome = computeTrialOutcome({ showHints: config.showHints || usedHint, hadWrongAttemptInStep: false });
      onTrial(outcome, Date.now() - roundStart.current, outcome === 'prompted' ? 'Visual hint + button fasteners' : 'Button fasteners');
      triggerCelebrate();
    }
  };

  const handleZipChange = (val: number) => {
    setZipLevel(val);
    if (val >= 95 && phase === 'fastener') {
      setZipLevel(100);
      const outcome = computeTrialOutcome({ showHints: config.showHints || usedHint, hadWrongAttemptInStep: false });
      onTrial(outcome, Date.now() - roundStart.current, outcome === 'prompted' ? 'Visual hint + zipper fastener' : 'Zipper fastener');
      triggerCelebrate();
    }
  };

  const totalScenarios = config.difficulty === 'easy' ? 1 : config.difficulty === 'challenge' ? 3 : 2;
  const nextOrFinish = () => {
    if (scenarioIdx + 1 < totalScenarios) {
      setScenarioIdx((i) => i + 1);
    } else {
      onComplete(es ? '¡Daisy está vestida y lista para la aventura!' : 'Daisy dressed safely for every weather adventure!');
    }
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`rounded-[2rem] bg-gradient-to-b ${meta.sky} border-4 border-white shadow-float p-4 sm:p-6 space-y-4 relative overflow-hidden touch-none`}
    >
      <SparkleBurst active={phase === 'celebrate'} reduceMotion={config.reduceMotion} />

      {/* Animated Rain / Snow Atmosphere */}
      {scenario === 'rainy' && !config.reduceMotion && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          {[12, 24, 38, 52, 66, 78, 88].map((left, idx) => (
            <div
              key={left}
              style={{ left: `${left}%`, animationDelay: `${idx * 0.17}s` }}
              className="absolute top-0 w-0.5 h-6 rounded-full bg-sky-500/45 anim-rain"
            />
          ))}
        </div>
      )}
      {scenario === 'snowy' && !config.reduceMotion && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          {[10, 26, 44, 60, 74, 89].map((left, idx) => (
            <div
              key={left}
              style={{ left: `${left}%`, animationDelay: `${idx * 0.4}s` }}
              className="absolute top-0 w-2.5 h-2.5 rounded-full bg-white/90 shadow-sm anim-snow"
            />
          ))}
        </div>
      )}

      {/* Top Scenario Selector & Speech Bubble */}
      <div className="relative z-10 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 text-ivory px-3.5 py-1.5 text-xs font-extrabold shadow-sm">
            <ScenarioIcon className="w-4 h-4 text-honey-300" />
            {es ? meta.labelEs : meta.label}
          </span>
          <select
            aria-label="Choose dressing scenario"
            value={scenario}
            onChange={(e) => setScenarioIdx(SCENARIO_LIST.indexOf(e.target.value as ScenarioId))}
            className="input !w-auto !py-1.5 !px-3 text-xs font-bold bg-white/90 min-h-[44px]"
          >
            {SCENARIO_LIST.map((s) => (
              <option key={s} value={s}>{es ? SCENARIOS[s].labelEs : SCENARIOS[s].label}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => speakPrompt(speech, config.language, config.soundEnabled)}
          className="min-h-[44px] min-w-[44px] px-3 rounded-full bg-white/90 border border-cream-300 text-forest-700 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Volume2 className="w-4 h-4" /> {es ? 'Escuchar' : 'Hear Prompt'}
        </button>
      </div>

      <div className="relative z-10">
        <SpeechBubble speaker="Daisy the Dinosaur" text={speech} />
      </div>

      {/* Main Split Stage: Daisy Full-Body Drop Zone + Clothing Closet */}
      <div className="relative z-10 grid md:grid-cols-12 gap-5 items-center">
        {/* Daisy Stage with Lush Watercolor Backdrop */}
        <div
          ref={dropZoneRef}
          className={`md:col-span-5 rounded-3xl border-2 p-4 flex flex-col items-center justify-end min-h-[340px] relative overflow-hidden transition ${
            draggingItem ? 'border-honey-400 ring-4 ring-honey-300/40' : 'border-white/95'
          }`}
        >
          <img
            src={scenario === 'rainy' ? ART_ASSETS.rainyWoodlandBg : ART_ASSETS.childRiverMap}
            alt="DoodleRaft storybook environment"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white/75 via-white/25 to-transparent pointer-events-none" />

          {/* Rain Puddle under Daisy's feet */}
          {scenario === 'rainy' && (
            <div
              aria-hidden="true"
              className="absolute bottom-9 left-1/2 -translate-x-1/2 w-48 h-8 rounded-full bg-[#78C2E0]/75 border-2 border-white/90 z-0 shadow-sm pointer-events-none"
            />
          )}

          <DaisyFullBodyRig
            worn={worn}
            mood={mood}
            gaze={gaze}
            zipLevel={zipLevel}
            buttonsDone={buttonsDone}
            reduceMotion={config.reduceMotion}
            className="w-60 h-60 relative z-10"
          />

          <div className="mt-2 text-xs font-extrabold text-forest-800 bg-white/95 px-3.5 py-1 rounded-full border border-cream-300 shadow-sm relative z-10">
            {draggingItem
              ? (es ? '¡Suelta aquí sobre Daisy!' : 'Drop right onto Daisy!')
              : `${countWornMatches(worn)} / ${neededCount} ${es ? 'prendas listas' : 'items worn'}`}
          </div>
        </div>

        {/* Clothing Closet / Fastener Panel */}
        <div className="md:col-span-7 space-y-4">
          {phase === 'dress' && (
            <>
              <div className="text-xs font-bold text-forest-700 flex items-center gap-1.5">
                <Hand className="w-4 h-4 text-teal-600" />
                {es ? 'Arrastra o toca la ropa para vestir a Daisy:' : 'Drag onto Daisy or tap a clothing item:'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {visibleChoices.map((opt) => {
                  const isWorn = worn[opt.slot] === opt.value;
                  const hintGlow = config.showHints && opt.forScenarios.includes(scenario) && !isWorn;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onPointerDown={(e) => {
                        if (!isWorn) {
                          setDraggingItem(opt);
                          setDragPos({ x: e.clientX, y: e.clientY });
                        }
                      }}
                      onClick={() => applyItem(opt)}
                      disabled={isWorn}
                      className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 min-h-[108px] transition cursor-grab active:cursor-grabbing ${
                        isWorn
                          ? 'bg-sage border-teal-500 opacity-70'
                          : hintGlow
                            ? 'bg-honey-100 border-honey-400 shadow-soft'
                            : 'bg-white/95 border-cream-300 hover:border-teal-500 shadow-soft'
                      }`}
                    >
                      <GameArt id={opt.artId} size={48} />
                      <span className="text-xs font-extrabold text-forest-800 text-center">
                        {es ? opt.labelEs : opt.label}
                      </span>
                      {isWorn && <Check className="w-4 h-4 text-teal-600" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {phase === 'fastener' && (
            <div className="card p-5 space-y-4">
              <h3 className="font-display font-bold text-lg text-forest-800">
                {meta.fastenerType === 'zipper'
                  ? (es ? 'Sube el cierre del impermeable' : 'Pull the Zipper Up!')
                  : (es ? 'Abrocha los 3 botones' : 'Fasten All 3 Buttons!')}
              </h3>
              {meta.fastenerType === 'zipper' ? (
                <div className="space-y-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={zipLevel}
                    onChange={(e) => handleZipChange(Number(e.target.value))}
                    aria-label="Pull zipper upward"
                    className="w-full h-11 accent-forest-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-xs font-bold text-forest-600">
                    <span>{es ? 'Abierto (0%)' : 'Open (0%)'}</span>
                    <span>{zipLevel}%</span>
                    <span>{es ? 'Cerrado (100%)' : 'Zipped! (100%)'}</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 flex-wrap">
                  {buttonsDone.map((done, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleButton(idx)}
                      className={`min-h-[56px] px-5 rounded-2xl border-2 font-extrabold text-sm transition ${
                        done ? 'bg-sage border-teal-500 text-forest-800' : 'bg-honey-200 border-honey-400 text-forest-800'
                      }`}
                    >
                      {done ? `✓ Button ${idx + 1}` : `Fasten #${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {phase === 'celebrate' && (
            <div className="card p-5 space-y-3 text-center">
              <div className="font-display font-bold text-xl text-forest-800">
                {es ? '¡Outfit completo!' : 'Outfit Complete!'}
              </div>
              <p className="text-xs font-semibold text-forest-600">
                {es
                  ? 'Nota clínica: vestirse en pantalla enseña secuencia y vocabulario; la práctica física de cierres/botones se evalúa aparte.'
                  : 'Clinical note: Simulated dressing builds sequencing & vocabulary; therapist-led physical dressing is observed separately.'}
              </p>
              <button
                type="button"
                onClick={nextOrFinish}
                className="btn-honey px-6 py-3 min-h-[48px] text-sm mx-auto"
              >
                <Sparkles className="w-4 h-4" />
                {scenarioIdx + 1 < totalScenarios
                  ? (es ? 'Siguiente clima →' : 'Next Weather Adventure →')
                  : (es ? 'Terminar y guardar' : 'Complete & Save Trials')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Drag Ghost */}
      {draggingItem && dragPos && (
        <div
          aria-hidden="true"
          style={{ left: dragPos.x - 32, top: dragPos.y - 32 }}
          className="fixed z-50 pointer-events-none w-16 h-16 rounded-2xl bg-white/95 border-2 border-honey-400 shadow-float grid place-items-center"
        >
          <GameArt id={draggingItem.artId} size={46} />
        </div>
      )}
    </div>
  );
}
