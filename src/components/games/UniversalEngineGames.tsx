/* Reusable therapeutic game engines powering:
 *   - Treasure Sort (sorting)
 *   - Friendship Island & Safety Town (social — multiple valid respectful choices!)
 *   - Trail Builder & DoodleRaft Builder (patterns)
 *   - Speech Safari & Raft Route (speech — custom word lists, sound hunts, WH, following directions)
 *   - Memory Lagoon (memory — flip & match pairs)
 */

import { useMemo, useRef, useState } from 'react';
import { Check, Sparkles, Volume2, RotateCw } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { pickLine, playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

/* ---------- 1. Treasure Sort ---------- */
const SORT_ITEMS = [
  { emoji: '🍎', label: 'Apple', labelEs: 'Manzana', bin: 'food' },
  { emoji: '🥕', label: 'Carrot', labelEs: 'Zanahoria', bin: 'food' },
  { emoji: '🐶', label: 'Dog', labelEs: 'Perro', bin: 'animals' },
  { emoji: '🐸', label: 'Frog', labelEs: 'Rana', bin: 'animals' },
  { emoji: '🚗', label: 'Car', labelEs: 'Coche', bin: 'vehicles' },
  { emoji: '🚌', label: 'Bus', labelEs: 'Autobús', bin: 'vehicles' },
];

export function SortingGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const items = SORT_ITEMS.slice(0, config.difficulty === 'easy' ? 4 : 6);
  const current = items[idx];
  const bins = [
    { id: 'food', label: es ? 'Comida' : 'Food', emoji: '🍽️' },
    { id: 'animals', label: es ? 'Animales' : 'Animals', emoji: '🐾' },
    { id: 'vehicles', label: es ? 'Vehículos' : 'Vehicles', emoji: '🛣️' },
  ].slice(0, config.choices === 2 ? 2 : 3);
  const startRef = useRef(Date.now());

  if (!current) return null;

  const pick = (binId: string) => {
    if (binId === current.bin) {
      playChime('success', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current);
      setFeedback(es ? '¡Correcto!' : 'Nice sorting!');
      if (idx + 1 >= items.length) {
        setTimeout(() => onComplete(`Sorted ${items.length} treasure items`), config.reduceMotion ? 150 : 500);
      } else {
        setTimeout(() => {
          setIdx((i) => i + 1);
          setFeedback(null);
          startRef.current = Date.now();
        }, config.reduceMotion ? 150 : 450);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - startRef.current);
      setFeedback(es ? '¡Prueba otra caja!' : 'Good try — which group does it belong to?');
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-sky-100 via-cream-50 to-mint-50 p-6 sm:p-8 border-2 border-sky-200 shadow-card text-center space-y-6">
      <div className="flex items-center justify-center gap-3">
        <AnimatedCharacter id="willow" size="md" mood="happy" reduceMotion={config.reduceMotion} />
        <div className="text-left">
          <h3 className="font-display font-extrabold text-xl text-forest-800">{es ? 'Clasificar Tesoros' : 'Treasure Sort'}</h3>
          <p className="text-xs font-semibold text-forest-500">{idx + 1}/{items.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 border-2 border-cream-300 shadow-soft inline-flex flex-col items-center gap-2 min-w-[200px]">
        <span className="text-7xl">{current.emoji}</span>
        <span className="font-display font-extrabold text-lg text-forest-800">{es ? current.labelEs : current.label}</span>
      </div>

      <div className={`grid ${bins.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-3 max-w-xl mx-auto`}>
        {bins.map((b) => (
          <button
            key={b.id}
            onClick={() => pick(b.id)}
            className={`rounded-2xl p-5 border-2 font-display font-extrabold text-forest-800 transition hover:-translate-y-0.5 shadow-soft flex flex-col items-center gap-1.5 ${
              config.showHints && b.id === current.bin
                ? 'bg-honey-100 border-honey-400'
                : 'bg-white border-cream-300 hover:border-forest-600'
            }`}
          >
            <span className="text-3xl">{b.emoji}</span>
            <span className="text-sm">{b.label}</span>
          </button>
        ))}
      </div>
      {feedback && <p className="text-sm font-bold text-forest-700">{feedback}</p>}
    </div>
  );
}

/* ---------- 2. Friendship Island & Safety Town ---------- */
interface SocialScenario {
  prompt: string;
  promptEs: string;
  emoji: string;
  choices: { label: string; labelEs: string; ok: boolean; note: string; noteEs: string }[];
}

const FRIENDSHIP_SCENARIOS: SocialScenario[] = [
  {
    prompt: 'The room feels too loud and you need a break. What can you do?',
    promptEs: 'El lugar está muy ruidoso y necesitas descansar. ¿Qué puedes hacer?',
    emoji: '🎧',
    choices: [
      { label: 'Show a break card', labelEs: 'Mostrar tarjeta de descanso', ok: true, note: 'Visual self-advocacy is a wonderful choice!', noteEs: '¡Pedir descanso visualmente es excelente!' },
      { label: 'Say "I need quiet time"', labelEs: 'Decir "Necesito calma"', ok: true, note: 'Using your own words to set a boundary works great!', noteEs: '¡Usar tus palabras es una gran opción!' },
      { label: 'Cover ears and step aside', labelEs: 'Tapar oídos y alejarse', ok: true, note: 'Protecting your sensory comfort is okay!', noteEs: '¡Cuidar tu comodidad está muy bien!' },
    ],
  },
  {
    prompt: 'A friend wants the toy you are still using. What are respectful choices?',
    promptEs: 'Un amigo quiere el juguete que usas. ¿Qué opciones respetuosas tienes?',
    emoji: '🧸',
    choices: [
      { label: 'Say "My turn, then yours"', labelEs: 'Decir "Mi turno y luego tú"', ok: true, note: 'Clear turn-taking respects both of you.', noteEs: '¡Turnarse respeta a los dos!' },
      { label: 'Offer a different toy', labelEs: 'Ofrecer otro juguete', ok: true, note: 'Sharing alternatives keeps play friendly.', noteEs: '¡Ofrecer otra opción ayuda!' },
      { label: 'Ask a grown-up to help timer', labelEs: 'Pedir un temporizador', ok: true, note: 'Asking for support helps everyone feel heard.', noteEs: '¡Pedir apoyo es válido!' },
    ],
  },
];

const SAFETY_SCENARIOS: SocialScenario[] = [
  {
    prompt: 'You see a bright red STOP sign at the crosswalk. What should you do?',
    promptEs: 'Ves una señal roja de ALTO en el cruce. ¿Qué debes hacer?',
    emoji: '🛑',
    choices: [
      { label: 'Stop and look both ways', labelEs: 'Parar y mirar a ambos lados', ok: true, note: 'Stopping and checking keeps us safe.', noteEs: '¡Parar y mirar nos mantiene seguros!' },
      { label: 'Hold a grown-up’s hand', labelEs: 'Tomar la mano de un adulto', ok: true, note: 'Crossing with a trusted adult is great.', noteEs: '¡Cruzar con un adulto es muy seguro!' },
      { label: 'Run straight across', labelEs: 'Cruzar corriendo', ok: false, note: 'Let’s pause first and look for cars.', noteEs: 'Mejor parar primero y revisar.' },
    ],
  },
  {
    prompt: 'You find an open bottle of cleaner under the sink. What is safest?',
    promptEs: 'Encuentras una botella abierta bajo el fregadero. ¿Qué es más seguro?',
    emoji: '🧴',
    choices: [
      { label: 'Leave it & tell a grown-up', labelEs: 'Dejarla y avisar a un adulto', ok: true, note: 'Great safety decision!', noteEs: '¡Excelente decisión de seguridad!' },
      { label: 'Taste or smell it', labelEs: 'Probarla o olerla', ok: false, note: 'Cleaning bottles are unsafe to touch or taste.', noteEs: 'Los productos de limpieza son peligrosos.' },
    ],
  },
];

export function SocialScenarioGame({ config, variant = 'friendship', onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const scenarios = variant === 'safety' ? SAFETY_SCENARIOS : FRIENDSHIP_SCENARIOS;
  const [idx, setIdx] = useState(0);
  const [reply, setReply] = useState<{ text: string; ok: boolean } | null>(null);
  const current = scenarios[idx];

  const choose = (c: SocialScenario['choices'][number]) => {
    if (c.ok) {
      playChime('success', config.soundEnabled);
      onTrial('independent', undefined, variant === 'safety' ? 'Safe decision' : 'Self-advocacy choice');
      setReply({ text: es ? c.noteEs : c.note, ok: true });
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setReply({ text: es ? c.noteEs : c.note, ok: false });
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-coral-50 via-cream-50 to-honey-50 p-6 sm:p-8 border-2 border-coral-200 shadow-card space-y-6">
      <div className="flex items-center gap-4">
        <AnimatedCharacter
          id={variant === 'safety' ? 'toby' : 'benny'}
          size="md"
          mood="happy"
          reduceMotion={config.reduceMotion}
        />
        <div>
          <h3 className="font-display font-extrabold text-xl text-forest-800">
            {variant === 'safety' ? (es ? 'Ciudad Segura' : 'Safety Town') : (es ? 'Isla Amistad' : 'Friendship Island')}
          </h3>
          <p className="text-xs font-semibold text-forest-500">
            {variant === 'safety'
              ? (es ? 'Escoge una decisión segura.' : 'Pick a safe everyday choice.')
              : (es ? '¡Todas estas opciones respetuosas son válidas!' : 'Multiple respectful responses are celebrated — choose what fits you!')}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft text-center space-y-5">
        <div className="text-5xl">{current.emoji}</div>
        <p className="font-display font-extrabold text-lg text-forest-800 max-w-xl mx-auto">
          {es ? current.promptEs : current.prompt}
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          {current.choices.map((c) => (
            <button
              key={c.label}
              onClick={() => choose(c)}
              className="rounded-2xl p-4 border-2 border-cream-300 bg-cream-50 hover:border-forest-600 font-bold text-sm text-forest-800 transition"
            >
              {es ? c.labelEs : c.label}
            </button>
          ))}
        </div>
        {reply && (
          <div className={`rounded-2xl p-3 text-sm font-bold ${reply.ok ? 'bg-mint-100 text-forest-800' : 'bg-honey-100 text-forest-800'}`}>
            {reply.text}
          </div>
        )}
        {reply?.ok && (
          <button
            onClick={() => {
              if (idx + 1 >= scenarios.length) {
                onComplete(`Completed ${scenarios.length} ${variant} scenarios`);
              } else {
                setIdx((i) => i + 1);
                setReply(null);
              }
            }}
            className="btn-primary"
          >
            {idx + 1 >= scenarios.length ? (es ? 'Terminar' : 'Finish Adventure') : (es ? 'Siguiente escena →' : 'Next Scenario →')}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- 3. Trail Builder & DoodleRaft Builder (Patterns) ---------- */
const PATTERN_SETS = [
  { seq: ['🪨', '🌿', '🪨', '🌿'], answer: '🪨', opts: ['🪨', '🌿', '🌸'] },
  { seq: ['🔵', '🔵', '🟡', '🔵', '🔵'], answer: '🟡', opts: ['🔵', '🟡', '🔴'] },
  { seq: ['🪵', '🌊', '⭐', '🪵', '🌊'], answer: '⭐', opts: ['🪵', '🌊', '⭐'] },
];

export function PatternBuilderGame({ config, variant = 'patterns', onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const round = PATTERN_SETS[idx % PATTERN_SETS.length];
  const total = config.difficulty === 'easy' ? 2 : 3;

  const choose = (emoji: string) => {
    if (emoji === round.answer) {
      playChime('success', config.soundEnabled);
      onTrial('independent');
      if (idx + 1 >= total) {
        onComplete(`Completed ${total} ${variant === 'build' ? 'blueprint' : 'trail pattern'} puzzles`);
      } else {
        setIdx((i) => i + 1);
        setFeedback(es ? '¡Excelente patrón!' : 'Awesome pattern!');
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setFeedback(es ? 'Mira la secuencia otra vez.' : 'Look at the repeating pieces and try again!');
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-mint-100 via-cream-50 to-honey-50 p-6 sm:p-8 border-2 border-mint-300 shadow-card text-center space-y-6">
      <div className="flex items-center justify-center gap-3">
        <AnimatedCharacter id="pip" size="md" mood="happy" reduceMotion={config.reduceMotion} />
        <div className="text-left">
          <h3 className="font-display font-extrabold text-xl text-forest-800">
            {variant === 'build' ? (es ? 'Taller DoodleRaft' : 'DoodleRaft Builder') : (es ? 'Constructor de Senderos' : 'Trail Builder')}
          </h3>
          <p className="text-xs font-semibold text-forest-500">{es ? '¿Qué pieza sigue?' : 'Which piece completes the pattern?'}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border-2 border-cream-300 shadow-soft flex items-center justify-center gap-3 flex-wrap text-4xl">
        {round.seq.map((s, i) => <span key={i}>{s}</span>)}
        <span className="px-3 py-1 rounded-2xl border-2 border-dashed border-forest-500 bg-honey-100 text-2xl font-black text-forest-700">?</span>
      </div>

      <div className="flex justify-center gap-4 flex-wrap">
        {round.opts.map((em) => (
          <button
            key={em}
            onClick={() => choose(em)}
            className="w-24 h-24 rounded-3xl bg-white border-2 border-cream-300 hover:border-forest-700 shadow-soft text-5xl transition hover:scale-105"
          >
            {em}
          </button>
        ))}
      </div>
      {feedback && <p className="text-sm font-bold text-forest-700">{feedback}</p>}
    </div>
  );
}

/* ---------- 4. Speech Safari & Raft Route ---------- */
const SPEECH_ROUNDS = [
  { prompt: 'Which word starts with the /s/ sound?', promptEs: '¿Qué palabra empieza con /s/?', opts: [{ emoji: '☀️', label: 'Sun / Sol', ok: true }, { emoji: '🐻', label: 'Bear / Oso', ok: false }, { emoji: '🍎', label: 'Apple', ok: false }] },
  { prompt: 'Which one do we wear when it rains?', promptEs: '¿Qué usamos cuando llueve?', opts: [{ emoji: '🧥', label: 'Raincoat', ok: true }, { emoji: '🍦', label: 'Ice cream', ok: false }, { emoji: '🚲', label: 'Bike', ok: false }] },
  { prompt: 'Follow directions: tap the animal that hops!', promptEs: 'Toca al animal que salta:', opts: [{ emoji: '🐸', label: 'Frog / Rana', ok: true }, { emoji: '🚗', label: 'Car / Coche', ok: false }, { emoji: '🌙', label: 'Moon / Luna', ok: false }] },
];

export function SpeechSafariGame({ config, variant = 'sound-hunt', onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [customWordInput, setCustomWordInput] = useState((config.customWords ?? []).join(', '));
  const [idx, setIdx] = useState(0);
  const [doneCustom, setDoneCustom] = useState<string[]>([]);
  const [burst, setBurst] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [spinPrize, setSpinPrize] = useState<string | null>(null);
  const [speech, setSpeech] = useState(
    es ? '¡Gira la ruleta y responde juntos!' : 'Spin the river wheel and say your target!'
  );

  const customWords = useMemo(
    () => customWordInput.split(',').map((w) => w.trim()).filter(Boolean),
    [customWordInput]
  );

  const round = SPEECH_ROUNDS[idx % SPEECH_ROUNDS.length];

  const spinWheel = () => {
    playChime('pop', config.soundEnabled);
    const delta = 360 + Math.floor(Math.random() * 360);
    setSpinAngle((a) => a + delta);
    const prizes = es
      ? ['⭐ ¡Punto estrella!', '🦕 ¡Salto de dino!', '🌊 ¡Ola feliz!', '🎉 ¡Doble turno!']
      : ['⭐ Star Bonus!', '🦕 Dino Hop!', '🌊 River Splash!', '🎉 High Five!'];
    setSpinPrize(pickLine(prizes));
  };

  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-mint-50 via-cream-50 to-sky-100 p-6 sm:p-8 border-4 border-white shadow-float space-y-5">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <AnimatedCharacter
            id={config.theme === 'dinosaurs' ? 'daisy' : 'luna'}
            size="md"
            mood={burst ? 'cheering' : 'happy'}
            reduceMotion={config.reduceMotion}
          />
          <SpeechBubble speaker={config.theme === 'dinosaurs' ? 'Daisy' : 'Luna'} text={speech} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => speakPrompt(es ? round.promptEs : round.prompt, config.language, true)} className="btn-secondary !py-1.5 !px-3 text-xs rounded-full">
            <Volume2 className="w-3.5 h-3.5" /> {es ? 'Escuchar' : 'Hear Prompt'}
          </button>
          <button onClick={spinWheel} className="btn-honey !py-1.5 !px-3.5 text-xs rounded-full">
            <RotateCw className="w-3.5 h-3.5 transition-transform duration-500" style={{ transform: `rotate(${spinAngle}deg)` }} />
            {es ? 'Girar ruleta' : 'Spin Wheel!'}
          </button>
        </div>
      </div>

      {spinPrize && (
        <div className="rounded-2xl bg-honey-100 border border-honey-300 px-4 py-2 text-center font-display font-extrabold text-sm text-forest-800 animate-pop-in">
          {spinPrize}
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 border-2 border-cream-300 shadow-soft text-center space-y-4">
        <p className="font-display font-extrabold text-xl text-forest-800">
          {es ? round.promptEs : round.prompt}
        </p>
        <div className={`grid ${config.choices === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-3 max-w-xl mx-auto`}>
          {round.opts.slice(0, config.choices === 2 ? 2 : 3).map((o) => (
            <button
              key={o.label}
              onClick={() => {
                if (o.ok) {
                  setBurst(true);
                  playChime('success', config.soundEnabled);
                  const line = es
                    ? pickLine(['¡Excelente!', '¡Muy bien dicho!'])
                    : pickLine(['Way to go!', 'Super sound!', 'Awesome talking!']);
                  setSpeech(line);
                  speakPrompt(line, config.language, config.soundEnabled);
                  onTrial('independent', undefined, 'Clinician-confirmed target');
                  setTimeout(() => {
                    setBurst(false);
                    if (idx + 1 >= SPEECH_ROUNDS.length) {
                      onComplete(`${variant === 'following-directions' ? 'Raft Route' : 'Speech Safari'} prompts completed`);
                    } else {
                      setIdx((i) => i + 1);
                    }
                  }, config.reduceMotion ? 150 : 550);
                } else {
                  playChime('tryAgain', config.soundEnabled);
                  setSpeech(es ? '¡Buen intento! Escucha otra vez.' : 'Good try! Let’s listen once more.');
                  onTrial('incorrect');
                }
              }}
              className="rounded-3xl p-5 border-2 border-cream-300 bg-cream-50 hover:border-forest-600 hover:-translate-y-0.5 transition active:scale-95 flex flex-col items-center gap-2 font-bold text-forest-800 shadow-soft"
            >
              <span className="text-5xl">{o.emoji}</span>
              <span className="text-sm">{o.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom therapist word targets */}
      <div className="bg-white/95 rounded-2xl p-4 border border-cream-300 space-y-2.5">
        <label className="label !mb-0" htmlFor="custom-speech-words">
          {es ? 'Palabras personalizadas del terapeuta (opcional)' : 'Custom therapist target words (comma-separated)'}
        </label>
        <input
          id="custom-speech-words"
          className="input text-xs"
          placeholder="sun, snake, star, spoon"
          value={customWordInput}
          onChange={(e) => setCustomWordInput(e.target.value)}
        />
        {customWords.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {customWords.map((word) => {
              const checked = doneCustom.includes(word);
              return (
                <button
                  key={word}
                  onClick={() => {
                    if (!checked) {
                      setDoneCustom([...doneCustom, word]);
                      playChime('pop', config.soundEnabled);
                      onTrial('independent', undefined, `Custom target: ${word}`);
                    }
                  }}
                  className={`chip ${checked ? 'bg-mint-300 border-forest-700 text-forest-900' : ''}`}
                >
                  {checked && <Check className="w-3 h-3" />} {word}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 5. Memory Lagoon ---------- */
const MEMORY_ART_IDS = ['dino', 'star', 'apple', 'berries', 'banana', 'cheese'];

export function MemoryLagoonGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const pairCount = config.difficulty === 'easy' ? 3 : config.difficulty === 'challenge' ? 6 : 4;
  const deck = useMemo(() => {
    const pick = MEMORY_ART_IDS.slice(0, pairCount);
    const doubled = [...pick, ...pick].map((artId, idx) => ({ id: idx, artId }));
    for (let i = doubled.length - 1; i > 0; i--) {
      const j = (i * 5 + 3) % (i + 1);
      [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
    }
    return doubled;
  }, [pairCount]);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);

  const flip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;
    playChime('tap', config.soundEnabled);
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      const [a, b] = next;
      if (deck[a].artId === deck[b].artId) {
        playChime('success', config.soundEnabled);
        onTrial('independent');
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === deck.length) {
          setTimeout(() => onComplete(`Memory Lagoon: matched all ${pairCount} pairs`), 450);
        }
      } else {
        onTrial('incorrect');
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const matchedArtIds = Array.from(new Set(matched.map((idx) => deck[idx].artId)));

  return (
    <div className="rounded-3xl bg-gradient-to-b from-sky-100 via-cream-50 to-mint-100 p-6 sm:p-8 border-2 border-sky-200 shadow-card space-y-5 text-center">
      <div className="flex items-center justify-center gap-3">
        <Sparkles className="w-6 h-6 text-honey-500" />
        <h3 className="font-display font-extrabold text-xl text-forest-800">
          {es ? 'Laguna de Memoria' : 'Memory Lagoon'}
        </h3>
        <span className="badge bg-white text-forest-700">{matched.length / 2}/{pairCount}</span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
        {deck.map((card, i) => {
          const shown = flipped.includes(i) || matched.includes(i);
          return (
            <button
              key={card.id}
              onClick={() => flip(i)}
              aria-label={shown ? card.artId : `Closed shell ${i + 1}`}
              className={`aspect-square rounded-2xl border-2 font-bold transition-all shadow-soft grid place-items-center ${
                matched.includes(i)
                  ? 'bg-mint-200 border-mint-500'
                  : shown
                    ? 'bg-white border-forest-600'
                    : 'bg-forest-700 border-forest-800 text-mint-200 hover:bg-forest-600'
              }`}
            >
              {shown ? <GameArt id={card.artId} size={44} /> : <span className="text-xl">✦</span>}
            </button>
          );
        })}
      </div>

      {matchedArtIds.length > 0 && (
        <div className="rounded-2xl bg-sky-100/80 border border-sky-200 p-3 max-w-lg mx-auto">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-forest-600 mb-2">
            {es ? 'En la Laguna:' : 'Lagoon Friends Found:'}
          </div>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {matchedArtIds.map((artId) => (
              <div key={artId} className={`p-1.5 rounded-full bg-white/90 shadow-sm ${config.reduceMotion ? '' : 'animate-dr-float'}`}>
                <GameArt id={artId} size={32} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
