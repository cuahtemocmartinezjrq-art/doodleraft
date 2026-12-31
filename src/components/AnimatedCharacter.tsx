/* Expressive, animated storybook character portrait using DoodleRaft watercolor art.
 * Replaces legacy tiny SVG mascots with large, living watercolor companions
 * that float, cheer, think, and react to child interactions. */

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CHARACTERS, type CharacterId } from '@/lib/characters';

export type CharacterMood = 'happy' | 'cheering' | 'thinking' | 'calm';

interface AnimatedCharacterProps {
  id: CharacterId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: CharacterMood;
  reduceMotion?: boolean;
  onTap?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AnimatedCharacterProps['size']>, string> = {
  sm: 'w-16 h-16',
  md: 'w-22 h-22 sm:w-24 sm:h-24',
  lg: 'w-24 h-24 sm:w-28 sm:h-28',
  xl: 'w-32 h-32 sm:w-36 sm:h-36',
};

export default function AnimatedCharacter({
  id,
  size = 'lg',
  mood = 'happy',
  reduceMotion = false,
  onTap,
  className = '',
}: AnimatedCharacterProps) {
  const char = CHARACTERS[id] ?? CHARACTERS.ollie;
  const [tapped, setTapped] = useState(false);

  const motionClass = reduceMotion
    ? ''
    : tapped
      ? 'animate-dr-wiggle'
      : mood === 'cheering'
        ? 'animate-dr-cheer'
        : mood === 'thinking'
          ? 'animate-dr-think'
          : mood === 'calm'
            ? 'animate-float-slow'
            : 'animate-dr-float';

  const handleClick = () => {
    setTapped(true);
    window.setTimeout(() => setTapped(false), 480);
    onTap?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={char.name}
      className={`relative shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 rounded-full ${className}`}
    >
      <div
        className={`${SIZE_CLASSES[size]} rounded-full overflow-hidden border-4 border-white shadow-card transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${motionClass}`}
        style={{
          backgroundColor: char.accentBg,
          boxShadow: mood === 'cheering'
            ? '0 0 0 4px rgba(255, 196, 56, 0.55), 0 12px 26px rgba(7, 61, 50, 0.16)'
            : '0 10px 24px rgba(7, 61, 50, 0.14)',
        }}
      >
        <img
          src={char.image}
          alt={char.name}
          className="w-full h-full object-cover object-center select-none pointer-events-none"
          draggable={false}
        />
      </div>

      {mood === 'cheering' && !reduceMotion && (
        <span className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-honey-300 border-2 border-white text-forest-800 flex items-center justify-center shadow-soft animate-bounce pointer-events-none">
          <Sparkles className="w-4 h-4" />
        </span>
      )}
    </button>
  );
}
