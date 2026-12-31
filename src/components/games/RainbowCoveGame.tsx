/* Flagship Game 4: Rainbow Cove Art Studio
 * Real interactive HTML5 Canvas free draw + tap-to-fill coloring + color-by-number + tracing!
 * Clearly notes touchscreen drawing does not infer physical pencil grasp. */

import { useEffect, useRef, useState } from 'react';
import { Undo2, Trash2, Printer, Check, Paintbrush, Sparkles, PenTool } from 'lucide-react';
import { playChime } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

const PALETTE = ['#183F3B', '#91C9B5', '#F6CE75', '#ECA99B', '#5AAFD6', '#C9634F', '#FFFFFF'];

const CBN_KEY = [
  { num: 1, color: '#5AAFD6', label: 'Blue', labelEs: 'Azul' },
  { num: 2, color: '#91C9B5', label: 'Mint', labelEs: 'Menta' },
  { num: 3, color: '#F6CE75', label: 'Honey', labelEs: 'Miel' },
  { num: 4, color: '#ECA99B', label: 'Coral', labelEs: 'Coral' },
];

export default function RainbowCoveGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const [tab, setTab] = useState<'fill' | 'draw' | 'trace'>('fill');
  const [brushColor, setBrushColor] = useState('#91C9B5');
  const [brushSize, setBrushSize] = useState(10);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [selectedNum, setSelectedNum] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<string[]>([]);

  const regions = [
    { id: 'sky', num: 1, label: 'Sky' },
    { id: 'hill', num: 2, label: 'Hill' },
    { id: 'sun', num: 3, label: 'Sun' },
    { id: 'sail', num: 4, label: 'Sail' },
    { id: 'boat', num: 3, label: 'Boat' },
  ];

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
      ctx.lineWidth = 5;
      ctx.setLineDash([4, 12]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 40; x <= 560; x += 4) {
        const y = 110 + Math.sin((x - 40) / 38) * 42;
        if (x === 40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let x = 40; x <= 560; x += 6) {
        const y = 240 + (Math.floor((x - 40) / 60) % 2 === 0 ? -24 : 24);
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

  const fillRegion = (id: string, expectedNum: number) => {
    const picked = CBN_KEY.find((k) => k.num === selectedNum)!;
    setFills((prev) => ({ ...prev, [id]: picked.color }));
    if (selectedNum === expectedNum) {
      playChime('success', config.soundEnabled);
      onTrial('independent', undefined, `Color-by-number region ${id}`);
    } else {
      playChime('tap', config.soundEnabled);
      onTrial('prompted', undefined, 'Creative color choice');
    }
  };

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
    <div className="rounded-3xl bg-gradient-to-b from-coral-50 via-cream-50 to-mint-50 p-5 sm:p-8 border-2 border-coral-200 shadow-card space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-cream-300 shadow-soft">
          {([
            ['fill', Paintbrush, es ? 'Color por número' : 'Color-by-Number'],
            ['draw', Sparkles, es ? 'Dibujo libre' : 'Free Draw'],
            ['trace', PenTool, es ? 'Trazar caminos' : 'Tracing Paths'],
          ] as const).map(([id, Icon, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                tab === id ? 'bg-forest-700 text-cream-50' : 'text-forest-600 hover:bg-cream-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        <button onClick={printStudio} className="btn-secondary text-xs">
          <Printer className="w-4 h-4" /> {es ? 'Imprimir arte' : 'Print Art'}
        </button>
      </div>

      {tab === 'fill' ? (
        <div className="grid md:grid-cols-4 gap-5 items-center">
          <div className="space-y-2.5 bg-white rounded-2xl p-4 border border-cream-300 shadow-soft">
            <div className="label">{es ? 'Clave de colores' : 'Color Key'}</div>
            {CBN_KEY.map((k) => (
              <button
                key={k.num}
                onClick={() => setSelectedNum(k.num)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 text-sm font-bold transition ${
                  selectedNum === k.num ? 'border-forest-700 bg-cream-100 scale-[1.02]' : 'border-cream-200 hover:border-forest-300'
                }`}
              >
                <span className="w-7 h-7 rounded-full border border-forest-700/20 grid place-items-center text-xs font-black text-forest-900" style={{ backgroundColor: k.color }}>
                  {k.num}
                </span>
                <span>{es ? k.labelEs : k.label}</span>
              </button>
            ))}
          </div>

          <div className="md:col-span-3 bg-white rounded-3xl p-4 border-2 border-cream-300 shadow-soft">
            <svg id="rainbow-cove-svg" viewBox="0 0 600 320" className="w-full h-auto rounded-2xl cursor-pointer">
              {/* Sky */}
              <rect x="0" y="0" width="600" height="220" fill={fills.sky ?? '#FDFCF9'} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sky', 1)} />
              <text x="80" y="65" fontSize="26" fontWeight="900" fill="#183F3B" pointerEvents="none">1</text>
              {/* Sun */}
              <circle cx="500" cy="74" r="44" fill={fills.sun ?? '#FFFFFF'} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sun', 3)} />
              <text x="492" y="83" fontSize="26" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
              {/* Hills */}
              <path d="M0 220 Q180 140 360 220 L600 220 L600 320 L0 320 Z" fill={fills.hill ?? '#F8F6EF'} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('hill', 2)} />
              <text x="120" y="270" fontSize="26" fontWeight="900" fill="#183F3B" pointerEvents="none">2</text>
              {/* Sail */}
              <polygon points="300,72 300,192 405,192" fill={fills.sail ?? '#FFFFFF'} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('sail', 4)} />
              <text x="328" y="168" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">4</text>
              {/* Boat hull */}
              <path d="M230 202 L420 202 L390 250 L260 250 Z" fill={fills.boat ?? '#FFFFFF'} stroke="#183F3B" strokeWidth="3" onClick={() => fillRegion('boat', 3)} />
              <text x="318" y="236" fontSize="24" fontWeight="900" fill="#183F3B" pointerEvents="none">3</text>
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
                  className={`w-8 h-8 rounded-full border-2 transition ${brushColor === col ? 'border-forest-800 scale-110 ring-2 ring-mint-300' : 'border-cream-300'}`}
                  style={{ backgroundColor: col }}
                />
              ))}
              <input
                type="range"
                min={4}
                max={26}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-24 accent-forest-700 ml-2"
                aria-label="Brush size"
              />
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
            className="w-full bg-white rounded-3xl border-2 border-cream-300 shadow-soft touch-none cursor-crosshair"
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
          onClick={() => onComplete(`Rainbow Cove ${tab} completed (${Object.keys(fills).length}/${regions.length} regions filled)`)}
          className="btn-primary text-sm"
        >
          <Check className="w-4 h-4" /> {es ? 'Guardar obra de arte' : 'Save Artwork & Finish'}
        </button>
      </div>
    </div>
  );
}
