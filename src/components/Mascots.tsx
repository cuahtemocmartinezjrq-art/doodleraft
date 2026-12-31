/* Original DoodleRaft Kawaii Storybook SVG Mascots.
 * Designed with big sparkling eyes, rosy cheeks, soft rounded silhouettes, and gentle animations:
 *   - Ollie the Otter: curious, cuddly river guide (with cute outfits & little seashell)
 *   - Toby the Turtle: cozy, gentle helper with round glasses & pastel shell
 *   - Pip the Frog: bouncy little lily-pad friend with rosy cheeks & tiny sprout
 *   - Willow the Duckling: fluffy golden duckling with a tiny ribbon bow
 */

export type MascotMood = 'happy' | 'thinking' | 'cheering' | 'calm' | 'waving';

interface MascotProps {
  size?: number;
  mood?: MascotMood;
  className?: string;
  animate?: boolean;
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
  const animClass = animate ? (mood === 'cheering' ? 'animate-bob' : 'animate-float-slow') : '';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      className={`${animClass} ${className}`}
      role="img"
      aria-label="Ollie the Otter mascot"
    >
      {/* Soft shadow */}
      <ellipse cx="64" cy="116" rx="28" ry="5" fill="#183F3B" opacity="0.12" />
      {/* Fluffy tail */}
      <path d="M26 92 C10 90, 8 106, 20 110 C29 113, 39 105, 42 97" fill="#A67856" stroke="#5A3D28" strokeWidth="2.4" strokeLinecap="round" />
      {/* Feet / Rain boots */}
      {outfit?.boots ? (
        <g>
          <rect x="42" y="102" width="17" height="12" rx="6" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <rect x="69" y="102" width="17" height="12" rx="6" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
        </g>
      ) : (
        <g>
          <ellipse cx="49" cy="109" rx="10" ry="5.5" fill="#8C6244" stroke="#5A3D28" strokeWidth="2" />
          <ellipse cx="79" cy="109" rx="10" ry="5.5" fill="#8C6244" stroke="#5A3D28" strokeWidth="2" />
        </g>
      )}
      {/* Backpack */}
      {outfit?.backpack && (
        <rect x="30" y="64" width="18" height="30" rx="8" fill="#ECA99B" stroke="#183F3B" strokeWidth="2.2" />
      )}
      {/* Chubby body */}
      <ellipse cx="64" cy="84" rx="27" ry="25" fill="#B58562" stroke="#5A3D28" strokeWidth="2.4" />
      {/* Cream tummy */}
      <ellipse cx="64" cy="86" rx="17" ry="18" fill="#FAF0E2" />
      {/* Cute little scallop shell on tummy when no top */}
      {(!outfit || !outfit.top || outfit.top === 'none') && (
        <g transform="translate(64, 92)">
          <path d="M-7 2 Q0 -7 7 2 Q3 6 -3 6 Z" fill="#F6CE75" stroke="#9E6F13" strokeWidth="1.4" />
        </g>
      )}
      {/* Outfits */}
      {outfit?.top === 'tshirt' && (
        <path d="M39 74 Q64 67 89 74 L86 96 Q64 101 42 96 Z" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.2" />
      )}
      {outfit?.top === 'sweater' && (
        <path d="M37 72 Q64 65 91 72 L89 98 Q64 103 39 98 Z" fill="#ECA99B" stroke="#183F3B" strokeWidth="2.2" />
      )}
      {outfit?.top === 'raincoat' && (
        <g>
          <path d="M36 71 Q64 64 92 71 L93 101 Q64 105 35 101 Z" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <line x1="64" y1="68" x2="64" y2="103" stroke="#183F3B" strokeWidth="2" />
          <circle cx="59" cy="80" r="2.2" fill="#183F3B" />
          <circle cx="59" cy="90" r="2.2" fill="#183F3B" />
        </g>
      )}
      {outfit?.top === 'coat' && (
        <g>
          <path d="M35 71 Q64 64 93 71 L93 102 Q64 106 35 102 Z" fill="#183F3B" stroke="#0C2220" strokeWidth="2.2" />
          <line x1="64" y1="68" x2="64" y2="104" stroke="#91C9B5" strokeWidth="2.2" strokeDasharray="3 2" />
        </g>
      )}
      {/* Cozy mint bandana/scarf */}
      {(!outfit || outfit.scarf) && (
        <g>
          <path d="M41 62 Q64 71 87 62 L85 69 Q64 77 43 69 Z" fill="#91C9B5" stroke="#183F3B" strokeWidth="2" />
          <path d="M72 67 L79 83 L70 85 L66 69 Z" fill="#64B197" stroke="#183F3B" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {/* Stubby cute arms */}
      <path
        d={mood === 'cheering' || mood === 'waving' ? 'M40 76 Q24 60 30 47' : 'M40 76 Q30 83 37 92'}
        fill="none"
        stroke="#A67856"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <path
        d={mood === 'cheering' ? 'M88 76 Q104 60 98 47' : 'M88 76 Q98 83 91 92'}
        fill="none"
        stroke="#A67856"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      {/* Round little ears */}
      <circle cx="38" cy="31" r="9" fill="#A67856" stroke="#5A3D28" strokeWidth="2.2" />
      <circle cx="38" cy="31" r="4.8" fill="#F2C8B8" />
      <circle cx="90" cy="31" r="9" fill="#A67856" stroke="#5A3D28" strokeWidth="2.2" />
      <circle cx="90" cy="31" r="4.8" fill="#F2C8B8" />
      {/* Big round kawaii head */}
      <ellipse cx="64" cy="46" rx="29" ry="24" fill="#B58562" stroke="#5A3D28" strokeWidth="2.4" />
      {/* Soft cream muzzle */}
      <ellipse cx="64" cy="52" rx="17" ry="11.5" fill="#FAF0E2" />
      {/* Extra rosy cheeks */}
      <ellipse cx="42" cy="51" rx="6" ry="3.5" fill="#ECA99B" opacity="0.82" />
      <ellipse cx="86" cy="51" rx="6" ry="3.5" fill="#ECA99B" opacity="0.82" />
      {/* Little heart/button nose */}
      <ellipse cx="64" cy="48.5" rx="4.6" ry="3.2" fill="#4A2F21" />
      <ellipse cx="62.8" cy="47.5" rx="1.4" ry="0.8" fill="#FFF" opacity="0.7" />
      {/* Tiny whiskers */}
      <path d="M50 51 L38 49 M50 54 L39 56 M78 51 L90 49 M78 54 L89 56" stroke="#5A3D28" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      {/* Big sparkling kawaii eyes */}
      {mood === 'calm' ? (
        <g>
          <path d="M46 42 Q51 46 56 42" stroke="#183F3B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M72 42 Q77 46 82 42" stroke="#183F3B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g className="animate-blink">
          <circle cx="50" cy="41" r="5" fill="#183F3B" />
          <circle cx="48.4" cy="39" r="1.9" fill="#FFF" />
          <circle cx="51.8" cy="42.5" r="0.9" fill="#FFF" />
          <circle cx="78" cy="41" r="5" fill="#183F3B" />
          <circle cx="76.4" cy="39" r="1.9" fill="#FFF" />
          <circle cx="79.8" cy="42.5" r="0.9" fill="#FFF" />
        </g>
      )}
      {/* Sunglasses */}
      {outfit?.sunglasses && (
        <g>
          <rect x="41" y="35" width="19" height="12" rx="5" fill="#183F3B" />
          <rect x="68" y="35" width="19" height="12" rx="5" fill="#183F3B" />
          <line x1="60" y1="40" x2="68" y2="40" stroke="#183F3B" strokeWidth="2.5" />
        </g>
      )}
      {/* Cute ":3" or happy mouth */}
      {mood === 'cheering' ? (
        <path d="M57 54 Q64 63 71 54 Z" fill="#ECA99B" stroke="#5A3D28" strokeWidth="1.8" />
      ) : mood === 'thinking' ? (
        <circle cx="66" cy="56" r="2.2" fill="none" stroke="#5A3D28" strokeWidth="1.8" />
      ) : (
        <path d="M57 54 Q60.5 58 64 54.5 Q67.5 58 71 54" fill="none" stroke="#5A3D28" strokeWidth="2" strokeLinecap="round" />
      )}
      {/* Cute Hats */}
      {outfit?.hat === 'sunhat' && (
        <g>
          <ellipse cx="64" cy="25" rx="33" ry="6.5" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <path d="M43 24 Q64 6 85 24 Z" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <rect x="45" y="19" width="38" height="4" rx="2" fill="#ECA99B" />
        </g>
      )}
      {outfit?.hat === 'rainhat' && (
        <g>
          <path d="M37 27 Q64 6 91 27 Z" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
          <path d="M32 27 Q64 33 96 27" fill="none" stroke="#183F3B" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {outfit?.hat === 'beanie' && (
        <g>
          <path d="M38 29 Q64 5 90 29 Z" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.2" />
          <rect x="37" y="24" width="54" height="7" rx="3.5" fill="#183F3B" />
          <circle cx="64" cy="8" r="5.5" fill="#ECA99B" stroke="#183F3B" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

export function TobyTurtle({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={`animate-float-slow ${className}`} role="img" aria-label="Toby the Turtle mascot">
      <ellipse cx="60" cy="105" rx="34" ry="5" fill="#183F3B" opacity="0.1" />
      <ellipse cx="38" cy="94" rx="10" ry="6" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.2" />
      <ellipse cx="78" cy="94" rx="10" ry="6" fill="#91C9B5" stroke="#183F3B" strokeWidth="2.2" />
      {/* Rounded pastel shell */}
      <path d="M23 85 Q22 36 60 36 Q98 36 97 85 Z" fill="#42957A" stroke="#183F3B" strokeWidth="2.5" />
      <polygon points="60,44 74,55 70,73 50,73 46,55" fill="#91C9B5" stroke="#183F3B" strokeWidth="1.8" />
      <rect x="20" y="82" width="80" height="10" rx="5" fill="#F6CE75" stroke="#183F3B" strokeWidth="2.2" />
      {/* Cute big head */}
      <circle cx="94" cy="64" r="18" fill="#BDE3D5" stroke="#183F3B" strokeWidth="2.4" />
      {/* Sparkling eye */}
      <circle cx="99" cy="59" r="4.5" fill="#183F3B" />
      <circle cx="97.8" cy="57.4" r="1.7" fill="#FFF" />
      <ellipse cx="102" cy="67" rx="4.5" ry="2.8" fill="#ECA99B" opacity="0.8" />
      <path d={mood === 'cheering' ? 'M92 70 Q98 76 105 69' : 'M93 70 Q98 73.5 103 70'} fill="none" stroke="#183F3B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="99" cy="59" r="7.5" fill="none" stroke="#F6CE75" strokeWidth="2" />
    </svg>
  );
}

export function PipFrog({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={`animate-float-slow ${className}`} role="img" aria-label="Pip the Frog mascot">
      <ellipse cx="60" cy="103" rx="45" ry="10" fill="#91C9B5" stroke="#2E665E" strokeWidth="2" />
      {/* Little pink lotus flower on lily pad */}
      <circle cx="24" cy="99" r="5" fill="#ECA99B" stroke="#183F3B" strokeWidth="1.4" />
      <ellipse cx="38" cy="96" rx="12" ry="6" fill="#64B197" stroke="#183F3B" strokeWidth="2.2" />
      <ellipse cx="82" cy="96" rx="12" ry="6" fill="#64B197" stroke="#183F3B" strokeWidth="2.2" />
      <ellipse cx="60" cy="76" rx="29" ry="23" fill="#7FD1B2" stroke="#183F3B" strokeWidth="2.4" />
      <ellipse cx="60" cy="82" rx="19" ry="13.5" fill="#F1F9F6" />
      {/* Big kawaii eyes */}
      <circle cx="43" cy="47" r="13" fill="#7FD1B2" stroke="#183F3B" strokeWidth="2.4" />
      <circle cx="77" cy="47" r="13" fill="#7FD1B2" stroke="#183F3B" strokeWidth="2.4" />
      <circle cx="43" cy="46" r="8" fill="#FFF" />
      <circle cx="77" cy="46" r="8" fill="#FFF" />
      <circle cx="44" cy="46" r="4.8" fill="#183F3B" />
      <circle cx="78" cy="46" r="4.8" fill="#183F3B" />
      <circle cx="42.5" cy="44" r="1.8" fill="#FFF" />
      <circle cx="76.5" cy="44" r="1.8" fill="#FFF" />
      {/* Rosy cheeks & happy smile */}
      <ellipse cx="36" cy="68" rx="6" ry="3.5" fill="#ECA99B" opacity="0.85" />
      <ellipse cx="84" cy="68" rx="6" ry="3.5" fill="#ECA99B" opacity="0.85" />
      <path d={mood === 'cheering' ? 'M47 68 Q60 80 73 68' : 'M49 67 Q60 75 71 67'} fill="none" stroke="#183F3B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function WillowDuck({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={`animate-float-slow ${className}`} role="img" aria-label="Willow the Duckling mascot">
      <ellipse cx="60" cy="106" rx="28" ry="5" fill="#183F3B" opacity="0.1" />
      <ellipse cx="48" cy="101" rx="10" ry="5" fill="#EBB647" stroke="#9E6F13" strokeWidth="2" />
      <ellipse cx="72" cy="101" rx="10" ry="5" fill="#EBB647" stroke="#9E6F13" strokeWidth="2" />
      <ellipse cx="60" cy="76" rx="29" ry="24" fill="#FBE1A0" stroke="#9E6F13" strokeWidth="2.3" />
      <path d="M35 74 Q48 61 57 80 Q44 90 35 74 Z" fill="#F6CE75" stroke="#9E6F13" strokeWidth="2" />
      <circle cx="62" cy="44" r="22" fill="#FBE1A0" stroke="#9E6F13" strokeWidth="2.3" />
      {/* Cute little coral ribbon bow */}
      <circle cx="52" cy="24" r="4" fill="#ECA99B" stroke="#823628" strokeWidth="1.6" />
      <circle cx="60" cy="23" r="4" fill="#ECA99B" stroke="#823628" strokeWidth="1.6" />
      <circle cx="56" cy="23.5" r="2.2" fill="#F6CE75" />
      {/* Big sparkling eye */}
      <circle cx="69" cy="41" r="4.6" fill="#183F3B" />
      <circle cx="67.6" cy="39.3" r="1.7" fill="#FFF" />
      <ellipse cx="57" cy="49" rx="5.5" ry="3.2" fill="#ECA99B" opacity="0.8" />
      <ellipse cx="84" cy="46" rx="9" ry="5" fill="#ECA99B" stroke="#823628" strokeWidth="2" />
      {mood === 'cheering' && <path d="M78 47 L90 47" stroke="#823628" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  );
}

export function MiloDino({ size = 88, mood = 'happy', className = '' }: MascotProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={`animate-float-slow ${className}`} role="img" aria-label="Milo the Baby Dino mascot">
      <ellipse cx="60" cy="108" rx="30" ry="5" fill="#183F3B" opacity="0.1" />
      {/* Coral back spikes */}
      <polygon points="32,52 20,44 34,38" fill="#ECA99B" stroke="#183F3B" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="30,68 17,64 31,56" fill="#ECA99B" stroke="#183F3B" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="34,84 22,84 34,74" fill="#ECA99B" stroke="#183F3B" strokeWidth="2" strokeLinejoin="round" />
      {/* Tail */}
      <path d="M34 86 Q14 90 18 76 Q26 76 36 80" fill="#64B197" stroke="#183F3B" strokeWidth="2.2" />
      {/* Chubby body */}
      <ellipse cx="60" cy="78" rx="28" ry="25" fill="#7FD1B2" stroke="#183F3B" strokeWidth="2.4" />
      <ellipse cx="64" cy="82" rx="16" ry="17" fill="#FEF2D1" />
      {/* Feet */}
      <ellipse cx="46" cy="102" rx="10" ry="5.5" fill="#64B197" stroke="#183F3B" strokeWidth="2" />
      <ellipse cx="74" cy="102" rx="10" ry="5.5" fill="#64B197" stroke="#183F3B" strokeWidth="2" />
      {/* Big round dino head */}
      <circle cx="66" cy="44" r="24" fill="#7FD1B2" stroke="#183F3B" strokeWidth="2.4" />
      {/* Sparkling blinking eyes */}
      <g className="animate-blink">
        <circle cx="57" cy="40" r="4.6" fill="#183F3B" />
        <circle cx="55.5" cy="38.2" r="1.7" fill="#FFF" />
        <circle cx="77" cy="40" r="4.6" fill="#183F3B" />
        <circle cx="75.5" cy="38.2" r="1.7" fill="#FFF" />
      </g>
      <ellipse cx="49" cy="49" rx="5" ry="3" fill="#ECA99B" opacity="0.82" />
      <ellipse cx="83" cy="49" rx="5" ry="3" fill="#ECA99B" opacity="0.82" />
      <path d={mood === 'cheering' ? 'M59 51 Q67 60 75 51' : 'M60 51 Q67 56 74 51'} fill="none" stroke="#183F3B" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function BrandMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="13" fill="#183F3B" />
      <path d="M6 27c3.5-4.5 7-4.5 10.5 0s7 4.5 10.5 0 4-3 7-1" stroke="#91C9B5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="14" r="7.5" fill="#F6CE75" />
      <circle cx="17.3" cy="13.2" r="1.3" fill="#183F3B" />
      <circle cx="22.7" cy="13.2" r="1.3" fill="#183F3B" />
      <ellipse cx="15.2" cy="15.2" rx="1.6" ry="1" fill="#ECA99B" />
      <ellipse cx="24.8" cy="15.2" rx="1.6" ry="1" fill="#ECA99B" />
      <path d="M18 16.5c1.2 1.1 2.8 1.1 4 0" stroke="#183F3B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

