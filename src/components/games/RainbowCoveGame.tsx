/* Flagship Game 4: Rainbow Cove Art Studio (BabyBus-inspired Color-by-Number & Canvas)
 * Features 4 adorable Color-by-Number scenes (Friendly Dino, River Sailboat, Space Rocket,
 * Happy Butterfly) with crayon-style color picker, SparkleBurst FX, Free Draw, and Tracing. */

import { useEffect, useRef, useState } from 'react';
import { Undo2, Trash2, Printer, Check, Paintbrush, Sparkles, PenTool } from 'lucide-react';
import { SparkleBurst } from '@/components/games/CelebrationFX';
import { playChime } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

const PALETTE = ['#183F3B', '#91C9B5', '#F6CE75', '#ECA99B', '#5AAFD6', '#C9634F', '#FFFFFF'];

const CBN_KEY = [
  { num: 1, color: '#5AAFD6', label: 'Sky Blue', labelEs: 'Azul' },
  { num: 2, color: '#91C9B5', label: 'River Mint', labelEs: 'Menta' },
  { num: 3, color: '#F6CE75', label: 'Honey Gold', labelEs: 'Miel' },
  { num: 4, color: '#ECA99B', label: 'Coral Pink', labelEs: 'Coral' },
];

type SceneId = 'dino' | 'boat' | 'rocket' | 'butterfly';

