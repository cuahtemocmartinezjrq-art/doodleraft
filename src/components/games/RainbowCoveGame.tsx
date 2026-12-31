/* Flagship Game 4: Rainbow Cove Art Studio (Phase 4 Complete Upgrade)
 * Powered by ArtStudioCanvas (12 realistic tools, 24 named colors, protected outlines, undo/redo, PNG export)
 * Modes:
 *   1. Color & Bring to Life! (Boat sails, Butterfly flies, Dino walks, Fish swims, Rocket launches, Flower blooms)
 *   2. Color by Number (closed, numbered SVG regions)
 *   3. Guided Tracing & Connect-the-Dots (with protected guide outlines)
 *   4. Free Drawing Studio */

import { useState } from 'react';
import { Sparkles, Brush, PenTool, Grid, Play, Check, ArrowLeft } from 'lucide-react';
import ArtStudioCanvas from '@/components/art/ArtStudioCanvas';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

type StudioMode = 'life' | 'cbn' | 'trace' | 'free';
type LifeSubjectId = 'boat' | 'butterfly' | 'dino' | 'fish' | 'rocket' | 'flower';

const LIFE_SUBJECTS: {
  id: LifeSubjectId;
  label: string;
  labelEs: string;
  actionLabel: string;
  actionLabelEs: string;
  outlineSvg: string;
  bgClass: string;
  animStyle: string;
}[] = [
  {
    id: 'boat',
    label: 'River Boat',
    labelEs: 'Bote del Río',
    actionLabel: 'Sail Down the River!',
    actionLabelEs: '¡Navegar por el Río!',
    bgClass: 'from-[#BCE7F7] via-[#DFF4FC] to-[#87CEEB]',
    animStyle: 'animate-[dr-breathe_2.2s_ease-in-out_infinite]',
    outlineSvg: `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg"><path d="M160 330 H600 L540 420 H220 Z" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/><line x1="380" y1="330" x2="380" y2="100" stroke="#183F3B" stroke-width="7" stroke-linecap="round"/><path d="M380 110 L530 290 H380 Z" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/><path d="M370 130 L250 290 H370 Z" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/><circle cx="380" cy="375" r="22" fill="none" stroke="#183F3B" stroke-width="5"/></svg>`,
  },
  {
    id: 'butterfly',
    label: 'Butterfly',
    labelEs: 'Mariposa',
    actionLabel: 'Fly Through the Meadow!',
    actionLabelEs: '¡Volar por el Prado!',
    bgClass: 'from-[#FFF3D1] via-[#E8F7E4] to-[#DDF1DB]',
    animStyle: 'animate-[dr-puddle-jump_2s_ease-in-out_infinite]',
    outlineSvg: `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg"><ellipse cx="380" cy="270" rx="24" ry="110" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="380" cy="145" r="26" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M356 210 C220 90, 130 210, 220 290 C270 320, 340 290, 356 260 Z" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M404 210 C540 90, 630 210, 540 290 C490 320, 420 290, 404 260 Z" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M356 280 C230 300, 180 410, 280 420 C330 420, 356 350, 356 320 Z" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M404 280 C530 300, 580 410, 480 420 C430 420, 404 350, 404 320 Z" fill="none" stroke="#183F3B" stroke-width="6"/></svg>`,
  },
  {
    id: 'dino',
    label: 'Dinosaur',
    labelEs: 'Dinosaurio',
    actionLabel: 'Stomp & Walk!',
    actionLabelEs: '¡Caminar por el Bosque!',
    bgClass: 'from-[#DDF1DB] via-[#FFF9EE] to-[#B7DFBE]',
    animStyle: 'animate-[dr-puddle-jump_1.5s_ease-in-out_infinite]',
    outlineSvg: `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg"><ellipse cx="380" cy="280" rx="115" ry="90" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="480" cy="165" r="58" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M268 300 Q175 315 155 260 Q215 270 268 265" fill="none" stroke="#183F3B" stroke-width="6"/><rect x="305" y="360" width="44" height="78" rx="16" fill="none" stroke="#183F3B" stroke-width="6"/><rect x="405" y="360" width="44" height="78" rx="16" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="496" cy="152" r="9" fill="#183F3B"/></svg>`,
  },
  {
    id: 'fish',
    label: 'River Fish',
    labelEs: 'Pez del Río',
    actionLabel: 'Swim in the Lagoon!',
    actionLabelEs: '¡Nadar en la Laguna!',
    bgClass: 'from-[#A8E1F5] via-[#C9EEFA] to-[#74C4E6]',
    animStyle: 'animate-[dr-breathe_1.8s_ease-in-out_infinite]',
    outlineSvg: `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg"><ellipse cx="390" cy="260" rx="150" ry="95" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M240 260 L140 175 V345 Z" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/><circle cx="475" cy="235" r="16" fill="none" stroke="#183F3B" stroke-width="5"/><circle cx="479" cy="235" r="6" fill="#183F3B"/><path d="M350 168 Q390 105 440 168" fill="none" stroke="#183F3B" stroke-width="6"/></svg>`,
  },
  {
    id: 'rocket',
    label: 'Space Rocket',
    labelEs: 'Cohete Espacial',
    actionLabel: 'Blast Off!',
    actionLabelEs: '¡Despegar!',
    bgClass: 'from-[#183F3B] via-[#245A52] to-[#3B7C73]',
    animStyle: 'animate-[dr-puddle-jump_1.3s_ease-in-out_infinite]',
    outlineSvg: `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg"><path d="M380 80 C445 160, 455 280, 440 370 H320 C305 280, 315 160, 380 80 Z" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="380" cy="215" r="40" fill="none" stroke="#183F3B" stroke-width="6"/><path d="M320 295 L255 380 H320 Z" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/><path d="M440 295 L505 380 H440 Z" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/><path d="M345 370 L380 455 L415 370" fill="none" stroke="#183F3B" stroke-width="6" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'flower',
    label: 'River Flower',
    labelEs: 'Flor del Río',
    actionLabel: 'Bloom & Sway!',
    actionLabelEs: '¡Florecer!',
    bgClass: 'from-[#FFF9EE] via-[#EAF7E8] to-[#DDF1DB]',
    animStyle: 'animate-[dr-breathe_2.4s_ease-in-out_infinite]',
    outlineSvg: `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg"><line x1="380" y1="260" x2="380" y2="470" stroke="#183F3B" stroke-width="8" stroke-linecap="round"/><ellipse cx="325" cy="390" rx="45" ry="22" transform="rotate(-25 325 390)" fill="none" stroke="#183F3B" stroke-width="5"/><circle cx="380" cy="200" r="44" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="380" cy="120" r="42" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="456" cy="175" r="42" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="430" cy="260" r="42" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="330" cy="260" r="42" fill="none" stroke="#183F3B" stroke-width="6"/><circle cx="304" cy="175" r="42" fill="none" stroke="#183F3B" stroke-width="6"/></svg>`,
  },
];

