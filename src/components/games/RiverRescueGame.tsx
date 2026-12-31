/* Flagship Game 5: River Rescue (Visual Scanning & Figure-Ground)
 * Adjustable visual clutter, target size, theme (river, dinosaurs, ocean, space, garden),
 * target count, and optional timer. Never punishes wrong taps. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Check, Volume2 } from 'lucide-react';
import { PipFrog } from '@/components/Mascots';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { pickLine, playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';
import type { ThemeId } from '@/lib/gameCatalog';

const THEME_ITEMS: Record<ThemeId, { target: { emoji: string; label: string; labelEs: string }; distractors: string[]; bg: string }> = {
  river: { target: { emoji: '⭐', label: 'Golden Stars', labelEs: 'Estrellas Doradas' }, distractors: ['🍃', '🪨', '🐟', '🌸', '💧', '🍄', '🪵'], bg: 'from-mint-100 via-sky-100 to-cream-100' },
  dinosaurs: { target: { emoji: '🦕', label: 'Little Dinos', labelEs: 'Dinosaurios' }, distractors: ['🌿', '🪨', '🌋', '🥚', '🦴', '🌴', '🍃'], bg: 'from-mint-100 via-honey-100 to-cream-100' },
  ocean: { target: { emoji: '🐚', label: 'Magic Shells', labelEs: 'Conchas Mágicas' }, distractors: ['🐠', '🫧', '🦀', '🌿', '⭐', '🪨', '🐙'], bg: 'from-sky-200 via-sky-100 to-mint-100' },
  space: { target: { emoji: '🚀', label: 'Tiny Rockets', labelEs: 'Cohetes' }, distractors: ['🪐', '🌙', '☄️', '✨', '🌟', '🛸', '💫'], bg: 'from-forest-800 via-forest-700 to-forest-900' },
  garden: { target: { emoji: '🐞', label: 'Ladybugs', labelEs: 'Catarinas' }, distractors: ['🌻', '🌷', '🍃', '🥕', '🐝', '🌼', '🪨'], bg: 'from-coral-100 via-honey-100 to-mint-100' },
};

interface SceneNode {
  id: number;
  emoji: string;
  isTarget: boolean;
  x: number;
  y: number;
  rotate: number;
}

export default function RiverRescueGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const themeDef = THEME_ITEMS[config.theme] ?? THEME_ITEMS.river;
  const targetCount = config.difficulty === 'easy' ? 3 : config.difficulty === 'challenge' ? 6 : 4;
  const distractorCount = config.visualClutter === 'low' ? 6 : config.visualClutter === 'high' ? 20 : 12;

  const nodes = useMemo<SceneNode[]>(() => {
    const placed: SceneNode[] = [];
    const total = targetCount + distractorCount;
    for (let i = 0; i < total; i++) {
      const isTarget = i < targetCount;
      const col = i % 6;
      const row = Math.floor(i / 6);
      const jitterX = ((i * 37) % 11) - 5;
      const jitterY = ((i * 29) % 9) - 4;
      const x = Math.min(91, Math.max(8, 12 + col * 14.5 + jitterX));
      const y = Math.min(86, Math.max(12, 18 + row * 21 + jitterY));
      placed.push({
        id: i,
        emoji: isTarget ? themeDef.target.emoji : themeDef.distractors[i % themeDef.distractors.length],
        isTarget,
        x,
        y,
        rotate: isTarget ? 0 : ((i * 23) % 30) - 15,
      });
    }
    return placed;
  }, [targetCount, distractorCount, themeDef.target.emoji, themeDef.distractors]);

  const [found, setFound] = useState<number[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [burst, setBurst] = useState(false);
  const [speech, setSpeech] = useState(
    es ? `¡Ayúdame a encontrar ${targetCount} ${themeDef.target.labelEs}!` : `Ribbit! Help me spot ${targetCount} ${themeDef.target.label}!`
  );
  const startRef = useRef(Date.now());

  useEffect(() => {
    speakPrompt(speech, config.language, config.soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const tapNode = (node: SceneNode) => {
    if (found.includes(node.id)) return;
    if (node.isTarget) {
      playChime('pop', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current);
      startRef.current = Date.now();
      const next = [...found, node.id];
      setFound(next);
      const line = es
        ? pickLine(['¡Lo encontraste!', '¡Súper ojo!', '¡Excelente, sigue así!'])
        : pickLine(['Awesome spotting!', 'Ribbit! You found one!', 'Eagle eyes! Nice job!', 'Woohoo! Keep going!']);
      setSpeech(line);
      speakPrompt(line, config.language, config.soundEnabled);
      if (next.length >= targetCount) {
        setBurst(true);
        playChime('celebrate', config.soundEnabled);
        setTimeout(() => {
          setBurst(false);
          onComplete(`River Rescue (${config.theme}, ${config.visualClutter} clutter): found ${targetCount}/${targetCount}`);
        }, config.reduceMotion ? 150 : 650);
      }
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect', Date.now() - startRef.current);
      const line = es
        ? `Sigue buscando ${themeDef.target.emoji}`
        : pickLine([`Keep scanning for ${themeDef.target.emoji}!`, `Close! Look for ${themeDef.target.emoji}!`]);
      setSpeech(line);
    }
  };

  const darkScene = config.theme === 'space';
  const sizeClass = config.targetSize === 'large' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl';

  return (
    <div className="space-y-4">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center justify-between gap-3 flex-wrap bg-white rounded-3xl px-4 py-3 border border-cream-300 shadow-soft">
        <div className="flex items-center gap-3">
          <PipFrog size={58} mood={found.length >= targetCount ? 'cheering' : 'happy'} />
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-display font-extrabold text-forest-800 text-sm">
              <Search className="w-4 h-4 text-mint-600" />
              {es ? `Encuentra ${targetCount} ${themeDef.target.labelEs}` : `Find ${targetCount} ${themeDef.target.label}`}
              <span className="text-xl">{themeDef.target.emoji}</span>
            </div>
            <SpeechBubble text={speech} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => speakPrompt(speech, config.language, true)} className="btn-secondary !py-1.5 !px-3 text-xs rounded-full" title="Hear Pip">
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          <span className="badge bg-mint-200 text-forest-900 text-xs py-1 px-3">
            <Check className="w-3.5 h-3.5" /> {found.length}/{targetCount}
          </span>
          {config.showTimer && (
            <span className="badge bg-cream-200 text-forest-700 tabular-nums py-1 px-3">{elapsed}s</span>
          )}
        </div>
      </div>

      <div className={`relative w-full h-[360px] sm:h-[420px] rounded-3xl bg-gradient-to-br ${themeDef.bg} border-2 border-mint-300 overflow-hidden shadow-card`}>
        {/* Decorative river swoosh */}
        {!darkScene && (
          <svg viewBox="0 0 800 400" className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
            <path d="M-20 310 Q180 230 390 310 T820 270 L820 420 L-20 420 Z" fill="#91C9B5" />
            <path d="M-20 345 Q200 280 430 345 T820 315 L820 420 L-20 420 Z" fill="#5AAFD6" opacity="0.45" />
          </svg>
        )}

        {nodes.map((node) => {
          const isFound = found.includes(node.id);
          return (
            <button
              key={node.id}
              onClick={() => tapNode(node)}
              aria-label={node.isTarget ? 'Target item' : 'Scene object'}
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: `translate(-50%, -50%) rotate(${node.rotate}deg)`,
              }}
              className={`absolute transition-all duration-200 rounded-full p-2 ${sizeClass} ${
                isFound
                  ? 'scale-125 bg-honey-300/90 ring-4 ring-white shadow-float opacity-85'
                  : config.showHints && node.isTarget
                    ? 'hover:scale-110 ring-2 ring-honey-300/80 bg-white/30'
                    : 'hover:scale-110'
              }`}
            >
              {node.emoji}
            </button>
          );
        })}
      </div>
    </div>
  );
}
