/* Original DoodleRaft SVG mascot companions.
 * Hand-crafted vector artwork inspired by warm picture-book adventure worlds.
 * Personalities:
 *   - Ollie the Otter: curious, encouraging river explorer (Copilot & Dress-Up)
 *   - Toby the Turtle: steady, calm helper (Morning Routine & Pacing)
 *   - Pip the Frog: energetic jumper (River Rescue, Movement & Speech)
 *   - Willow the Duckling: cheerful shopper & chef (Market & Kitchen)
 */

export type MascotMood = 'happy' | 'thinking' | 'cheering' | 'calm' | 'waving';

interface MascotProps {
  size?: number;
  mood?: MascotMood;
  className?: string;
  animate?: boolean;
  /** Optional outfit accessories for Dress-Up Adventure */
  outfit?: {
    hat?: 'none' | 'sunhat' | 'rainhat' | 'beanie';
    top?: 'none' | 'tshirt' | 'sweater' | 'raincoat' | 'coat';
    scarf?: boolean;
    boots?: boolean;
    sunglasses?: boolean;
    backpack?: boolean;
  };
}

export function OllieOtter({ size = 96, mood = 'happy', className = '', animate = true, outfit }: MascotProps) {
  const animClass = animate ? (mood === 'cheering' ? 'animate-bob' : '') : '';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`${animClass} ${className}`}
      role="img"
      aria-label="Ollie the Otter mascot"
    >
      {/* Tail */}
      <path d="M24 88c-12-2-16 10-8 16 8 5 18-1 22-8" fill="#8A6142" stroke="#5A3E2A" strokeWidth="2.5" strokeLinecap="round" />
      {/* Feet / Rain boots */}
      {outfit?.boots ? (
        <g>
          <rect x="40" y="99" width="16" height="11" rx="4" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <rect x="64" y="99" width="16" height="11" rx="4" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
        </g>
      ) : (
        <g>
          <ellipse cx="47" cy="105" rx="9" ry="5" fill="#724F34" stroke="#5A3E2A" strokeWidth="2" />
          <ellipse cx="73" cy="105" rx="9" ry="5" fill="#724F34" stroke="#5A3E2A" strokeWidth="2" />
        </g>
      )}
      {/* Backpack behind body */}
      {outfit?.backpack && (
        <rect x="30" y="60" width="16" height="28" rx="6" fill="#ECA99B" stroke="#183F3B" strokeWidth="2.2" />
      )}
      {/* Body */}
      <ellipse cx="60" cy="80" rx="25" ry="24" fill="#9E714F" stroke="#5A3E2A" strokeWidth="2.5" />
      <ellipse cx="60" cy="82" rx="15" ry="17" fill="#EBD7BE" />
      {/* Optional Top / Outerwear */}
      {outfit?.top === 'tshirt' && (
        <path d="M37 70 Q60 63 83 70 L81 91 Q60 95 39 91 Z" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.2" />
      )}
      {outfit?.top === 'sweater' && (
        <path d="M35 68 Q60 61 85 68 L84 93 Q60 98 36 93 Z" fill="#ECA99B" stroke="#183F3B" strokeWidth="2.2" />
      )}
      {outfit?.top === 'raincoat' && (
        <g>
          <path d="M34 67 Q60 60 86 67 L88 96 Q60 100 32 96 Z" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <line x1="60" y1="64" x2="60" y2="98" stroke="#183F3B" strokeWidth="2" />
          <circle cx="56" cy="76" r="2" fill="#183F3B" />
          <circle cx="56" cy="86" r="2" fill="#183F3B" />
        </g>
      )}
      {outfit?.top === 'coat' && (
        <g>
          <path d="M33 67 Q60 60 87 67 L88 97 Q60 102 32 97 Z" fill="#183F3B" stroke="#0C2220" strokeWidth="2.2" />
          <line x1="60" y1="64" x2="60" y2="99" stroke="#91C9B5" strokeWidth="2.2" strokeDasharray="3 2" />
          <circle cx="55" cy="75" r="2.2" fill="#F6CE75" />
          <circle cx="55" cy="86" r="2.2" fill="#F6CE75" />
        </g>
      )}
      {/* Scarf */}
      {(!outfit || outfit.scarf) && (
        <g>
          <path d="M40 58 Q60 66 80 58 L78 65 Q60 72 42 65 Z" fill="#91C9B5" stroke="#183F3B" strokeWidth="2" />
          <path d="M68 63 L75 79 L67 81 L63 65 Z" fill="#64B197" stroke="#183F3B" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {/* Arms */}
      <path
        d={mood === 'cheering' || mood === 'waving' ? 'M38 72 Q23 58 28 45' : 'M38 72 Q28 79 34 89'}
        fill="none"
        stroke="#8A6142"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={mood === 'cheering' ? 'M82 72 Q97 58 92 45' : 'M82 72 Q92 79 86 89'}
        fill="none"
        stroke="#8A6142"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Ears */}
      <circle cx="38" cy="30" r="8" fill="#8A6142" stroke="#5A3E2A" strokeWidth="2.2" />
      <circle cx="38" cy="30" r="4" fill="#D4AC8A" />
      <circle cx="82" cy="30" r="8" fill="#8A6142" stroke="#5A3E2A" strokeWidth="2.2" />
      <circle cx="82" cy="30" r="4" fill="#D4AC8A" />
      {/* Head */}
      <ellipse cx="60" cy="44" rx="26" ry="22" fill="#9E714F" stroke="#5A3E2A" strokeWidth="2.5" />
      {/* Snout / cheeks */}
      <ellipse cx="60" cy="49" rx="16" ry="11" fill="#F2E2CC" />
      <ellipse cx="42" cy="48" rx="4.5" ry="2.8" fill="#ECA99B" opacity="0.6" />
      <ellipse cx="78" cy="48" rx="4.5" ry="2.8" fill="#ECA99B" opacity="0.6" />
      {/* Nose */}
      <ellipse cx="60" cy="46" rx="4.5" ry="3" fill="#3B2A1E" />
      {/* Whiskers */}
      <path d="M48 48 L36 46 M48 51 L37 53 M72 48 L84 46 M72 51 L83 53" stroke="#5A3E2A" strokeWidth="1.4" strokeLinecap="round" />
      {/* Eyes */}
      {mood === 'calm' ? (
        <g>
          <path d="M45 40 Q49 43 53 40" stroke="#183F3B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M67 40 Q71 43 75 40" stroke="#183F3B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="49" cy="39" r="3.4" fill="#183F3B" />
          <circle cx="50.1" cy="37.9" r="1.2" fill="#FFF" />
          <circle cx="71" cy="39" r="3.4" fill="#183F3B" />
          <circle cx="72.1" cy="37.9" r="1.2" fill="#FFF" />
        </g>
      )}
      {/* Sunglasses */}
      {outfit?.sunglasses && (
        <g>
          <rect x="40" y="34" width="17" height="11" rx="4" fill="#183F3B" />
          <rect x="63" y="34" width="17" height="11" rx="4" fill="#183F3B" />
          <line x1="57" y1="39" x2="63" y2="39" stroke="#183F3B" strokeWidth="2.5" />
          <line x1="43" y1="37" x2="48" y2="37" stroke="#91C9B5" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="66" y1="37" x2="71" y2="37" stroke="#91C9B5" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {/* Mouth */}
      {mood === 'cheering' ? (
        <path d="M53 52 Q60 60 67 52 Z" fill="#C9634F" stroke="#5A3E2A" strokeWidth="1.6" />
      ) : mood === 'thinking' ? (
        <circle cx="62" cy="54" r="2.2" fill="none" stroke="#5A3E2A" strokeWidth="1.8" />
      ) : (
        <path d="M53 52 Q60 57 67 52" fill="none" stroke="#5A3E2A" strokeWidth="2" strokeLinecap="round" />
      )}
      {/* Hats */}
      {outfit?.hat === 'sunhat' && (
        <g>
          <ellipse cx="60" cy="25" rx="31" ry="6" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <path d="M40 24 Q60 6 80 24 Z" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <rect x="42" y="19" width="36" height="4" rx="2" fill="#ECA99B" />
        </g>
      )}
      {outfit?.hat === 'rainhat' && (
        <g>
          <path d="M35 27 Q60 6 85 27 Z" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <path d="M30 27 Q60 32 90 27" fill="none" stroke="#183F3B" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {outfit?.hat === 'beanie' && (
        <g>
          <path d="M36 29 Q60 5 84 29 Z" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.2" />
          <rect x="35" y="24" width="50" height="7" rx="3.5" fill="#183F3B" />
          <circle cx="60" cy="9" r="5" fill="#ECA99B" stroke="#183F3B" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

export function TobyTurtle({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="Toby the Turtle mascot">
      {/* Feet */}
      <ellipse cx="38" cy="92" rx="10" ry="6" fill="#64B197" stroke="#183F3B" strokeWidth="2.2" />
      <ellipse cx="78" cy="92" rx="10" ry="6" fill="#64B197" stroke="#183F3B" strokeWidth="2.2" />
      {/* Shell */}
      <path d="M25 84 Q24 40 60 40 Q96 40 95 84 Z" fill="#2E665E" stroke="#183F3B" strokeWidth="2.5" />
      <path d="M34 80 Q60 50 86 80" fill="none" stroke="#91C9B5" strokeWidth="2" opacity="0.6" />
      <polygon points="60,46 74,56 70,73 50,73 46,56" fill="#4F8B82" stroke="#183F3B" strokeWidth="1.8" />
      {/* Belly rim */}
      <rect x="22" y="81" width="76" height="9" rx="4.5" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
      {/* Head */}
      <circle cx="94" cy="64" r="16" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.4" />
      <circle cx="99" cy="60" r="3" fill="#183F3B" />
      <circle cx="100" cy="59" r="1" fill="#FFF" />
      <circle cx="103" cy="67" r="3" fill="#ECA99B" opacity="0.65" />
      <path d={mood === 'cheering' ? 'M92 70 Q98 76 104 69' : 'M93 70 Q98 73 102 70'} fill="none" stroke="#183F3B" strokeWidth="2" strokeLinecap="round" />
      {/* Little glasses */}
      <circle cx="99" cy="60" r="6" fill="none" stroke="#F6CE75" strokeWidth="1.8" />
    </svg>
  );
}

export function PipFrog({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="Pip the Frog mascot">
      {/* Lily pad */}
      <ellipse cx="60" cy="102" rx="44" ry="10" fill="#91C9B5" stroke="#2E665E" strokeWidth="2" />
      {/* Feet */}
      <ellipse cx="38" cy="95" rx="12" ry="6" fill="#42957A" stroke="#183F3B" strokeWidth="2.2" />
      <ellipse cx="82" cy="95" rx="12" ry="6" fill="#42957A" stroke="#183F3B" strokeWidth="2.2" />
      {/* Body */}
      <ellipse cx="60" cy="76" rx="28" ry="22" fill="#64B197" stroke="#183F3B" strokeWidth="2.4" />
      <ellipse cx="60" cy="81" rx="18" ry="13" fill="#DEF1EA" />
      {/* Eyes */}
      <circle cx="44" cy="48" r="12" fill="#64B197" stroke="#183F3B" strokeWidth="2.4" />
      <circle cx="76" cy="48" r="12" fill="#64B197" stroke="#183F3B" strokeWidth="2.4" />
      <circle cx="44" cy="47" r="7" fill="#FFF" />
      <circle cx="76" cy="47" r="7" fill="#FFF" />
      <circle cx="45" cy="47" r="3.6" fill="#183F3B" />
      <circle cx="77" cy="47" r="3.6" fill="#183F3B" />
      <circle cx="46" cy="45.5" r="1.2" fill="#FFF" />
      <circle cx="78" cy="45.5" r="1.2" fill="#FFF" />
      {/* Cheeks & smile */}
      <ellipse cx="38" cy="68" rx="5" ry="3" fill="#ECA99B" opacity="0.7" />
      <ellipse cx="82" cy="68" rx="5" ry="3" fill="#ECA99B" opacity="0.7" />
      <path d={mood === 'cheering' ? 'M47 68 Q60 80 73 68' : 'M48 67 Q60 75 72 67'} fill="none" stroke="#183F3B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function WillowDuck({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="Willow the Duckling mascot">
      {/* Feet */}
      <ellipse cx="48" cy="100" rx="10" ry="5" fill="#EBB647" stroke="#9E6F13" strokeWidth="2" />
      <ellipse cx="72" cy="100" rx="10" ry="5" fill="#EBB647" stroke="#9E6F13" strokeWidth="2" />
      {/* Body */}
      <ellipse cx="60" cy="76" rx="28" ry="24" fill="#F6CE75" stroke="#9E6F13" strokeWidth="2.3" />
      {/* Wing */}
      <path d="M36 74 Q48 62 56 80 Q44 90 36 74 Z" fill="#EBB647" stroke="#9E6F13" strokeWidth="2" />
      {/* Head */}
      <circle cx="62" cy="44" r="21" fill="#F6CE75" stroke="#9E6F13" strokeWidth="2.3" />
      {/* Tuft */}
      <path d="M58 24 Q60 14 66 22 Q70 16 70 25" fill="#F6CE75" stroke="#9E6F13" strokeWidth="2" strokeLinecap="round" />
      {/* Eye */}
      <circle cx="69" cy="41" r="3.4" fill="#183F3B" />
      <circle cx="70.2" cy="39.8" r="1.2" fill="#FFF" />
      <ellipse cx="59" cy="48" rx="4.5" ry="2.8" fill="#ECA99B" opacity="0.6" />
      {/* Beak */}
      <ellipse cx="83" cy="46" rx="9" ry="5" fill="#E08370" stroke="#823628" strokeWidth="2" />
      {mood === 'cheering' && (
        <path d="M77 47 L89 47" stroke="#823628" strokeWidth="1.6" strokeLinecap="round" />
      )}
      {/* Little chef/apron bow */}
      <path d="M54 63 Q60 68 66 63" fill="none" stroke="#183F3B" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#183F3B" />
      <path d="M6 25c3.5-4.5 7-4.5 10.5 0s7 4.5 10.5 0 4-3 7-1" stroke="#91C9B5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="14" r="6.5" fill="#F6CE75" />
      <circle cx="17.8" cy="13" r="1.1" fill="#183F3B" />
      <circle cx="22.2" cy="13" r="1.1" fill="#183F3B" />
      <path d="M18 16.3c1.2 1.1 2.8 1.1 4 0" stroke="#183F3B" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </svg>
  );
}
