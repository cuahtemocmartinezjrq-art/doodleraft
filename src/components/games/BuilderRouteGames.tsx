/* Dedicated Spatial, Construction & Route Games:
 * 1. RaftRouteGame (raft-route): Steer a raft along an illustrated river map following 1/2/3-step directions.
 * 2. DoodleRaftBuilderGame (builder): Blueprint construction game — place & rotate raft parts, then launch.
 * 3. TrailBuilderGame (trail-builder): Complete stepping-stone river patterns (AB/AAB/ABC/ABCD) and cross! */

import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCw, Check, Volume2, Compass } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { WorldScene } from '@/components/StorybookArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

/* ==================== 1. RAFT ROUTE (DIRECTIONAL MAP) ==================== */
interface RouteMission {
  instruction: string;
  instructionEs: string;
  start: [number, number];
  goal: [number, number];
  landmark: string;
}

const ROUTE_MISSIONS: Record<'easy' | 'standard' | 'challenge', RouteMission[]> = {
  easy: [
    { instruction: '1-Step: Go RIGHT to the Sunny Dock.', instructionEs: '1 paso: Ve a la DERECHA al muelle.', start: [0, 1], goal: [2, 1], landmark: 'Sunny Dock' },
    { instruction: '1-Step: Go UP to the Pine Cabin.', instructionEs: '1 paso: Sube a la cabaña.', start: [1, 2], goal: [1, 0], landmark: 'Pine Cabin' },
  ],
  standard: [
    { instruction: '2-Step: Go RIGHT past the bridge, then UP to the Cabin.', instructionEs: '2 pasos: Ve a la DERECHA y luego SUBE a la cabaña.', start: [0, 2], goal: [2, 0], landmark: 'Pine Cabin' },
    { instruction: '2-Step: Go DOWN to the Cove, then RIGHT to the Island.', instructionEs: '2 pasos: BAJA y luego ve a la DERECHA.', start: [0, 0], goal: [2, 2], landmark: 'Shell Island' },
  ],
  challenge: [
    { instruction: '3-Step: Go RIGHT, then DOWN, then RIGHT to the Lighthouse.', instructionEs: '3 pasos: DERECHA, ABAJO y DERECHA al faro.', start: [0, 0], goal: [3, 2], landmark: 'Lighthouse' },
    { instruction: '3-Step: Go UP, then LEFT, then UP to the Ranger Camp.', instructionEs: '3 pasos: SUBE, IZQUIERDA y SUBE al campamento.', start: [3, 2], goal: [1, 0], landmark: 'Ranger Camp' },
  ],
};

