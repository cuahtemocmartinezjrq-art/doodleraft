/* Full-Body Watercolor Daisy the Dinosaur Rig + Layered Clothing & Fasteners
 * Uses the lush watercolor `daisy-bare.png` illustration (zero clothes by default)
 * with soft-shaded SVG garment overlays aligned to Daisy's head, eyes, torso, hands, and feet.
 * Falls back gracefully to vector Daisy if the image cannot load. */

import { useState } from 'react';

export interface DaisyWornLayers {
  top?: 'raincoat' | 'coat' | 'tshirt' | 'windbreaker' | 'swimsuit' | 'pajamas' | 'partyvest' | 'uniform';
  hat?: 'rainhat' | 'sunhat' | 'beanie' | 'partyhat' | 'sleepcap';
  footwear?: 'boots' | 'sandals' | 'sneakers' | 'slippers';
  eyewear?: 'sunglasses';
  hand?: 'umbrella';
  backpack?: boolean;
}

export type DaisyMood = 'idle' | 'lookingUp' | 'armsUp' | 'happy' | 'thinking' | 'jumping' | 'tryAgain';

interface Props {
  worn: DaisyWornLayers;
  mood?: DaisyMood;
  gaze?: 'center' | 'up' | 'left' | 'right';
  zipLevel?: number;
  buttonsDone?: boolean[];
  reduceMotion?: boolean;
  className?: string;
}

const base = import.meta.env.BASE_URL;
const INK = '#2C241E';

