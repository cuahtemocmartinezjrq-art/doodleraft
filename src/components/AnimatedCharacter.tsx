/* Expressive, animated storybook character using the unified StorybookArt system. */

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CHARACTERS, type CharacterId } from '@/lib/characters';
import { StorybookCharacter, type StorybookMood } from '@/components/StorybookArt';

export type CharacterMood = StorybookMood;

interface AnimatedCharacterProps {
  id: CharacterId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: CharacterMood;
  reduceMotion?: boolean;
  onTap?: () => void;
  className?: string;
}

const PIXEL_SIZES: Record<NonNullable<AnimatedCharacterProps['size']>, number> = {
  sm: 56,
  md: 76,
  lg: 96,
  xl: 120,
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
      <div className={`transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${motionClass}`}>
        <StorybookCharacter id={id} size={PIXEL_SIZES[size]} mood={mood} />
      </div>

      {mood === 'cheering' && !reduceMotion && (
        <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-honey-300 border-2 border-white text-forest-700 flex items-center justify-center shadow-soft animate-bounce pointer-events-none">
          <Sparkles className="w-3.5 h-3.5" />
        </span>
      )}
    </button>
  );
}