const TRACE_GUIDE_SVG = `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg">
  <path d="M80 130 Q180 55 280 130 T480 130 T680 130" fill="none" stroke="#91C9B5" stroke-width="10" stroke-dasharray="14 14" stroke-linecap="round"/>
  <path d="M80 280 L190 210 L300 280 L410 210 L520 280 L650 210" fill="none" stroke="#5AAFD6" stroke-width="10" stroke-dasharray="12 12" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="190" cy="405" r="55" fill="none" stroke="#ECA99B" stroke-width="9" stroke-dasharray="10 12"/>
  <rect x="340" y="350" width="110" height="110" rx="14" fill="none" stroke="#F6CE75" stroke-width="9" stroke-dasharray="10 12"/>
  <polygon points="590,350 650,460 530,460" fill="none" stroke="#91C9B5" stroke-width="9" stroke-dasharray="10 12"/>
</svg>`;

const CBN_KEY = [
  { num: 1, color: '#5AAFD6', label: 'Sky Blue', labelEs: 'Azul' },
  { num: 2, color: '#91C9B5', label: 'River Mint', labelEs: 'Menta' },
  { num: 3, color: '#F6CE75', label: 'Honey Gold', labelEs: 'Miel' },
  { num: 4, color: '#ECA99B', label: 'Coral Pink', labelEs: 'Coral' },
];