export function RaftRouteGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const missions = ROUTE_MISSIONS[config.difficulty] ?? ROUTE_MISSIONS.standard;
  const [idx, setIdx] = useState(0);
  const mission = missions[idx % missions.length];
  const [pos, setPos] = useState<[number, number]>(mission.start);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    setPos(mission.start);
    speakPrompt(es ? mission.instructionEs : mission.instruction, config.language, config.soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, config.difficulty]);

  const move = (dx: number, dy: number) => {
    const nx = Math.max(0, Math.min(3, pos[0] + dx));
    const ny = Math.max(0, Math.min(2, pos[1] + dy));
    if (nx === pos[0] && ny === pos[1]) return;
    playChime('tap', config.soundEnabled);
    setPos([nx, ny]);
    if (nx === mission.goal[0] && ny === mission.goal[1]) {
      playChime('success', config.soundEnabled);
      onTrial(config.showHints ? 'prompted' : 'independent', undefined, config.showHints ? 'Visual destination highlight' : undefined);
      setBurst(true);
      window.setTimeout(() => {
        setBurst(false);
        if (idx + 1 >= missions.length) {
          onComplete(`Raft Route (${config.difficulty}): navigated ${missions.length} multi-step routes`);
        } else {
          setIdx(idx + 1);
        }
      }, 500);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <AnimatedCharacter id="ollie" size="md" mood={burst ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
          <SpeechBubble speaker="Ollie" text={es ? mission.instructionEs : mission.instruction} />
        </div>
        <button onClick={() => speakPrompt(es ? mission.instructionEs : mission.instruction, config.language, true)} className="btn-secondary !py-2 !px-3 min-h-[44px] text-xs">
          <Volume2 className="w-4 h-4" /> {es ? 'Repetir' : 'Repeat'}
        </button>
      </div>

      {/* Interactive 4x3 River Map */}
      <div className="relative rounded-2xl overflow-hidden border border-cream-300 p-4 bg-sky-100/40">
        <WorldScene theme="river" className="absolute inset-0 opacity-60" />
        <div className="relative z-10 grid grid-cols-4 gap-2 max-w-lg mx-auto">
          {[0, 1, 2].map((y) =>
            [0, 1, 2, 3].map((x) => {
              const isRaft = pos[0] === x && pos[1] === y;
              const isGoal = mission.goal[0] === x && mission.goal[1] === y;
              return (
                <div
                  key={`${x}-${y}`}
                  className={`h-16 sm:h-20 rounded-xl border-2 flex flex-col items-center justify-center text-[11px] font-bold transition ${
                    isRaft
                      ? 'bg-honey-200 border-forest-700 shadow-card'
                      : isGoal && config.showHints
                        ? 'bg-sage border-teal-500 ring-2 ring-honey-300'
                        : isGoal
                          ? 'bg-white/90 border-cream-300'
                          : 'bg-white/65 border-white/80'
                  }`}
                >
                  {isRaft ? (
                    <span className="text-forest-700 font-extrabold flex items-center gap-1">
                      <Compass className="w-4 h-4 text-teal-500" /> Raft
                    </span>
                  ) : isGoal ? (
                    <span className="text-forest-700 text-center px-1">{mission.landmark}</span>
                  ) : (
                    <span className="text-forest-400">·</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Large Directional Controls */}
      <div className="flex flex-col items-center gap-2">
        <button onClick={() => move(0, -1)} aria-label="Move Up" className="btn-secondary min-h-[48px] min-w-[64px]"><ArrowUp className="w-5 h-5" /></button>
        <div className="flex gap-3">
          <button onClick={() => move(-1, 0)} aria-label="Move Left" className="btn-secondary min-h-[48px] min-w-[64px]"><ArrowLeft className="w-5 h-5" /></button>
          <button onClick={() => move(0, 1)} aria-label="Move Down" className="btn-secondary min-h-[48px] min-w-[64px]"><ArrowDown className="w-5 h-5" /></button>
          <button onClick={() => move(1, 0)} aria-label="Move Right" className="btn-secondary min-h-[48px] min-w-[64px]"><ArrowRight className="w-5 h-5" /></button>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. DOODLERAFT BUILDER (BLUEPRINT CONSTRUCTION) ==================== */
interface RaftPart {
  id: string;
  label: string;
  targetRotation: number;
}

const RAFT_PARTS: RaftPart[] = [
  { id: 'logs', label: 'Base Logs', targetRotation: 0 },
  { id: 'deck', label: 'Deck Plank', targetRotation: 0 },
  { id: 'mast', label: 'Center Mast', targetRotation: 0 },
  { id: 'sail', label: 'Triangle Sail', targetRotation: 90 },
  { id: 'paddle', label: 'River Paddle', targetRotation: 0 },
];

export function DoodleRaftBuilderGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const partCount = config.difficulty === 'easy' ? 3 : config.difficulty === 'challenge' ? 5 : 4;
  const parts = RAFT_PARTS.slice(0, partCount);
  const [placed, setPlaced] = useState<string[]>([]);
  const [rotations, setRotations] = useState<Record<string, number>>({ sail: 0, mast: 0 });
  const [launched, setLaunched] = useState(false);

  const placePart = (p: RaftPart) => {
    if (placed.includes(p.id)) return;
    playChime('pop', config.soundEnabled);
    onTrial(config.showHints ? 'prompted' : 'independent');
    setPlaced([...placed, p.id]);
  };

  const rotateSail = () => {
    playChime('tap', config.soundEnabled);
    setRotations((r) => ({ ...r, sail: ((r.sail ?? 0) + 90) % 360 }));
  };

  const allPlaced = placed.length >= parts.length;

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <AnimatedCharacter id="finn" size="md" mood={launched ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
          <SpeechBubble
            speaker="Finn"
            text={allPlaced ? (es ? '¡Balsa lista! ¡Toca Botar al Río!' : 'Raft built! Tap Launch Raft!') : (es ? 'Coloca las piezas en el plano.' : 'Tap each raft piece to snap it onto the blueprint!')}
          />
        </div>
        <button onClick={rotateSail} className="btn-secondary !py-2 !px-3 min-h-[44px] text-xs">
          <RotateCw className="w-4 h-4" /> Rotate Sail ({rotations.sail ?? 0}°)
        </button>
      </div>

      {/* Blueprint Stage */}
      <div className="rounded-2xl bg-sky-100/50 border-2 border-dashed border-teal-500/50 p-6 flex flex-col items-center justify-center min-h-[220px] gap-3">
        <svg viewBox="0 0 260 150" className={`w-64 h-36 transition-transform duration-500 ${launched ? 'translate-x-6 -translate-y-1' : ''}`}>
          <path d="M10 128 Q65 118 130 128 T250 128" fill="none" stroke="#5DA6C8" strokeWidth="4" strokeLinecap="round" />
          {placed.includes('logs') && <rect x="55" y="102" width="150" height="18" rx="8" fill="#9C7355" stroke="#173C35" strokeWidth="2.5" />}
          {placed.includes('deck') && <rect x="65" y="90" width="130" height="14" rx="5" fill="#F2C56B" stroke="#173C35" strokeWidth="2.2" />}
          {placed.includes('mast') && <line x1="130" y1="22" x2="130" y2="90" stroke="#173C35" strokeWidth="4" strokeLinecap="round" />}
          {placed.includes('sail') && (
            <polygon
              points="133,24 195,78 133,78"
              fill="#CB785F"
              stroke="#173C35"
              strokeWidth="2.2"
              transform={`rotate(${rotations.sail ?? 0} 150 60)`}
            />
          )}
          {placed.includes('paddle') && <line x1="40" y1="88" x2="88" y2="122" stroke="#267B70" strokeWidth="4" strokeLinecap="round" />}
        </svg>

        {allPlaced && (
          <button
            onClick={() => {
              setLaunched(true);
              playChime('celebrate', config.soundEnabled);
              window.setTimeout(() => onComplete(`DoodleRaft Builder: assembled ${parts.length} parts & launched raft`), 550);
            }}
            className="btn-primary px-6 py-2.5 min-h-[44px]"
          >
            <Check className="w-4 h-4" /> {es ? 'Botar al Río' : 'Launch Raft!'}
          </button>
        )}
      </div>

      {/* Part Tray */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {parts.map((p) => {
          const isDone = placed.includes(p.id);
          return (
            <button
              key={p.id}
              onClick={() => placePart(p)}
              disabled={isDone}
              className={`px-4 py-2.5 rounded-xl border-2 text-xs font-bold min-h-[44px] transition ${
                isDone ? 'bg-sage border-teal-500 text-forest-700 opacity-60' : 'bg-cream-50 border-cream-300 hover:border-teal-500 text-forest-700'
              }`}
            >
              {isDone ? '✓ ' : '+ '}
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 3. TRAIL BUILDER (STEPPING-STONE PATTERNS) ==================== */
const PATTERNS = {
  easy: { seq: ['●', '▲', '●', '▲', '●'], answer: '▲', opts: ['▲', '●'] },
  standard: { seq: ['●', '●', '▲', '●', '●'], answer: '▲', opts: ['▲', '●', '■'] },
  challenge: { seq: ['●', '▲', '■', '●', '▲'], answer: '■', opts: ['■', '●', '▲', '★'] },
};

export function TrailBuilderGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const round = PATTERNS[config.difficulty] ?? PATTERNS.standard;
  const [crossed, setCrossed] = useState(false);
  const [feedback, setFeedback] = useState('');

  const pickStone = (s: string) => {
    if (s === round.answer) {
      playChime('celebrate', config.soundEnabled);
      onTrial(config.showHints ? 'prompted' : 'independent');
      setCrossed(true);
      setFeedback(es ? '¡Pip cruzó el puente!' : 'Pip hopped across the river trail!');
      window.setTimeout(() => onComplete(`Trail Builder (${config.difficulty}): completed stepping-stone pattern`), 700);
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
      setFeedback(es ? 'Mira el patrón de piedras e intenta otra vez.' : 'Check the stone pattern and try another stone!');
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-cream-300 shadow-card p-5 sm:p-7 space-y-5 text-center">
      <div className="flex items-center justify-center gap-3">
        <div className={`transition-transform duration-700 ${crossed ? 'translate-x-12' : ''}`}>
          <AnimatedCharacter id="pip" size="md" mood={crossed ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
        </div>
        <SpeechBubble speaker="Pip" text={es ? 'Completa la piedra que falta para cruzar.' : 'Place the missing stepping stone so I can cross!'} />
      </div>

      <div className="rounded-2xl bg-sky-100/50 border border-sky-200 p-5 flex items-center justify-center gap-2.5 flex-wrap">
        {round.seq.map((s, i) => (
          <span key={i} className="w-12 h-12 rounded-full bg-cream-200 border-2 border-forest-700 text-forest-700 font-bold text-xl grid place-items-center">
            {s}
          </span>
        ))}
        <span className="w-12 h-12 rounded-full bg-honey-100 border-2 border-dashed border-teal-500 text-forest-700 font-bold text-xl grid place-items-center">
          {crossed ? round.answer : '?'}
        </span>
      </div>

      <div className="flex justify-center gap-3 flex-wrap">
        {round.opts.map((opt) => (
          <button
            key={opt}
            onClick={() => pickStone(opt)}
            className={`w-16 h-16 rounded-2xl border-2 font-bold text-2xl transition hover:border-teal-500 ${
              config.showHints && opt === round.answer ? 'bg-honey-100 border-honey-300' : 'bg-cream-50 border-cream-300'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {feedback && <p className="text-xs font-bold text-forest-700">{feedback}</p>}
    </div>
  );
}