export default function RainbowCoveGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const defaultScene: SceneId = config.theme === 'dinosaurs' ? 'dino' : config.theme === 'space' ? 'rocket' : 'boat';
  const [tab, setTab] = useState<'fill' | 'draw' | 'trace'>('fill');
  const [scene, setScene] = useState<SceneId>(defaultScene);
  const [brushColor, setBrushColor] = useState('#91C9B5');
  const [brushSize, setBrushSize] = useState(12);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [selectedNum, setSelectedNum] = useState(1);
  const [burst, setBurst] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<string[]>([]);

  useEffect(() => {
    if (tab !== 'draw' && tab !== 'trace') return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    if (tab === 'trace') {
      ctx.save();
      ctx.strokeStyle = '#91C9B5';
      ctx.lineWidth = 6;
      ctx.setLineDash([4, 14]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 40; x <= 560; x += 4) {
        const y = 105 + Math.sin((x - 40) / 38) * 42;
        if (x === 40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let x = 40; x <= 560; x += 6) {
        const y = 235 + (Math.floor((x - 40) / 60) % 2 === 0 ? -24 : 24);
        if (x === 40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    historyRef.current = [c.toDataURL()];
  }, [tab]);

  const startStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const c = canvasRef.current;
    if (c) historyRef.current.push(c.toDataURL());
  };

  const undo = () => {
    const c = canvasRef.current;
    if (!c || historyRef.current.length <= 1) return;
    historyRef.current.pop();
    const img = new Image();
    img.onload = () => {
      const ctx = c.getContext('2d');
      ctx?.clearRect(0, 0, c.width, c.height);
      ctx?.drawImage(img, 0, 0);
    };
    img.src = historyRef.current[historyRef.current.length - 1];
  };

  const fillRegion = (id: string, expectedNum: number, totalRegions: number) => {
    const key = `${scene}:${id}`;
    const picked = CBN_KEY.find((k) => k.num === selectedNum)!;
    const nextFills = { ...fills, [key]: picked.color };
    setFills(nextFills);
    if (selectedNum === expectedNum) {
      playChime('pop', config.soundEnabled);
      onTrial('independent', undefined, `Color-by-number ${scene}:${id}`);
    } else {
      playChime('tap', config.soundEnabled);
      onTrial('prompted', undefined, 'Creative color choice');
    }
    const filledCount = Object.keys(nextFills).filter((k) => k.startsWith(`${scene}:`)).length;
    if (filledCount >= totalRegions) {
      setBurst(true);
      playChime('celebrate', config.soundEnabled);
      setTimeout(() => setBurst(false), 700);
    }
  };

  const f = (id: string, fallback = '#FFFFFF') => fills[`${scene}:${id}`] ?? fallback;

  const printStudio = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    if (tab === 'fill') {
      const svg = document.getElementById('rainbow-cove-svg')?.outerHTML ?? '';
      win.document.write(`<!doctype html><html><body style="margin:24px;text-align:center">${svg}<p style="font-family:sans-serif;color:#666;font-size:12px">DoodleRaft Rainbow Cove printable</p></body></html>`);
    } else {
      const url = canvasRef.current?.toDataURL() ?? '';
      win.document.write(`<!doctype html><html><body style="margin:24px;text-align:center"><img src="${url}" style="max-width:100%;border:1px solid #ccc"/></body></html>`);
    }
    win.document.close();
    win.print();
  };

  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-coral-50 via-cream-50 to-mint-50 p-5 sm:p-8 border-4 border-white shadow-float space-y-5">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-cream-300 shadow-soft">
          {([
            ['fill', Paintbrush, es ? 'Color por número' : 'Color-by-Number'],
            ['draw', Sparkles, es ? 'Dibujo libre' : 'Free Draw'],
            ['trace', PenTool, es ? 'Trazar caminos' : 'Tracing Paths'],
          ] as const).map(([id, Icon, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                tab === id ? 'bg-forest-700 text-cream-50' : 'text-forest-600 hover:bg-cream-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {tab === 'fill' && (
            <div className="flex gap-1 bg-white p-1 rounded-2xl border border-cream-300">
              {([
                ['dino', '🦕 Dino'],
                ['boat', '⛵ Boat'],
                ['rocket', '🚀 Rocket'],
                ['butterfly', '🦋 Butterfly'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setScene(id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition ${scene === id ? 'bg-honey-300 text-forest-900' : 'text-forest-600 hover:bg-cream-100'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <button onClick={printStudio} className="btn-secondary text-xs">
            <Printer className="w-4 h-4" /> {es ? 'Imprimir' : 'Print'}
          </button>
        </div>
      </div>

      {tab === 'fill' ? (
        <div className="grid md:grid-cols-4 gap-5 items-center">
          <div className="space-y-2.5 bg-white rounded-3xl p-4 border-2 border-cream-300 shadow-soft">
            <div className="label">{es ? 'Elige un color' : 'Pick a Color'}</div>
            {CBN_KEY.map((k) => (
              <button
                key={k.num}
                onClick={() => setSelectedNum(k.num)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl border-2 text-sm font-bold transition ${
                  selectedNum === k.num ? 'border-forest-800 bg-cream-100 scale-[1.03] shadow-soft' : 'border-cream-200 hover:border-forest-400'
                }`}
              >
                <span className="w-8 h-8 rounded-full border-2 border-forest-800/20 grid place-items-center text-sm font-black text-forest-900" style={{ backgroundColor: k.color }}>
                  {k.num}
                </span>
                <span>{es ? k.labelEs : k.label}</span>
              </button>
            ))}
          </div>

          <div className="md:col-span-3 bg-white rounded-3xl p-4 border-2 border-cream-300 shadow-card">
            <svg id="rainbow-cove-svg" viewBox="0 0 600 340" className="w-full h-auto rounded-2xl cursor-pointer">
              {scene === 'dino' && (
                <g>
                  <rect x="0" y="0" width="600" height="260" fill={f('sky', '#FDFCF9')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sky', 1, 5)} />
                  <text x="64" y="55" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">1</text>
                  <path d="M0 260 Q300 220 600 260 L600 340 L0 340 Z" fill={f('ground', '#F8F6EF')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('ground', 3, 5)} />
                  <text x="90" y="310" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                  {/* Cute Dino body & neck */}
                  <path d="M180 265 Q175 185 265 185 Q325 185 335 125 Q340 70 395 75 Q435 80 430 115 Q425 140 385 140 Q375 215 390 265 L350 265 L350 230 L300 230 L300 265 L250 265 L250 230 L215 230 L215 265 Z" fill={f('body')} stroke="#183F3B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => fillRegion('body', 2, 5)} />
                  <text x="275" y="218" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">2</text>
                  {/* Dino belly */}
                  <ellipse cx="322" cy="200" rx="34" ry="24" fill={f('belly')} stroke="#183F3B" strokeWidth="2.8" onClick={() => fillRegion('belly', 3, 5)} />
                  <text x="316" y="208" fontSize="22" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                  {/* Cute back spikes */}
                  <polygon points="215,185 230,158 245,185" fill={f('spikes')} stroke="#183F3B" strokeWidth="2.8" onClick={() => fillRegion('spikes', 4, 5)} />
                  <polygon points="255,183 272,155 288,183" fill={f('spikes')} stroke="#183F3B" strokeWidth="2.8" onClick={() => fillRegion('spikes', 4, 5)} />
                  <text x="266" y="178" fontSize="16" fontWeight="900" fill="#183F3B" pointerEvents="none">4</text>
                  <circle cx="400" cy="100" r="4.5" fill="#183F3B" pointerEvents="none" />
                  <path d="M398 115 Q408 122 418 114" stroke="#183F3B" strokeWidth="2.5" fill="none" strokeLinecap="round" pointerEvents="none" />
                </g>
              )}

              {scene === 'rocket' && (
                <g>
                  <rect x="0" y="0" width="600" height="340" fill={f('space', '#FDFCF9')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('space', 1, 5)} />
                  <text x="58" y="60" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">1</text>
                  <circle cx="130" cy="115" r="36" fill={f('planet')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('planet', 3, 5)} />
                  <text x="122" y="124" fontSize="22" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                  {/* Fins */}
                  <polygon points="245,215 200,275 255,255" fill={f('fins')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('fins', 4, 5)} />
                  <polygon points="355,215 400,275 345,255" fill={f('fins')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('fins', 4, 5)} />
                  <text x="215" y="258" fontSize="18" fontWeight="900" fill="#183F3B" pointerEvents="none">4</text>
                  {/* Rocket body */}
                  <path d="M300 45 Q365 110 355 255 L245 255 Q235 110 300 45 Z" fill={f('rocket')} stroke="#183F3B" strokeWidth="3.5" onClick={() => fillRegion('rocket', 2, 5)} />
                  <text x="292" y="228" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">2</text>
                  {/* Window */}
                  <circle cx="300" cy="145" r="28" fill={f('window')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('window', 3, 5)} />
                  <text x="292" y="153" fontSize="22" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                </g>
              )}

              {scene === 'butterfly' && (
                <g>
                  <rect x="0" y="0" width="600" height="340" fill={f('sky', '#FDFCF9')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sky', 1, 4)} />
                  <text x="58" y="55" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">1</text>
                  <ellipse cx="215" cy="135" rx="75" ry="56" fill={f('topwing')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('topwing', 4, 4)} />
                  <ellipse cx="385" cy="135" rx="75" ry="56" fill={f('topwing')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('topwing', 4, 4)} />
                  <text x="206" y="143" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">4</text>
                  <ellipse cx="230" cy="235" rx="56" ry="44" fill={f('botwing')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('botwing', 3, 4)} />
                  <ellipse cx="370" cy="235" rx="56" ry="44" fill={f('botwing')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('botwing', 3, 4)} />
                  <text x="220" y="242" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                  <rect x="284" y="95" width="32" height="170" rx="16" fill={f('body')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('body', 2, 4)} />
                  <text x="293" y="185" fontSize="22" fontWeight="900" fill="#183F3B" pointerEvents="none">2</text>
                  <circle cx="294" cy="115" r="3" fill="#183F3B" pointerEvents="none" />
                  <circle cx="306" cy="115" r="3" fill="#183F3B" pointerEvents="none" />
                </g>
              )}

              {scene === 'boat' && (
                <g>
                  <rect x="0" y="0" width="600" height="230" fill={f('sky', '#FDFCF9')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sky', 1, 5)} />
                  <text x="72" y="62" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">1</text>
                  <circle cx="500" cy="76" r="42" fill={f('sun')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sun', 3, 5)} />
                  <text x="492" y="84" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                  <path d="M0 230 Q180 175 360 230 L600 230 L600 340 L0 340 Z" fill={f('hill', '#F8F6EF')} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('hill', 2, 5)} />
                  <text x="112" y="286" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">2</text>
                  <polygon points="300,72 300,200 412,200" fill={f('sail')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('sail', 4, 5)} />
                  <text x="330" y="172" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">4</text>
                  <path d="M226 212 L424 212 L392 262 L258 262 Z" fill={f('hull')} stroke="#183F3B" strokeWidth="3.2" onClick={() => fillRegion('hull', 3, 5)} />
                  <text x="318" y="245" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
                </g>
              )}
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap bg-white rounded-2xl px-4 py-2.5 border border-cream-300 shadow-soft">
            <div className="flex items-center gap-2 flex-wrap">
              {PALETTE.map((col) => (
                <button
                  key={col}
                  onClick={() => setBrushColor(col)}
                  aria-label={`Color ${col}`}
                  className={`w-9 h-9 rounded-full border-2 transition ${brushColor === col ? 'border-forest-800 scale-110 ring-2 ring-mint-300' : 'border-cream-300'}`}
                  style={{ backgroundColor: col }}
                />
              ))}
              <input type="range" min={4} max={28} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-24 accent-forest-700 ml-2" aria-label="Brush size" />
            </div>
            <div className="flex gap-2">
              <button onClick={undo} className="btn-secondary !py-1.5 text-xs"><Undo2 className="w-3.5 h-3.5" /> Undo</button>
              <button
                onClick={() => {
                  const ctx = canvasRef.current?.getContext('2d');
                  if (ctx && canvasRef.current) {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                  }
                }}
                className="btn-secondary !py-1.5 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={600}
            height={300}
            onPointerDown={startStroke}
            onPointerMove={moveStroke}
            onPointerUp={endStroke}
            onPointerLeave={endStroke}
            className="w-full bg-white rounded-3xl border-2 border-cream-300 shadow-card touch-none cursor-crosshair"
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
        <p className="text-[11px] text-forest-500">
          {es
            ? 'Nota: El dibujo en pantalla táctil no mide agarre físico del lápiz ni escritura en papel.'
            : 'Note: Touchscreen art supports visual-motor play — it does not measure physical pencil grasp or paper handwriting.'}
        </p>
        <button
          onClick={() => onComplete(`Rainbow Cove ${tab} (${scene}) completed`)}
          className="btn-primary text-sm"
        >
          <Check className="w-4 h-4" /> {es ? 'Guardar obra de arte' : 'Save Artwork & Finish'}
        </button>
      </div>
    </div>
  );
}
