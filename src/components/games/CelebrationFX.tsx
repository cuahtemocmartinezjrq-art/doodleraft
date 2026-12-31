/* Joyful, BabyBus-style floating star & confetti burst + character speech bubble
 * Respects reduced-motion accessibility settings. */

interface BurstProps {
  active: boolean;
  reduceMotion?: boolean;
}

const PARTICLES = [
  { x: '-65px', y: '-55px', emoji: '⭐', delay: '0ms' },
  { x: '68px', y: '-50px', emoji: '✨', delay: '40ms' },
  { x: '-45px', y: '-85px', emoji: '🌟', delay: '70ms' },
  { x: '42px', y: '-88px', emoji: '💫', delay: '90ms' },
  { x: '0px', y: '-95px', emoji: '🎉', delay: '20ms' },
  { x: '-85px', y: '-15px', emoji: '🫧', delay: '60ms' },
  { x: '85px', y: '-18px', emoji: '🫧', delay: '80ms' },
];

export function SparkleBurst({ active, reduceMotion }: BurstProps) {
  if (!active || reduceMotion) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center overflow-hidden" aria-hidden="true">
      <div className="relative">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            style={{
              transform: `translate(${p.x}, ${p.y})`,
              animationDelay: p.delay,
            }}
            className="absolute text-3xl sm:text-4xl animate-ping"
          >
            {p.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SpeechBubble({ text, speaker }: { text: string; speaker?: string }) {
  return (
    <div className="relative bg-white rounded-2xl px-4 py-2.5 border-2 border-mint-200 shadow-soft text-sm font-bold text-forest-800 max-w-md animate-pop-in">
      {speaker && <span className="text-[10px] font-extrabold uppercase tracking-wider text-mint-600 block mb-0.5">{speaker}</span>}
      <span>{text}</span>
    </div>
  );
}
