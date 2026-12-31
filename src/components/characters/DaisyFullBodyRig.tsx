/* Full-Body Articulated & Layered Daisy the Dinosaur Rig
 * Independently movable parts:
 *  - Tail (gentle wag)
 *  - Legs & Feet (boots/sandals/bare feet attachment)
 *  - Torso (breathing + attached top garment + interactive zipper/buttons)
 *  - Left & Right Arms (resting, waving, raised when dragging clothing, holding umbrella)
 *  - Head, Blinking Eyes & Gaze (looks up at clouds, toward dragged items, or at child)
 *  - Headwear & Eyewear (rainhat, sunhat, beanie, partyhat, sleepcap, sunglasses)
 * Starts completely bare of weather-specific clothing! */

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
  zipLevel?: number; // 0..100
  buttonsDone?: boolean[];
  reduceMotion?: boolean;
  className?: string;
}

const INK = '#163B34';

export default function DaisyFullBodyRig({
  worn,
  mood = 'idle',
  gaze = 'center',
  zipLevel = 100,
  buttonsDone = [true, true, true],
  reduceMotion = false,
  className = '',
}: Props) {
  const armsUp = mood === 'armsUp' || mood === 'jumping';
  const jumping = mood === 'jumping' && !reduceMotion;
  const breathing = !reduceMotion && !jumping;

  const pupilOffset =
    gaze === 'up' || mood === 'lookingUp'
      ? { x: 0, y: -3 }
      : gaze === 'left'
        ? { x: -3, y: 0 }
        : gaze === 'right'
          ? { x: 3, y: 0 }
          : { x: 0, y: 0 };

  const leftArmAngle = armsUp ? -52 : mood === 'happy' ? -24 : 0;
  const rightArmAngle = worn.hand === 'umbrella' ? -36 : armsUp ? 52 : mood === 'thinking' ? 28 : 0;

  return (
    <svg
      viewBox="0 0 280 310"
      className={`select-none overflow-visible ${jumping ? 'anim-jump' : ''} ${className}`}
      role="img"
      aria-label="Daisy the Dinosaur animated character"
    >
      {/* Ground Shadow */}
      <ellipse cx="140" cy="288" rx="64" ry="12" fill="#073D32" opacity="0.14" />

      {/* ─── Optional Backpack (behind torso) ─── */}
      {worn.backpack && (
        <g>
          <rect x="76" y="148" width="38" height="58" rx="14" fill="#F08A6C" stroke={INK} strokeWidth="3" />
          <rect x="82" y="170" width="24" height="22" rx="7" fill="#FFC438" stroke={INK} strokeWidth="2.5" />
        </g>
      )}

      {/* ─── Articulated Tail ─── */}
      <g className={breathing ? 'anim-tail' : ''}>
        <path
          d="M104 218 C72 224, 44 206, 36 184 C54 190, 78 192, 108 188 Z"
          fill="#62B58F"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Tail spikes */}
        <path d="M56 192 L50 180 L64 188 Z" fill="#FFC438" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M76 194 L72 182 L85 190 Z" fill="#FFC438" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </g>

      {/* ─── Legs & Footwear Layer ─── */}
      <g>
        {/* Left Leg */}
        <rect x="108" y="232" width="24" height="36" rx="11" fill="#62B58F" stroke={INK} strokeWidth="3.2" />
        {/* Right Leg */}
        <rect x="148" y="232" width="24" height="36" rx="11" fill="#62B58F" stroke={INK} strokeWidth="3.2" />

        {/* Bare Dino Feet (default when no footwear selected) */}
        {!worn.footwear && (
          <g>
            <ellipse cx="118" cy="272" rx="18" ry="10" fill="#62B58F" stroke={INK} strokeWidth="3" />
            <ellipse cx="162" cy="272" rx="18" ry="10" fill="#62B58F" stroke={INK} strokeWidth="3" />
          </g>
        )}

        {/* Rain Boots / Snow Boots */}
        {worn.footwear === 'boots' && (
          <g>
            <path d="M103 246 H134 V273 Q134 282 122 282 H102 Q96 282 96 274 Q96 266 103 266 Z" fill="#FFC438" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <rect x="102" y="244" width="33" height="7" rx="3.5" fill="#F08A6C" stroke={INK} strokeWidth="2.5" />
            <path d="M146 246 H177 V266 Q184 266 184 274 Q184 282 178 282 H158 Q146 282 146 273 Z" fill="#FFC438" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <rect x="145" y="244" width="33" height="7" rx="3.5" fill="#F08A6C" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {/* Sandals */}
        {worn.footwear === 'sandals' && (
          <g>
            <ellipse cx="118" cy="274" rx="19" ry="9" fill="#F08A6C" stroke={INK} strokeWidth="2.8" />
            <path d="M104 270 Q118 260 132 270" stroke="#FFC438" strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="162" cy="274" rx="19" ry="9" fill="#F08A6C" stroke={INK} strokeWidth="2.8" />
            <path d="M148 270 Q162 260 176 270" stroke="#FFC438" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* Sneakers */}
        {worn.footwear === 'sneakers' && (
          <g>
            <path d="M100 264 Q100 256 112 256 H134 V278 H98 Q96 272 100 264 Z" fill="#5AAFD6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <rect x="98" y="274" width="37" height="5" rx="2.5" fill="#FFF9EE" stroke={INK} strokeWidth="2" />
            <path d="M146 256 H168 Q180 256 180 264 Q184 272 182 278 H146 Z" fill="#5AAFD6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <rect x="145" y="274" width="37" height="5" rx="2.5" fill="#FFF9EE" stroke={INK} strokeWidth="2" />
          </g>
        )}

        {/* Slippers */}
        {worn.footwear === 'slippers' && (
          <g>
            <ellipse cx="117" cy="274" rx="19" ry="10" fill="#B8A9E6" stroke={INK} strokeWidth="2.8" />
            <circle cx="113" cy="268" r="4" fill="#FFF9EE" stroke={INK} strokeWidth="1.8" />
            <ellipse cx="163" cy="274" rx="19" ry="10" fill="#B8A9E6" stroke={INK} strokeWidth="2.8" />
            <circle cx="167" cy="268" r="4" fill="#FFF9EE" stroke={INK} strokeWidth="1.8" />
          </g>
        )}
      </g>

      {/* ─── Breathing Torso + Attached Top Clothing Layer ─── */}
      <g className={breathing ? 'anim-breathe' : ''}>
        {/* Bare Daisy Torso */}
        <ellipse cx="140" cy="192" rx="46" ry="52" fill="#62B58F" stroke={INK} strokeWidth="3.2" />
        {/* Soft Cream Belly */}
        <ellipse cx="140" cy="196" rx="28" ry="38" fill="#E9F5D8" />
        <path d="M122 182 Q140 186 158 182" stroke="#C5DFB0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M119 200 Q140 204 161 200" stroke="#C5DFB0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M123 218 Q140 222 157 218" stroke="#C5DFB0" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* ── Attached Top Garments ── */}
        {worn.top === 'raincoat' && (
          <g>
            <path d="M95 152 Q140 138 185 152 L192 232 Q140 242 88 232 Z" fill="#FFC438" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Collar */}
            <path d="M114 146 Q140 158 166 146" fill="#F2B11E" stroke={INK} strokeWidth="2.5" />
            {/* Zipper track */}
            <line x1="140" y1="152" x2="140" y2="234" stroke={INK} strokeWidth="3" strokeDasharray="4 4" />
            {/* Zipper pull moves with zipLevel (0=bottom, 100=top) */}
            <rect
              x="134"
              y={224 - Math.round((zipLevel / 100) * 68)}
              width="12"
              height="10"
              rx="3"
              fill="#006B60"
              stroke={INK}
              strokeWidth="2"
            />
            {/* Pockets */}
            <rect x="102" y="196" width="22" height="18" rx="5" fill="#F2B11E" stroke={INK} strokeWidth="2.2" />
            <rect x="156" y="196" width="22" height="18" rx="5" fill="#F2B11E" stroke={INK} strokeWidth="2.2" />
          </g>
        )}

        {worn.top === 'coat' && (
          <g>
            <path d="M93 150 Q140 136 187 150 L194 234 Q140 244 86 234 Z" fill="#2A7A6C" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Cozy Scarf */}
            <path d="M108 142 Q140 158 172 142 Q178 156 168 164 Q140 174 112 164 Z" fill="#ECA99B" stroke={INK} strokeWidth="2.8" />
            {/* Buttons */}
            {[178, 198, 218].map((by, bi) => (
              <circle
                key={by}
                cx="140"
                cy={by}
                r="6"
                fill={buttonsDone[bi] ? '#FFC438' : '#FFF9EE'}
                stroke={INK}
                strokeWidth="2.2"
              />
            ))}
          </g>
        )}

        {worn.top === 'tshirt' && (
          <g>
            <path d="M98 150 Q140 140 182 150 L184 222 Q140 228 96 222 Z" fill="#5AAFD6" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <circle cx="140" cy="184" r="13" fill="#FFC438" stroke={INK} strokeWidth="2.2" />
            <path d="M140 174 L143 181 L150 181 L144 185 L146 192 L140 188 L134 192 L136 185 L130 181 L137 181 Z" fill="#FFF9EE" />
          </g>
        )}

        {worn.top === 'windbreaker' && (
          <g>
            <path d="M95 152 Q140 138 185 152 L189 228 Q140 236 91 228 Z" fill="#91C9B5" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M95 174 H185" stroke="#FFC438" strokeWidth="7" />
            <line x1="140" y1="152" x2="140" y2="230" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {worn.top === 'swimsuit' && (
          <g>
            <path d="M104 152 L120 152 L122 174 H158 L160 152 L176 152 L180 224 Q140 234 100 224 Z" fill="#F08A6C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M103 196 Q120 190 140 196 Q160 202 177 196" stroke="#FFF9EE" strokeWidth="4" fill="none" />
          </g>
        )}

        {worn.top === 'pajamas' && (
          <g>
            <path d="M96 150 Q140 140 184 150 L186 226 Q140 234 94 226 Z" fill="#B8A9E6" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <circle cx="120" cy="176" r="4" fill="#FFC438" />
            <circle cx="158" cy="186" r="4" fill="#FFC438" />
            <circle cx="132" cy="206" r="4" fill="#FFC438" />
          </g>
        )}

        {worn.top === 'partyvest' && (
          <g>
            <path d="M98 150 Q140 140 182 150 L184 224 Q140 230 96 224 Z" fill="#F29CB8" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M126 152 L140 162 L154 152 L140 168 Z" fill="#FFC438" stroke={INK} strokeWidth="2" />
          </g>
        )}

        {worn.top === 'uniform' && (
          <g>
            <path d="M98 150 Q140 140 182 150 L184 224 Q140 230 96 224 Z" fill="#FFF9EE" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M116 150 L140 168 L164 150" fill="#2A7A6C" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {/* ─── Articulated Left Arm ─── */}
        <g transform={`rotate(${leftArmAngle} 100 158)`} style={{ transition: 'transform 260ms ease-out' }}>
          <rect
            x="66"
            y="148"
            width="38"
            height="20"
            rx="10"
            fill={worn.top === 'raincoat' ? '#FFC438' : worn.top === 'coat' ? '#2A7A6C' : '#62B58F'}
            stroke={INK}
            strokeWidth="3"
          />
          <circle cx="68" cy="158" r="10" fill="#62B58F" stroke={INK} strokeWidth="2.8" />
        </g>

        {/* ─── Articulated Right Arm (+ optional Umbrella) ─── */}
        <g transform={`rotate(${rightArmAngle} 180 158)`} style={{ transition: 'transform 260ms ease-out' }}>
          <rect
            x="176"
            y="148"
            width="38"
            height="20"
            rx="10"
            fill={worn.top === 'raincoat' ? '#FFC438' : worn.top === 'coat' ? '#2A7A6C' : '#62B58F'}
            stroke={INK}
            strokeWidth="3"
          />
          <circle cx="212" cy="158" r="10" fill="#62B58F" stroke={INK} strokeWidth="2.8" />

          {worn.hand === 'umbrella' && (
            <g transform="translate(212, 152) rotate(36)">
              <line x1="0" y1="10" x2="0" y2="-92" stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <path d="M-54 -84 Q0 -132 54 -84 Q36 -92 18 -84 Q0 -92 -18 -84 Q-36 -92 -54 -84 Z" fill="#5AAFD6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
              <path d="M0 10 Q0 22 10 22" stroke="#FFC438" strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>

      {/* ─── Head, Crest Spikes, Blinking Eyes, Mouth & Headwear ─── */}
      <g className={breathing ? 'anim-breathe' : ''}>
        {/* Cute Dino Crest Spikes */}
        <path d="M124 62 L116 42 L136 56 Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M142 58 L144 36 L158 56 Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M162 66 L176 48 L174 72 Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />

        {/* Head Base */}
        <ellipse cx="140" cy="105" rx="48" ry="44" fill="#62B58F" stroke={INK} strokeWidth="3.2" />
        {/* Rosy Cheeks */}
        <ellipse cx="108" cy="116" rx="8" ry="5" fill="#F08A6C" opacity="0.55" />
        <ellipse cx="172" cy="116" rx="8" ry="5" fill="#F08A6C" opacity="0.55" />

        {/* Eyes with Blinking & Gaze Tracking */}
        <g className={!reduceMotion ? 'anim-blink' : ''}>
          <circle cx="121" cy="100" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
          <circle cx={121 + pupilOffset.x} cy={100 + pupilOffset.y} r="5.5" fill={INK} />
          <circle cx={123 + pupilOffset.x} cy={98 + pupilOffset.y} r="2" fill="#FFFFFF" />

          <circle cx="159" cy="100" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
          <circle cx={159 + pupilOffset.x} cy={100 + pupilOffset.y} r="5.5" fill={INK} />
          <circle cx={161 + pupilOffset.x} cy={98 + pupilOffset.y} r="2" fill="#FFFFFF" />
        </g>

        {/* Contextual Mouth Expression */}
        {mood === 'happy' || mood === 'jumping' ? (
          <path d="M124 121 Q140 137 156 121 Z" fill="#E85A4F" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        ) : mood === 'tryAgain' || mood === 'thinking' ? (
          <path d="M130 124 Q140 120 150 125" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : mood === 'lookingUp' ? (
          <ellipse cx="140" cy="124" rx="6" ry="5" fill="#E85A4F" stroke={INK} strokeWidth="2.5" />
        ) : (
          <path d="M126 122 Q140 132 154 122" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        )}

        {/* Sunglasses Layer */}
        {worn.eyewear === 'sunglasses' && (
          <g>
            <rect x="106" y="90" width="28" height="18" rx="6" fill="#183F3B" stroke="#FFC438" strokeWidth="2.5" />
            <rect x="146" y="90" width="28" height="18" rx="6" fill="#183F3B" stroke="#FFC438" strokeWidth="2.5" />
            <line x1="134" y1="98" x2="146" y2="98" stroke="#FFC438" strokeWidth="3" />
          </g>
        )}

        {/* Headwear Layer */}
        {worn.hat === 'rainhat' && (
          <g>
            <path d="M92 78 Q140 42 188 78 Z" fill="#FFC438" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="140" cy="80" rx="60" ry="11" fill="#F2B11E" stroke={INK} strokeWidth="3" />
          </g>
        )}

        {worn.hat === 'sunhat' && (
          <g>
            <ellipse cx="140" cy="78" rx="64" ry="12" fill="#F6CE75" stroke={INK} strokeWidth="3" />
            <path d="M104 74 Q140 44 176 74 Z" fill="#FFF3D1" stroke={INK} strokeWidth="3" />
            <path d="M105 70 H175" stroke="#ECA99B" strokeWidth="5" />
          </g>
        )}

        {worn.hat === 'beanie' && (
          <g>
            <path d="M96 80 Q140 36 184 80 Z" fill="#E85A4F" stroke={INK} strokeWidth="3" />
            <rect x="93" y="74" width="94" height="14" rx="7" fill="#FFF9EE" stroke={INK} strokeWidth="2.8" />
            <circle cx="140" cy="40" r="10" fill="#FFF9EE" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {worn.hat === 'partyhat' && (
          <g>
            <path d="M114 74 L140 24 L166 74 Z" fill="#5AAFD6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="140" cy="22" r="8" fill="#FFC438" stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {worn.hat === 'sleepcap' && (
          <g>
            <path d="M98 78 Q140 34 196 68 Q178 82 162 76 Z" fill="#B8A9E6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="198" cy="68" r="8" fill="#FFF9EE" stroke={INK} strokeWidth="2.5" />
          </g>
        )}
      </g>
    </svg>
  );
}