export default function DaisyFullBodyRig({
  worn,
  mood = 'idle',
  zipLevel = 100,
  buttonsDone = [true, true, true],
  reduceMotion = false,
  className = '',
}: Props) {
  const [imgFailed, setImgFailed] = useState(false);

  const jumping = mood === 'jumping' && !reduceMotion;
  const breathing = !reduceMotion && !jumping;
  const armsUp = mood === 'armsUp';

  return (
    <div
      className={`relative select-none ${jumping ? 'anim-jump' : breathing ? 'anim-breathe' : ''} ${
        armsUp ? 'scale-[1.04] -translate-y-1 transition-transform duration-200' : 'transition-transform duration-200'
      } ${className}`}
      role="img"
      aria-label="Daisy the Dinosaur animated character"
    >
      {/* Ground Shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-1/2 -translate-x-1/2 w-3/5 h-4 rounded-full bg-forest-900/20 blur-[2px]"
      />

      {/* Lush Watercolor Bare Daisy (NO clothes until child places them!) */}
      {!imgFailed ? (
        <img
          src={`${base}art/daisy-bare.png`}
          alt="Daisy the Dinosaur"
          onError={() => setImgFailed(true)}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none relative z-10"
        />
      ) : (
        <svg viewBox="0 0 280 280" className="w-full h-full relative z-10">
          <ellipse cx="140" cy="190" rx="44" ry="48" fill="#77B673" stroke={INK} strokeWidth="3" />
          <ellipse cx="140" cy="195" rx="26" ry="34" fill="#F6E9B2" />
          <circle cx="140" cy="105" r="45" fill="#77B673" stroke={INK} strokeWidth="3" />
          <circle cx="122" cy="100" r="7" fill={INK} />
          <circle cx="158" cy="100" r="7" fill={INK} />
          <path d="M124 120 Q140 132 156 120" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      )}

      {/* Layered Watercolor-Shaded Clothing & Fastener Overlay */}
      <svg
        viewBox="0 0 280 280"
        className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
      >
        <defs>
          <linearGradient id="drRaincoatGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD65A" />
            <stop offset="100%" stopColor="#F0B11A" />
          </linearGradient>
          <linearGradient id="drWinterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B8D7B" />
            <stop offset="100%" stopColor="#1D5C50" />
          </linearGradient>
          <filter id="drGarmentShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#163B34" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* ─── Backpack Straps ─── */}
        {worn.backpack && (
          <g filter="url(#drGarmentShadow)">
            <path d="M106 150 Q100 185 104 214" stroke="#E06D53" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M174 150 Q180 185 176 214" stroke="#E06D53" strokeWidth="7" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* ─── Top Garments (aligned to Daisy's torso y=148..232) ─── */}
        {worn.top === 'raincoat' && (
          <g filter="url(#drGarmentShadow)">
            {/* Sleeves */}
            <path d="M104 150 L74 136 L82 158 L106 168 Z" fill="url(#drRaincoatGrad)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M176 150 L204 136 L196 158 L174 168 Z" fill="url(#drRaincoatGrad)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            {/* Coat Body */}
            <path
              d="M102 148 Q140 158 178 148 L186 226 Q140 238 94 226 Z"
              fill="url(#drRaincoatGrad)"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Collar */}
            <path d="M112 144 Q140 160 168 144 L158 158 Q140 164 122 158 Z" fill="#F5BA26" stroke={INK} strokeWidth="2.2" />
            {/* Pockets */}
            <rect x="103" y="192" width="22" height="18" rx="5" fill="#F5BA26" stroke={INK} strokeWidth="2" />
            <rect x="155" y="192" width="22" height="18" rx="5" fill="#F5BA26" stroke={INK} strokeWidth="2" />
            {/* Interactive Zipper Track & Pull */}
            <line x1="140" y1="158" x2="140" y2="228" stroke={INK} strokeWidth="2.4" strokeDasharray="3 3" />
            <rect
              x="134"
              y={218 - Math.round((zipLevel / 100) * 56)}
              width="12"
              height="10"
              rx="3"
              fill="#006B60"
              stroke={INK}
              strokeWidth="2"
            />
          </g>
        )}

        {worn.top === 'coat' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M104 150 L74 136 L82 158 L106 168 Z" fill="url(#drWinterGrad)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M176 150 L204 136 L196 158 L174 168 Z" fill="url(#drWinterGrad)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M100 148 Q140 158 180 148 L188 228 Q140 240 92 228 Z" fill="url(#drWinterGrad)" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            {/* Cozy Scarf */}
            <path d="M110 142 Q140 158 170 142 Q174 156 164 164 Q140 172 116 164 Z" fill="#ECA99B" stroke={INK} strokeWidth="2.3" />
            {[178, 196, 214].map((by, bi) => (
              <circle key={by} cx="140" cy={by} r="5.5" fill={buttonsDone[bi] ? '#FFC438' : '#FFF9EE'} stroke={INK} strokeWidth="2" />
            ))}
          </g>
        )}

        {worn.top === 'tshirt' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M103 150 L84 142 L88 160 L105 166 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.4" />
            <path d="M177 150 L196 142 L192 160 L175 166 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.4" />
            <path d="M103 148 Q140 158 177 148 L180 218 Q140 226 100 218 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="140" cy="184" r="12" fill="#FFC438" stroke={INK} strokeWidth="2" />
          </g>
        )}

        {worn.top === 'windbreaker' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M102 148 Q140 158 178 148 L184 224 Q140 234 96 224 Z" fill="#91C9B5" stroke={INK} strokeWidth="2.5" />
            <path d="M100 176 H180" stroke="#FFC438" strokeWidth="6" />
          </g>
        )}

        {worn.top === 'swimsuit' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M108 150 L122 150 L124 170 H156 L158 150 L172 150 L176 220 Q140 230 104 220 Z" fill="#F08A6C" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {worn.top === 'pajamas' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M102 148 Q140 158 178 148 L182 224 Q140 232 98 224 Z" fill="#B8A9E6" stroke={INK} strokeWidth="2.5" />
            <circle cx="122" cy="178" r="4" fill="#FFC438" />
            <circle cx="156" cy="190" r="4" fill="#FFC438" />
            <circle cx="132" cy="208" r="4" fill="#FFC438" />
          </g>
        )}

        {worn.top === 'partyvest' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M104 148 Q140 158 176 148 L180 220 Q140 228 100 220 Z" fill="#F29CB8" stroke={INK} strokeWidth="2.5" />
            <path d="M126 152 L140 162 L154 152 L140 168 Z" fill="#FFC438" stroke={INK} strokeWidth="2" />
          </g>
        )}

        {worn.top === 'uniform' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M103 148 Q140 158 177 148 L180 220 Q140 228 100 220 Z" fill="#FFF9EE" stroke={INK} strokeWidth="2.5" />
            <path d="M118 148 L140 166 L162 148" fill="#2A7A6C" stroke={INK} strokeWidth="2.2" />
          </g>
        )}

        {/* ─── Footwear (aligned to Daisy's left & right feet y=224..256) ─── */}
        {worn.footwear === 'boots' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M98 226 H128 V248 Q128 256 116 256 H95 Q89 256 90 248 Q91 242 98 242 Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="97" y="224" width="32" height="6" rx="3" fill="#F08A6C" stroke={INK} strokeWidth="2" />
            <path d="M150 226 H180 V242 Q187 242 188 248 Q189 256 183 256 H162 Q150 256 150 248 Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="149" y="224" width="32" height="6" rx="3" fill="#F08A6C" stroke={INK} strokeWidth="2" />
          </g>
        )}

        {worn.footwear === 'sandals' && (
          <g filter="url(#drGarmentShadow)">
            <ellipse cx="110" cy="249" rx="18" ry="8" fill="#F08A6C" stroke={INK} strokeWidth="2.4" />
            <ellipse cx="168" cy="249" rx="18" ry="8" fill="#F08A6C" stroke={INK} strokeWidth="2.4" />
          </g>
        )}

        {worn.footwear === 'sneakers' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M93 242 Q93 234 106 234 H128 V254 H91 Q89 248 93 242 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.5" />
            <path d="M150 234 H172 Q185 234 185 242 Q187 248 185 254 H150 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {worn.footwear === 'slippers' && (
          <g filter="url(#drGarmentShadow)">
            <ellipse cx="110" cy="249" rx="19" ry="9" fill="#B8A9E6" stroke={INK} strokeWidth="2.4" />
            <ellipse cx="168" cy="249" rx="19" ry="9" fill="#B8A9E6" stroke={INK} strokeWidth="2.4" />
          </g>
        )}

        {/* ─── Sunglasses (aligned to Daisy's eyes y=88..112) ─── */}
        {worn.eyewear === 'sunglasses' && (
          <g filter="url(#drGarmentShadow)">
            <rect x="99" y="88" width="32" height="22" rx="8" fill="#183F3B" stroke="#FFC438" strokeWidth="2.6" />
            <rect x="145" y="88" width="32" height="22" rx="8" fill="#183F3B" stroke="#FFC438" strokeWidth="2.6" />
            <line x1="131" y1="97" x2="145" y2="97" stroke="#FFC438" strokeWidth="3.2" />
          </g>
        )}

        {/* ─── Headwear (aligned to Daisy's head y=24..72) ─── */}
        {worn.hat === 'rainhat' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M90 68 Q138 30 186 68 Z" fill="url(#drRaincoatGrad)" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <ellipse cx="138" cy="70" rx="58" ry="11" fill="#F2B11E" stroke={INK} strokeWidth="2.6" />
          </g>
        )}

        {worn.hat === 'sunhat' && (
          <g filter="url(#drGarmentShadow)">
            <ellipse cx="138" cy="68" rx="64" ry="12" fill="#F6CE75" stroke={INK} strokeWidth="2.6" />
            <path d="M102 64 Q138 34 174 64 Z" fill="#FFF3D1" stroke={INK} strokeWidth="2.6" />
            <path d="M103 60 H173" stroke="#ECA99B" strokeWidth="5" />
          </g>
        )}

        {worn.hat === 'beanie' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M94 70 Q138 26 182 70 Z" fill="#E85A4F" stroke={INK} strokeWidth="2.6" />
            <rect x="91" y="64" width="94" height="14" rx="7" fill="#FFF9EE" stroke={INK} strokeWidth="2.5" />
            <circle cx="138" cy="30" r="10" fill="#FFF9EE" stroke={INK} strokeWidth="2.4" />
          </g>
        )}

        {worn.hat === 'partyhat' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M112 64 L138 14 L164 64 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="138" cy="12" r="8" fill="#FFC438" stroke={INK} strokeWidth="2.3" />
          </g>
        )}

        {worn.hat === 'sleepcap' && (
          <g filter="url(#drGarmentShadow)">
            <path d="M96 68 Q138 24 194 58 Q176 72 160 66 Z" fill="#B8A9E6" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="196" cy="58" r="8" fill="#FFF9EE" stroke={INK} strokeWidth="2.3" />
          </g>
        )}

        {/* ─── Umbrella (held in Daisy's right hand x=204, y=144) ─── */}
        {worn.hand === 'umbrella' && (
          <g transform="translate(204, 144)" filter="url(#drGarmentShadow)">
            <line x1="0" y1="10" x2="0" y2="-92" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <path d="M-54 -84 Q0 -130 54 -84 Q36 -92 18 -84 Q0 -92 -18 -84 Q-36 -92 -54 -84 Z" fill="#5AAFD6" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M0 10 Q0 22 10 22" stroke="#FFC438" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
}
