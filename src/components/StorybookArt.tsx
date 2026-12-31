/* Unified DoodleRaft Storybook Illustration System
 * Cohesive original woodland & river characters (consistent #173C35 ink weight,
 * softly shaded forms, expressive eyes, unified proportions) and layered
 * foreground/middle-ground/background world scenes. */

import type { CharacterId } from '@/lib/characters';

export type StorybookMood = 'happy' | 'cheering' | 'thinking' | 'calm';
export type WorldTheme = 'river' | 'woodland' | 'ocean' | 'dinosaurs' | 'space';

const INK = '#173C35';

interface CharacterArtProps {
  id: CharacterId;
  size?: number;
  mood?: StorybookMood;
  className?: string;
}

export function StorybookCharacter({ id, size = 96, mood = 'happy', className = '' }: CharacterArtProps) {
  const cheering = mood === 'cheering';
  const calm = mood === 'calm';
  const thinking = mood === 'thinking';

  const eyeSvg = (lx: number, rx: number, y: number) =>
    calm ? (
      <>
        <path d={`M${lx - 4} ${y} Q${lx} ${y + 3} ${lx + 4} ${y}`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <path d={`M${rx - 4} ${y} Q${rx} ${y + 3} ${rx + 4} ${y}`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx={lx} cy={y} r="4.2" fill={INK} />
        <circle cx={rx} cy={y} r="4.2" fill={INK} />
        <circle cx={lx + 1.4} cy={y - 1.4} r="1.4" fill="#FAF8F2" />
        <circle cx={rx + 1.4} cy={y - 1.4} r="1.4" fill="#FAF8F2" />
      </>
    );

  const smileSvg = (cx: number, y: number) =>
    cheering ? (
      <path d={`M${cx - 7} ${y - 1} Q${cx} ${y + 8} ${cx + 7} ${y - 1} Z`} fill="#CB785F" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    ) : thinking ? (
      <path d={`M${cx - 4} ${y + 2} Q${cx} ${y} ${cx + 5} ${y + 2}`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    ) : (
      <path d={`M${cx - 6} ${y} Q${cx} ${y + 5} ${cx + 6} ${y}`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    );

  const cheeks = (lx: number, rx: number, y: number) => (
    <>
      <ellipse cx={lx} cy={y} rx="5.5" ry="3.2" fill="#CB785F" opacity="0.35" />
      <ellipse cx={rx} cy={y} rx="5.5" ry="3.2" fill="#CB785F" opacity="0.35" />
    </>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      {/* Subtle grounded storybook backdrop circle */}
      <circle cx="60" cy="60" r="56" fill="#FAF8F2" stroke="#E2DDD0" strokeWidth="2" />

      {id === 'ollie' && (
        <g>
          {/* Ears */}
          <circle cx="32" cy="36" r="10" fill="#B5835A" stroke={INK} strokeWidth="2.4" />
          <circle cx="88" cy="36" r="10" fill="#B5835A" stroke={INK} strokeWidth="2.4" />
          {/* Body/Shoulders */}
          <path d="M32 98c0-18 12-26 28-26s28 8 28 26" fill="#B5835A" stroke={INK} strokeWidth="2.4" />
          <path d="M40 98c0-10 9-16 20-16s20 6 20 16" fill="#E8CEB0" />
          {/* Scarf */}
          <path d="M36 74q24 10 48 0l-4 10q-20 8-40 0z" fill="#267B70" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="60" cy="54" rx="31" ry="25" fill="#B5835A" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="60" cy="61" rx="19" ry="13" fill="#F4E6D3" />
          {eyeSvg(46, 74, 50)}
          {cheeks(38, 82, 58)}
          <ellipse cx="60" cy="57" rx="5.2" ry="3.5" fill={INK} />
          {smileSvg(60, 64)}
        </g>
      )}

      {id === 'willow' && (
        <g>
          {/* Top tuft */}
          <path d="M56 26c-2-8 6-11 9-4 3-5 10-2 6 5" fill="#F2C56B" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Body */}
          <ellipse cx="60" cy="84" rx="28" ry="20" fill="#F2C56B" stroke={INK} strokeWidth="2.4" />
          <path d="M34 82q10-8 16 2M86 82q-10-8-16 2" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          {/* Head */}
          <circle cx="60" cy="52" r="25" fill="#F6D588" stroke={INK} strokeWidth="2.4" />
          {eyeSvg(48, 72, 49)}
          {cheeks(40, 80, 56)}
          {/* Beak */}
          <ellipse cx="60" cy="58" rx="9" ry="5.5" fill="#CB785F" stroke={INK} strokeWidth="2.2" />
          {cheering && <path d="M54 58h12" stroke={INK} strokeWidth="1.8" />}
        </g>
      )}

      {id === 'toby' && (
        <g>
          {/* Shell */}
          <path d="M26 88c0-20 15-34 34-34s34 14 34 34z" fill="#267B70" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M40 72l10-10h20l10 10" fill="none" stroke="#DCE9D8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Head */}
          <circle cx="60" cy="50" r="23" fill="#8AB99E" stroke={INK} strokeWidth="2.4" />
          {eyeSvg(49, 71, 46)}
          {cheeks(42, 78, 53)}
          {smileSvg(60, 56)}
        </g>
      )}

      {id === 'pip' && (
        <g>
          {/* Frog eyes */}
          <circle cx="42" cy="36" r="11" fill="#8AB99E" stroke={INK} strokeWidth="2.4" />
          <circle cx="78" cy="36" r="11" fill="#8AB99E" stroke={INK} strokeWidth="2.4" />
          {/* Body */}
          <ellipse cx="60" cy="86" rx="28" ry="18" fill="#8AB99E" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="60" cy="88" rx="18" ry="11" fill="#DCE9D8" />
          {/* Head */}
          <ellipse cx="60" cy="56" rx="31" ry="22" fill="#8AB99E" stroke={INK} strokeWidth="2.4" />
          {eyeSvg(42, 78, 36)}
          {cheeks(38, 82, 56)}
          {smileSvg(60, 58)}
        </g>
      )}

      {id === 'finn' && (
        <g>
          {/* Fox ears */}
          <polygon points="30,44 34,20 50,36" fill="#CB785F" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="90,44 86,20 70,36" fill="#CB785F" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          {/* Body */}
          <path d="M34 98c0-17 11-24 26-24s26 7 26 24" fill="#CB785F" stroke={INK} strokeWidth="2.4" />
          {/* Head */}
          <path d="M28 54c0-16 14-24 32-24s32 8 32 24c0 14-14 24-32 24S28 68 28 54Z" fill="#CB785F" stroke={INK} strokeWidth="2.4" />
          <path d="M29 56c10-2 18 4 31 18 13-14 21-20 31-18-3 13-15 22-31 22S32 69 29 56Z" fill="#FAF8F2" />
          {eyeSvg(46, 74, 50)}
          <circle cx="60" cy="61" r="4" fill={INK} />
          {smileSvg(60, 66)}
        </g>
      )}

      {id === 'daisy' && (
        <g>
          {/* Dino crest */}
          <circle cx="60" cy="24" r="5" fill="#F2C56B" stroke={INK} strokeWidth="2" />
          <circle cx="48" cy="28" r="4.5" fill="#F2C56B" stroke={INK} strokeWidth="2" />
          <circle cx="72" cy="28" r="4.5" fill="#F2C56B" stroke={INK} strokeWidth="2" />
          {/* Raincoat / Body */}
          <path d="M34 98c2-18 12-26 26-26s24 8 26 26" fill="#F2C56B" stroke={INK} strokeWidth="2.4" />
          {/* Head */}
          <ellipse cx="60" cy="54" rx="28" ry="24" fill="#8AB99E" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="60" cy="62" rx="18" ry="11" fill="#DCE9D8" />
          {eyeSvg(47, 73, 49)}
          {cheeks(39, 81, 56)}
          {smileSvg(60, 61)}
        </g>
      )}

      {id === 'luna' && (
        <g>
          {/* Owl tufts */}
          <path d="M34 36l-6-10 14 4M86 36l6-10-14 4" fill="#7D6B8E" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Body */}
          <ellipse cx="60" cy="84" rx="27" ry="20" fill="#7D6B8E" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="60" cy="86" rx="16" ry="14" fill="#FAF8F2" />
          {/* Head */}
          <circle cx="60" cy="52" r="26" fill="#8E7CA0" stroke={INK} strokeWidth="2.4" />
          <circle cx="48" cy="50" r="10" fill="#FAF8F2" stroke={INK} strokeWidth="1.8" />
          <circle cx="72" cy="50" r="10" fill="#FAF8F2" stroke={INK} strokeWidth="1.8" />
          {eyeSvg(48, 72, 50)}
          {/* Beak */}
          <polygon points="56,56 64,56 60,63" fill="#F2C56B" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}

      {id === 'benny' && (
        <g>
          {/* Bear ears */}
          <circle cx="34" cy="34" r="10" fill="#9C7355" stroke={INK} strokeWidth="2.4" />
          <circle cx="86" cy="34" r="10" fill="#9C7355" stroke={INK} strokeWidth="2.4" />
          {/* Body */}
          <path d="M32 98c0-18 12-26 28-26s28 8 28 26" fill="#9C7355" stroke={INK} strokeWidth="2.4" />
          {/* Head */}
          <ellipse cx="60" cy="54" rx="30" ry="25" fill="#9C7355" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="60" cy="61" rx="14" ry="10" fill="#EBD9C6" />
          {eyeSvg(46, 74, 49)}
          {cheeks(38, 82, 57)}
          <ellipse cx="60" cy="57" rx="5" ry="3.5" fill={INK} />
          {smileSvg(60, 63)}
        </g>
      )}
    </svg>
  );
}

/** Layered Storybook World Scene (Background -> Middle Ground -> Foreground) */
export function WorldScene({ theme = 'river', className = '' }: { theme?: WorldTheme; className?: string }) {
  const palettes: Record<WorldTheme, { skyTop: string; skyBot: string; hillFar: string; hillMid: string; water: string; accent: string }> = {
    river: { skyTop: '#E3F1F7', skyBot: '#FAF8F2', hillFar: '#DCE9D8', hillMid: '#BED6C0', water: '#92C7DF', accent: '#267B70' },
    woodland: { skyTop: '#FAF0D1', skyBot: '#FAF8F2', hillFar: '#DCE9D8', hillMid: '#9BC49B', water: '#C3DBC0', accent: '#173C35' },
    ocean: { skyTop: '#C4E2EF', skyBot: '#E3F1F7', hillFar: '#92C7DF', hillMid: '#5DA6C8', water: '#2E80A8', accent: '#1E6184' },
    dinosaurs: { skyTop: '#FAF0D1', skyBot: '#DCE9D8', hillFar: '#BED6C0', hillMid: '#8AB99E', water: '#F2C56B', accent: '#CB785F' },
    space: { skyTop: '#112E28', skyBot: '#1F5C52', hillFar: '#267B70', hillMid: '#173C35', water: '#497A6F', accent: '#F2C56B' },
  };
  const p = palettes[theme];

  return (
    <svg
      viewBox="0 0 1200 720"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${theme}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="1200" height="720" fill={`url(#sky-${theme})`} />
      {theme === 'space' ? (
        <g fill="#FAF8F2" opacity="0.7">
          <circle cx="140" cy="95" r="3" /><circle cx="310" cy="140" r="2" /><circle cx="520" cy="80" r="3.5" />
          <circle cx="820" cy="110" r="2.5" /><circle cx="1030" cy="75" r="3" /><circle cx="940" cy="190" r="2" />
          <circle cx="980" cy="140" r="44" fill="#F2C56B" opacity="0.85" />
        </g>
      ) : (
        <circle cx="1020" cy="115" r="52" fill="#F2C56B" opacity="0.55" />
      )}

      {/* Middle ground hills & winding river */}
      <path d="M0 360 Q280 280 580 350 T1200 320 L1200 720 L0 720 Z" fill={p.hillFar} />
      <path d="M0 440 Q340 370 680 435 T1200 410 L1200 720 L0 720 Z" fill={p.hillMid} />
      <path d="M680 390 C540 430 420 490 520 550 C640 620 440 680 260 720 L620 720 C760 660 880 590 760 520 C670 465 780 420 920 395 Z" fill={p.water} opacity="0.72" />

      {/* Foreground reeds, stones, and botanical silhouettes */}
      <g fill={p.accent} opacity="0.45">
        <ellipse cx="140" cy="645" rx="54" ry="18" />
        <ellipse cx="1040" cy="655" rx="68" ry="20" />
        <path d="M55 720 Q65 610 45 550 Q70 610 80 720 Z" />
        <path d="M90 720 Q110 620 125 565 Q118 630 112 720 Z" />
        <path d="M1110 720 Q1095 615 1120 545 Q1135 615 1135 720 Z" />
      </g>
    </svg>
  );
}
