/* Expressive, animated storybook character using DoodleRaft watercolor art
 * with graceful fallback to StorybookCharacter SVG if offline/unavailable. */

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CHARACTERS, type CharacterId } from '@/lib/characters';
import { type StorybookMood } from '@/components/StorybookArt';
import AnimatedBuddyRig, { type BuddyMood } from '@/components/characters/AnimatedBuddyRig';

export type CharacterMood = StorybookMood;

interface PortraitProps {
  id: CharacterId;
  sizePx?: number;
  mood?: CharacterMood;
  gaze?: 'center' | 'left' | 'right' | 'up';
  reduceMotion?: boolean;
  className?: string;
}

export function CharacterPortrait({ id, sizePx = 56, mood = 'happy', gaze = 'center', reduceMotion = false, className = '' }: PortraitProps) {
  const char = CHARACTERS[id] ?? CHARACTERS.ollie;
  const [failed, setFailed] = useState(false);

  if (failed) {
    const rigMood: BuddyMood = mood;
    return (
      <div
        style={{ width: sizePx, height: sizePx }}
        className={`rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center ${className}`}
      >
        <AnimatedBuddyRig id={id} sizePx={sizePx} mood={rigMood} gaze={gaze} reduceMotion={reduceMotion} />
      </div>
    );
  }

  return (
    <div
      style={{ width: sizePx, height: sizePx, backgroundColor: char.accentBg }}
      className={`rounded-full overflow-hidden border-2 border-white shadow-soft shrink-0 ${className}`}
    >
      <img
        src={char.image}
        alt={char.name}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center select-none pointer-events-none"
        draggable={false}
      />
    </div>
  );
}

interface AnimatedCharacterProps {
  id: CharacterId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: CharacterMood;
  gaze?: 'center' | 'left' | 'right' | 'up';
  rig?: boolean;
  reduceMotion?: boolean;
  onTap?: () => void;
  className?: string;
}

const PIXEL_SIZES: Record<NonNullable<AnimatedCharacterProps['size']>, number> = {
  sm: 60,
  md: 80,
  lg: 100,
  xl: 124,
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
        className={`transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${motionClass}`}
        style={{
          borderRadius: '9999px',
          boxShadow: mood === 'cheering'
            ? '0 0 0 4px rgba(255, 196, 56, 0.55), 0 10px 24px rgba(23, 60, 53, 0.16)'
            : '0 8px 20px rgba(23, 60, 53, 0.14)',
        }}
      >
        <CharacterPortrait id={id} sizePx={PIXEL_SIZES[size]} mood={mood} className="border-[3px]" />
      </div>

      {mood === 'cheering' && !reduceMotion && (
        <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#FFC438] border-2 border-white text-forest-700 flex items-center justify-center shadow-soft animate-bounce pointer-events-none">
          <Sparkles className="w-3.5 h-3.5" />
        </span>
      )}
    </button>
  );
}
