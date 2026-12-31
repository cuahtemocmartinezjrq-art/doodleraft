/* Layered Animated Character Rig for all 8 DoodleRaft Companions
 * Provides blinking, breathing, waving arms, gaze tracking, and contextual expressions
 * for Ollie, Willow, Toby, Pip, Finn, Daisy, Luna, and Benny. */

import type { CharacterId } from '@/lib/characters';

export type BuddyMood = 'happy' | 'cheering' | 'thinking' | 'calm' | 'tryAgain' | 'waving';

interface Props {
  id: CharacterId;
  sizePx?: number;
  mood?: BuddyMood;
  gaze?: 'center' | 'left' | 'right' | 'up';
  reduceMotion?: boolean;
  className?: string;
}

const INK = '#163B34';

const PALETTE: Record<CharacterId, { fur: string; belly: string; scarf: string; ears: 'round' | 'pointy' | 'beak' | 'tuft' | 'shell' }> = {
  ollie: { fur: '#A57551', belly: '#E6CCB5', scarf: '#2A9D8F', ears: 'round' },
  willow: { fur: '#FFC438', belly: '#FFF3C4', scarf: '#5AAFD6', ears: 'beak' },
  toby: { fur: '#62B58F', belly: '#E6F2D9', scarf: '#F08A6C', ears: 'shell' },
  pip: { fur: '#72C26D', belly: '#E4F7D5', scarf: '#FFC438', ears: 'round' },
  finn: { fur: '#E07A4B', belly: '#FFF4E6', scarf: '#2A7A6C', ears: 'pointy' },
  daisy: { fur: '#62B58F', belly: '#E9F5D8', scarf: '#FFC438', ears: 'tuft' },
  luna: { fur: '#8E7AB5', belly: '#EFEAF8', scarf: '#F6CE75', ears: 'tuft' },
  benny: { fur: '#B57B56', belly: '#F2DFCC', scarf: '#91C9B5', ears: 'round' },
};

export default function AnimatedBuddyRig({
  id,
  sizePx = 96,
  mood = 'happy',
  gaze = 'center',
  reduceMotion = false,
  className = '',
}: Props) {
  const p = PALETTE[id] ?? PALETTE.ollie;
  const pupil =
    gaze === 'up'
      ? { x: 0, y: -2 }
      : gaze === 'left'
        ? { x: -2.5, y: 0 }
        : gaze === 'right'
          ? { x: 2.5, y: 0 }
          : { x: 0, y: 0 };

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 120 120"
      className={`select-none overflow-visible ${className}`}
      role="img"
      aria-label={`${id} animated character`}
    >
      {/* Background Medallion */}
      <circle cx="60" cy="60" r="56" fill="#FFF9EE" stroke="#FFFFFF" strokeWidth="4" />

      <g className={!reduceMotion ? 'anim-breathe' : ''}>
        {/* Ears / Crest */}
        {p.ears === 'pointy' && (
          <>
            <path d="M30 40 L24 16 L46 30 Z" fill={p.fur} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M90 40 L96 16 L74 30 Z" fill={p.fur} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          </>
        )}
        {p.ears === 'round' && (
          <>
            <circle cx="33" cy="30" r="10" fill={p.fur} stroke={INK} strokeWidth="2.6" />
            <circle cx="87" cy="30" r="10" fill={p.fur} stroke={INK} strokeWidth="2.6" />
          </>
        )}
        {p.ears === 'tuft' && (
          <>
            <path d="M44 26 L40 13 L54 22 Z" fill={p.scarf} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M66 22 L76 13 L74 26 Z" fill={p.scarf} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          </>
        )}

        {/* Body */}
        <ellipse cx="60" cy="92" rx="28" ry="22" fill={p.fur} stroke={INK} strokeWidth="2.8" />
        <ellipse cx="60" cy="94" rx="17" ry="15" fill={p.belly} />

        {/* Scarf */}
        <path d="M38 75 Q60 85 82 75 Q84 82 76 86 Q60 92 44 86 Z" fill={p.scarf} stroke={INK} strokeWidth="2.4" />

        {/* Articulated Waving Left Arm */}
        <g
          className={!reduceMotion && (mood === 'waving' || mood === 'cheering') ? 'anim-wave' : ''}
          style={{ transformOrigin: '36px 82px' }}
        >
          <ellipse cx="28" cy="84" rx="11" ry="7" fill={p.fur} stroke={INK} strokeWidth="2.6" transform="rotate(-25 28 84)" />
        </g>

        {/* Right Arm */}
        <ellipse
          cx="92"
          cy={mood === 'cheering' ? 72 : 86}
          rx="11"
          ry="7"
          fill={p.fur}
          stroke={INK}
          strokeWidth="2.6"
          transform={`rotate(${mood === 'cheering' ? 35 : -20} 92 84)`}
        />

        {/* Head */}
        <ellipse cx="60" cy="52" rx="29" ry="26" fill={p.fur} stroke={INK} strokeWidth="2.8" />

        {/* Cheeks */}
        <ellipse cx="39" cy="58" rx="5" ry="3" fill="#F08A6C" opacity="0.55" />
        <ellipse cx="81" cy="58" rx="5" ry="3" fill="#F08A6C" opacity="0.55" />

        {/* Blinking Eyes + Gaze */}
        <g className={!reduceMotion ? 'anim-blink' : ''}>
          <circle cx="48" cy="49" r="6.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          <circle cx={48 + pupil.x} cy={49 + pupil.y} r="3.6" fill={INK} />
          <circle cx={49.5 + pupil.x} cy={47.5 + pupil.y} r="1.4" fill="#FFFFFF" />

          <circle cx="72" cy="49" r="6.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          <circle cx={72 + pupil.x} cy={49 + pupil.y} r="3.6" fill={INK} />
          <circle cx={73.5 + pupil.x} cy={47.5 + pupil.y} r="1.4" fill="#FFFFFF" />
        </g>

        {/* Nose / Beak */}
        {p.ears === 'beak' ? (
          <path d="M53 56 L60 63 L67 56 Z" fill="#F08A6C" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        ) : (
          <ellipse cx="60" cy="56" rx="4.5" ry="3" fill={INK} />
        )}

        {/* Contextual Mouth */}
        {mood === 'cheering' ? (
          <path d="M51 63 Q60 72 69 63 Z" fill="#E85A4F" stroke={INK} strokeWidth="2.2" />
        ) : mood === 'thinking' || mood === 'tryAgain' ? (
          <path d="M53 65 Q60 62 67 65" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M51 63 Q60 69 69 63" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
