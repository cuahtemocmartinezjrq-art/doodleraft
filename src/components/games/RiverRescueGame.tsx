/* Flagship Game 5: River Rescue (Visual Scanning & Figure-Ground)
 * Illustrated storybook hidden-object scene with Pip the Frog, custom GameArt vectors,
 * adjustable visual clutter, target size, theme, and optional timer. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Check, Volume2 } from 'lucide-react';
import AnimatedCharacter, { type CharacterMood } from '@/components/AnimatedCharacter';
import { WorldScene } from '@/components/StorybookArt';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { pickLine, playChime, speakPrompt } from '@/lib/sound';
import { ART_ASSETS } from '@/lib/artAssets';
import type { PlayableGameProps } from '@/components/games/types';
import type { ThemeId } from '@/lib/gameCatalog';

const THEME_ITEMS: Record<
  ThemeId,
  { target: { artId: string; label: string; labelEs: string }; distractors: string[]; overlay: string }
> = {
  river: {
    target: { artId: 'star', label: 'Golden Stars', labelEs: 'Estrellas Doradas' },
    distractors: ['leaf', 'rock', 'fish', 'flower', 'drop', 'mushroom'],
    overlay: 'bg-mint-100/20',
  },
  dinosaurs: {
    target: { artId: 'dino', label: 'Little Dinos', labelEs: 'Dinosaurios' },
    distractors: ['leaf', 'rock', 'mushroom', 'flower', 'star', 'drop'],
    overlay: 'bg-honey-100/25',
  },
  ocean: {
    target: { artId: 'shell', label: 'Magic Shells', labelEs: 'Conchas Mágicas' },
    distractors: ['fish', 'drop', 'rock', 'star', 'flower', 'leaf'],
    overlay: 'bg-sky-200/35',
  },
  space: {
    target: { artId: 'rocket', label: 'Tiny Rockets', labelEs: 'Cohetes' },
    distractors: ['star', 'rock', 'drop', 'flower', 'fish', 'shell'],
    overlay: 'bg-forest-900/65',
  },
  garden: {
    target: { artId: 'ladybug', label: 'Ladybugs', labelEs: 'Catarinas' },
    distractors: ['flower', 'leaf', 'carrot', 'berries', 'mushroom', 'apple'],
    overlay: 'bg-coral-100/20',
  },
};

interface SceneNode {
  id: number;
  artId: string;
  isTarget: boolean;
  x: number;
  y: number;
  rotate: number;
}

export default function RiverRescueGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const themeDef = THEME_ITEMS[config.theme] ?? THEME_ITEMS.river;
  const targetCount = config.difficulty === 'easy' ? 3 : config.difficulty === 'challenge' ? 6 : 4;
  const distractorCount = config.visualClutter === 'low' ? 6 : config.visualClutter === 'high' ? 18 : 11;

  const nodes = useMemo<SceneNode[]>(() => {
    const placed: SceneNode[] = [];
    const total = targetCount + distractorCount;
    for (let i = 0; i < total; i++) {
      const isTarget = i < targetCount;
      const col = i % 6;
      const row = Math.floor(i / 6);
      const jitterX = ((i * 37) % 11) - 5;
      const jitterY = ((i * 29) % 9) - 4;
      const x = Math.min(90, Math.max(10, 12 + col * 14.5 + jitterX));
      const y = Math.min(86, Math.max(14, 18 + row * 21 + jitterY));
      placed.push({
        id: i,
        artId: isTarget ? themeDef.target.artId : themeDef.distractors[i % themeDef.distractors.length],
        isTarget,
        x,
        y,
        rotate: isTarget ? 0 : ((i * 23) % 28) - 14,
      });
    }
    return placed;
  }, [targetCount, distractorCount, themeDef.target.artId, themeDef.distractors]);

  const [found, setFound] = useState<number[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [burst, setBurst] = useState(false);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [speech, setSpeech] = useState(
    es ? `¡Ayúdame a encontrar ${targetCount} ${themeDef.target.labelEs}!` : `Ribbit! Help me spot ${targetCount} ${themeDef.target.label}!`
  );
  const startRef = useRef(Date.now());

  const triggerMood = (nextMood: CharacterMood, ms = 1100) => {
    setMood(nextMood);
    window.setTimeout(() => setMood('happy'), ms);
  };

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
      triggerMood('cheering', 1100);
      onTrial(config.showHints ? 'prompted' : 'independent', Date.now() - startRef.current, config.showHints ? 'Visual hint' : undefined);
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
      triggerMood('thinking', 900);
      onTrial('incorrect', Date.now() - startRef.current);
      const line = es
        ? `Sigue buscando ${themeDef.target.labelEs}`
        : pickLine([`Keep scanning for ${themeDef.target.label}!`, `Close! Look for ${themeDef.target.label}!`]);
      setSpeech(line);
    }
  };

  const iconSize = config.targetSize === 'large' ? 52 : 42;

  return (
    <div className="space-y-4">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />
      <div className="flex items-center justify-between gap-3 flex-wrap bg-white rounded-3xl px-4 py-3.5 border-2 border-cream-300 shadow-soft">
        <div className="flex items-center gap-3 sm:gap-4">
          <AnimatedCharacter
            id="pip"
            size="lg"
            mood={found.length >= targetCount ? 'cheering' : mood}
            reduceMotion={config.reduceMotion}
            onTap={() => speakPrompt(speech, config.language, config.soundEnabled)}
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-display font-extrabold text-forest-800 text-sm sm:text-base">
              <Search className="w-4 h-4 text-mint-600" />
              {es ? `Encuentra ${targetCount} ${themeDef.target.labelEs}` : `Find ${targetCount} ${themeDef.target.label}`}
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-cream-100 border border-cream-300">
                <GameArt id={themeDef.target.artId} size={24} />
              </span>
            </div>
            <SpeechBubble speaker="Pip" text={speech} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakPrompt(speech, config.language, true)}
            className="btn-secondary !py-2 !px-3 text-xs rounded-full min-h-[44px]"
            title="Hear Pip"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <span className="badge bg-mint-200 text-forest-900 text-xs sm:text-sm py-1.5 px-3">
            <Check className="w-4 h-4" /> {found.length}/{targetCount}
          </span>
          {config.showTimer && (
            <span className="badge bg-cream-200 text-forest-700 tabular-nums py-1.5 px-3">{elapsed}s</span>
          )}
        </div>
      </div>

      <div className="relative w-full h-[380px] sm:h-[440px] rounded-[2rem] border-4 border-white overflow-hidden shadow-float bg-ivory">
        <WorldScene
          theme={config.theme === 'garden' ? 'woodland' : config.theme}
          className="absolute inset-0"
        />
        <img
          src={ART_ASSETS.riverRescue}
          alt="River Rescue illustrated environment"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className={`absolute inset-0 pointer-events-none ${themeDef.overlay}`} />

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
              className={`absolute transition-all duration-200 rounded-full p-2 shadow-soft backdrop-blur-[2px] ${
                isFound
                  ? 'scale-125 bg-honey-300 ring-4 ring-white shadow-float animate-dr-pop'
                  : config.showHints && node.isTarget
                    ? 'bg-white/85 ring-4 ring-honey-300 hover:scale-110'
                    : 'bg-white/70 hover:bg-white/95 hover:scale-110 active:scale-95'
              }`}
            >
              <GameArt id={node.artId} size={iconSize} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