export default function RainbowCoveGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [mode, setMode] = useState<StudioMode>('life');
  const [subjectId, setSubjectId] = useState<LifeSubjectId>('boat');
  const [snapshotUrl, setSnapshotUrl] = useState<string>('');
  const [aliveView, setAliveView] = useState(false);
  const [cbnFills, setCbnFills] = useState<Record<string, string>>({});
  const [selectedNum, setSelectedNum] = useState(1);
  const [burst, setBurst] = useState(false);

  const subject = LIFE_SUBJECTS.find((s) => s.id === subjectId) ?? LIFE_SUBJECTS[0];

  const handleBringToLife = () => {
    playChime('celebrate', config.soundEnabled);
    setBurst(true);
    setAliveView(true);
    onTrial('independent', undefined, `Bring My Art to Life: ${subject.label}`);
    speakPrompt(es ? `¡Mira tu ${subject.labelEs} cobrar vida!` : `Look! Your ${subject.label} came to life!`, config.language, config.soundEnabled);
    setTimeout(() => setBurst(false), 1200);
  };

  const tapCbnZone = (zoneId: string, expectedNum: number) => {
    const picked = CBN_KEY.find((k) => k.num === selectedNum)!;
    if (selectedNum === expectedNum) {
      playChime('pop', config.soundEnabled);
      setCbnFills((prev) => ({ ...prev, [zoneId]: picked.color }));
      onTrial('independent', undefined, `Color-by-number #${expectedNum}`);
    } else {
      playChime('tryAgain', config.soundEnabled);
      onTrial('incorrect');
    }
  };

  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-[#E5F6FD] via-[#FFF9EE] to-[#DDF1DB]/60 border-4 border-white shadow-float p-4 sm:p-6 space-y-4 relative overflow-hidden">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <AnimatedCharacter id="finn" size="md" mood={aliveView ? 'cheering' : 'happy'} reduceMotion={config.reduceMotion} />
          <SpeechBubble
            speaker="Finn the Fox"
            text={
              mode === 'life'
                ? (es ? `¡Colorea tu ${subject.labelEs} y míralo cobrar vida!` : `Color your ${subject.label}, then tap Bring to Life!`)
                : mode === 'cbn'
                  ? (es ? 'Empareja cada número con su color.' : 'Match each number with its color!')
                  : mode === 'trace'
                    ? (es ? 'Traza las líneas punteadas sin borrar la guía.' : 'Trace the dashed paths — guide lines stay protected!')
                    : (es ? '¡Crea tu propia obra de arte!' : 'Paint anything you imagine!')
            }
          />
        </div>
        <button
          type="button"
          onClick={() => onComplete(es ? '¡Obra de arte completada en Cala Arcoíris!' : 'Completed Rainbow Cove Art Studio session!')}
          className="btn-honey px-4 py-2.5 min-h-[44px] text-xs"
        >
          <Check className="w-4 h-4" /> {es ? 'Guardar y terminar' : 'Finish & Save'}
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'life', label: es ? 'Dar Vida al Arte' : 'Bring Art to Life', icon: Sparkles },
          { id: 'cbn', label: es ? 'Color por Número' : 'Color by Number', icon: Grid },
          { id: 'trace', label: es ? 'Trazado Guiado' : 'Guided Tracing', icon: PenTool },
          { id: 'free', label: es ? 'Dibujo Libre' : 'Free Draw', icon: Brush },
        ].map((t) => {
          const Icon = t.icon;
          const active = mode === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => { setMode(t.id as StudioMode); setAliveView(false); }}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border-2 transition ${
                active ? 'bg-forest-700 text-ivory border-forest-700 shadow-sm' : 'bg-white/95 text-forest-700 border-cream-300'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Mode 1: Bring My Art to Life */}
      {mode === 'life' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex flex-wrap gap-1.5">
              {LIFE_SUBJECTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { setSubjectId(s.id); setAliveView(false); setSnapshotUrl(''); }}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    subjectId === s.id ? 'bg-honey-300 text-forest-900 border-honey-400' : 'bg-white/90 text-forest-700 border-cream-300'
                  }`}
                >
                  {es ? s.labelEs : s.label}
                </button>
              ))}
            </div>

            {!aliveView ? (
              <button type="button" onClick={handleBringToLife} className="btn-honey px-5 py-2.5 min-h-[44px] text-xs">
                <Play className="w-4 h-4 fill-forest-900" /> {es ? subject.actionLabelEs : subject.actionLabel}
              </button>
            ) : (
              <button type="button" onClick={() => setAliveView(false)} className="btn-secondary px-4 py-2.5 min-h-[44px] text-xs">
                <ArrowLeft className="w-4 h-4" /> {es ? 'Seguir coloreando' : 'Back to Coloring'}
              </button>
            )}
          </div>

          {aliveView ? (
            <div className={`rounded-3xl bg-gradient-to-b ${subject.bgClass} border-4 border-white shadow-float h-[360px] relative overflow-hidden flex items-center justify-center`}>
              <div className={`relative w-80 h-60 flex items-center justify-center ${config.reduceMotion ? '' : subject.animStyle}`}>
                <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: subject.outlineSvg }} />
                {snapshotUrl && (
                  <img
                    src={snapshotUrl}
                    alt={`Child-colored ${subject.label}`}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                )}
              </div>
              <div className="absolute bottom-4 inset-x-0 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-xs font-extrabold text-forest-800 shadow-sm">
                  <Sparkles className="w-4 h-4 text-honey-500" />
                  {es ? `¡Tu ${subject.labelEs} está vivo!` : `Your colored ${subject.label} is alive!`}
                </span>
              </div>
            </div>
          ) : (
            <ArtStudioCanvas
              outlineSvg={subject.outlineSvg}
              reduceMotion={config.reduceMotion}
              simplifiedDefault={config.reduceMotion}
              onStrokeComplete={() => onTrial('independent', undefined, `Colored ${subject.label}`)}
              onSnapshot={setSnapshotUrl}
              title={`doodleraft-${subject.id}`}
            />
          )}
        </div>
      )}

      {/* Mode 2: Color By Number */}
      {mode === 'cbn' && (
        <div className="card p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {CBN_KEY.map((k) => (
              <button
                key={k.num}
                type="button"
                onClick={() => setSelectedNum(k.num)}
                className={`min-h-[44px] px-4 py-2 rounded-2xl border-2 text-xs font-extrabold inline-flex items-center gap-2 ${
                  selectedNum === k.num ? 'border-forest-800 ring-2 ring-honey-300 bg-white' : 'border-cream-300 bg-cream-50'
                }`}
              >
                <span style={{ backgroundColor: k.color }} className="w-5 h-5 rounded-full border border-forest-800/30" />
                #{k.num} {es ? k.labelEs : k.label}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 420 260" className="w-full max-w-lg mx-auto rounded-2xl bg-white border-2 border-cream-300">
            <rect x="0" y="0" width="420" height="175" fill={cbnFills.sky ?? '#F8FAFC'} onClick={() => tapCbnZone('sky', 1)} className="cursor-pointer" />
            <text x="50" y="45" fontSize="18" fontWeight="bold" fill="#183F3B" pointerEvents="none">1</text>
            <rect x="0" y="175" width="420" height="85" fill={cbnFills.water ?? '#F1F5F9'} onClick={() => tapCbnZone('water', 2)} className="cursor-pointer" />
            <text x="50" y="220" fontSize="18" fontWeight="bold" fill="#183F3B" pointerEvents="none">2</text>
            <path d="M120 175 H300 L275 215 H145 Z" fill={cbnFills.hull ?? '#FFFFFF'} stroke="#183F3B" strokeWidth="4" onClick={() => tapCbnZone('hull', 4)} className="cursor-pointer" />
            <text x="205" y="200" fontSize="18" fontWeight="bold" fill="#183F3B" pointerEvents="none">4</text>
            <path d="M210 45 L295 160 H210 Z" fill={cbnFills.sail ?? '#FFFFFF'} stroke="#183F3B" strokeWidth="4" onClick={() => tapCbnZone('sail', 3)} className="cursor-pointer" />
            <text x="235" y="130" fontSize="18" fontWeight="bold" fill="#183F3B" pointerEvents="none">3</text>
          </svg>
        </div>
      )}

      {/* Mode 3: Guided Tracing */}
      {mode === 'trace' && (
        <ArtStudioCanvas
          outlineSvg={TRACE_GUIDE_SVG}
          reduceMotion={config.reduceMotion}
          simplifiedDefault={config.reduceMotion}
          onStrokeComplete={() => onTrial('independent', undefined, 'Guided tracing stroke')}
          title="doodleraft-tracing"
        />
      )}

      {/* Mode 4: Free Draw */}
      {mode === 'free' && (
        <ArtStudioCanvas
          reduceMotion={config.reduceMotion}
          simplifiedDefault={config.reduceMotion}
          onStrokeComplete={() => onTrial('independent', undefined, 'Free draw stroke')}
          title="doodleraft-freedraw"
        />
      )}
    </div>
  );
}
