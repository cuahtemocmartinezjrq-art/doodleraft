/* Phase 4: Professional Interactive Art Studio Canvas Engine
 * Powers both Rainbow Cove Art Studio and "Draw on Page" for all 30 worksheets.
 * Features:
 *  - 11 realistic tools: Crayon, Marker, Paintbrush, Watercolor, Pencil, Colored Pencil, Chalk, Highlighter, Paint Bucket (flood fill), Line/Stamps, Eraser
 *  - 24 named colors + custom color picker + recently used colors
 *  - Independent drawing layer: original worksheet/coloring outlines are protected from eraser
 *  - Undo/Redo, Zoom/Pan, Left-Handed toolbar toggle, Simplified Sensory toolbar, Fullscreen, PNG Export, Print
 *  - Pointer events with Apple Pencil/stylus pressure & touch-action: none (no Safari page scroll!) */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Undo2, Redo2, Trash2, Download, Printer, ZoomIn, ZoomOut,
  Maximize2, Minimize2, Hand, Sparkles, PaintBucket, Eraser,
  Pencil, Brush, Highlighter, Minus, Star, SlidersHorizontal,
} from 'lucide-react';

export type ArtToolId =
  | 'crayon'
  | 'marker'
  | 'paintbrush'
  | 'watercolor'
  | 'pencil'
  | 'colored_pencil'
  | 'chalk'
  | 'highlighter'
  | 'bucket'
  | 'line'
  | 'stamp'
  | 'eraser';

export interface NamedColor {
  name: string;
  hex: string;
}

export const NAMED_COLORS_24: NamedColor[] = [
  { name: 'Forest Ink', hex: '#183F3B' },
  { name: 'River Teal', hex: '#006B60' },
  { name: 'Soft Mint', hex: '#91C9B5' },
  { name: 'Sage Leaf', hex: '#62B58F' },
  { name: 'Honey Gold', hex: '#FFC438' },
  { name: 'Warm Amber', hex: '#F6CE75' },
  { name: 'Sunset Orange', hex: '#F08A4B' },
  { name: 'Soft Coral', hex: '#ECA99B' },
  { name: 'Berry Red', hex: '#E04F5F' },
  { name: 'Rose Pink', hex: '#F29CB8' },
  { name: 'Lavender', hex: '#B8A9E6' },
  { name: 'Plum Purple', hex: '#7E57C2' },
  { name: 'Sky Blue', hex: '#5AAFD6' },
  { name: 'Ocean Blue', hex: '#2B7BBB' },
  { name: 'Turquoise', hex: '#38B2AC' },
  { name: 'Lime Green', hex: '#88C959' },
  { name: 'Pine Green', hex: '#2F6F4E' },
  { name: 'Chestnut Brown', hex: '#8B5A3C' },
  { name: 'Sand Tan', hex: '#D9B382' },
  { name: 'Peach', hex: '#F7C59F' },
  { name: 'Slate Gray', hex: '#64748B' },
  { name: 'Cloud Gray', hex: '#CBD5E1' },
  { name: 'Midnight', hex: '#0F172A' },
  { name: 'Snow White', hex: '#FFFFFF' },
];

const TOOLS: { id: ArtToolId; label: string; icon: typeof Brush }[] = [
  { id: 'crayon', label: 'Crayon', icon: Pencil },
  { id: 'marker', label: 'Marker', icon: Highlighter },
  { id: 'paintbrush', label: 'Paintbrush', icon: Brush },
  { id: 'watercolor', label: 'Watercolor', icon: Sparkles },
  { id: 'pencil', label: 'Pencil', icon: Pencil },
  { id: 'colored_pencil', label: 'Colored Pencil', icon: Pencil },
  { id: 'chalk', label: 'Chalk', icon: Brush },
  { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { id: 'bucket', label: 'Fill Bucket', icon: PaintBucket },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'stamp', label: 'Star Stamp', icon: Star },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
];

interface ArtStudioCanvasProps {
  /** Optional SVG markup rendered underneath as a protected outline layer */
  outlineSvg?: string;
  /** Optional width/height of internal drawing buffer */
  width?: number;
  height?: number;
  reduceMotion?: boolean;
  simplifiedDefault?: boolean;
  onStrokeComplete?: () => void;
  onSnapshot?: (dataUrl: string) => void;
  title?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function ArtStudioCanvas({
  outlineSvg,
  width = 760,
  height = 520,
  simplifiedDefault = false,
  onStrokeComplete,
  onSnapshot,
  title = 'DoodleRaft Artwork',
}: ArtStudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const undoStack = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const lastPt = useRef<{ x: number; y: number } | null>(null);
  const lineStart = useRef<{ x: number; y: number } | null>(null);
  const lineSnapshot = useRef<ImageData | null>(null);

  const [tool, setTool] = useState<ArtToolId>('crayon');
  const [color, setColor] = useState<string>('#006B60');
  const [recentColors, setRecentColors] = useState<string[]>(['#006B60', '#FFC438', '#ECA99B', '#5AAFD6']);
  const [brushSize, setBrushSize] = useState<number>(14);
  const [zoom, setZoom] = useState<number>(1);
  const [leftHanded, setLeftHanded] = useState(false);
  const [simplified, setSimplified] = useState(simplifiedDefault);
  const [fullscreen, setFullscreen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const pushHistory = useCallback(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx) return;
    undoStack.current.push(ctx.getImageData(0, 0, c.width, c.height));
    if (undoStack.current.length > 25) undoStack.current.shift();
    redoStack.current = [];
    setCanUndo(undoStack.current.length > 0);
    setCanRedo(false);
  }, []);

  const emitSnapshot = useCallback(() => {
    const c = canvasRef.current;
    if (!c || !onSnapshot) return;
    onSnapshot(c.toDataURL('image/png'));
  }, [onSnapshot]);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    undoStack.current = [];
    redoStack.current = [];
    setCanUndo(false);
    setCanRedo(false);
  }, [outlineSvg]);

  const selectColor = (hex: string) => {
    setColor(hex);
    setRecentColors((prev) => [hex, ...prev.filter((c) => c !== hex)].slice(0, 6));
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * c.width),
      y: Math.round(((e.clientY - rect.top) / rect.height) * c.height),
      pressure: e.pressure && e.pressure > 0 ? e.pressure : 0.65,
    };
  };

  const floodFill = (startX: number, startY: number, fillHex: string) => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx) return;
    if (startX < 0 || startY < 0 || startX >= c.width || startY >= c.height) return;

    const img = ctx.getImageData(0, 0, c.width, c.height);
    const data = img.data;
    const idx0 = (startY * c.width + startX) * 4;
    const [sr, sg, sb, sa] = [data[idx0], data[idx0 + 1], data[idx0 + 2], data[idx0 + 3]];
    const [fr, fg, fb] = hexToRgb(fillHex);

    if (sa > 200 && Math.abs(sr - fr) < 8 && Math.abs(sg - fg) < 8 && Math.abs(sb - fb) < 8) return;

    const match = (idx: number) =>
      Math.abs(data[idx] - sr) < 34 &&
      Math.abs(data[idx + 1] - sg) < 34 &&
      Math.abs(data[idx + 2] - sb) < 34 &&
      Math.abs(data[idx + 3] - sa) < 40;

    const stack: number[] = [startX, startY];
    const visited = new Uint8Array(c.width * c.height);

    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      const pos = y * c.width + x;
      if (x < 0 || y < 0 || x >= c.width || y >= c.height || visited[pos]) continue;
      const idx = pos * 4;
      if (!match(idx)) continue;
      visited[pos] = 1;
      data[idx] = fr;
      data[idx + 1] = fg;
      data[idx + 2] = fb;
      data[idx + 3] = 240;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    ctx.putImageData(img, 0, 0);
  };

  const drawStamp = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, hex: string) => {
    ctx.save();
    ctx.fillStyle = hex;
    ctx.strokeStyle = '#183F3B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const drawBrushSegment = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    pressure: number,
  ) => {
    const w = Math.max(2, brushSize * (tool === 'pencil' ? 0.45 + pressure * 0.5 : 0.85 + pressure * 0.3));
    ctx.save();

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = brushSize * 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (tool === 'crayon' || tool === 'chalk') {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(1, Math.ceil(dist / 2));
      ctx.fillStyle = color;
      const dots = tool === 'chalk' ? 14 : 9;
      for (let s = 0; s <= steps; s++) {
        const cx = x1 + ((x2 - x1) * s) / steps;
        const cy = y1 + ((y2 - y1) * s) / steps;
        for (let d = 0; d < dots; d++) {
          const ox = (Math.random() - 0.5) * w;
          const oy = (Math.random() - 0.5) * w;
          ctx.globalAlpha = tool === 'chalk' ? 0.28 + Math.random() * 0.25 : 0.45 + Math.random() * 0.4;
          ctx.fillRect(cx + ox, cy + oy, tool === 'chalk' ? 2.4 : 2, tool === 'chalk' ? 2.4 : 2);
        }
      }
    } else if (tool === 'paintbrush') {
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.globalAlpha = 0.65 - Math.abs(b) * 0.12;
        ctx.lineWidth = Math.max(1.5, w / 3.2);
        ctx.beginPath();
        ctx.moveTo(x1 + b * 2, y1 + b * 1.5);
        ctx.lineTo(x2 + b * 2, y2 + b * 1.5);
        ctx.stroke();
      }
    } else if (tool === 'watercolor') {
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = color;
      ctx.lineWidth = w * 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (tool === 'marker' || tool === 'highlighter') {
      ctx.globalAlpha = tool === 'highlighter' ? 0.32 : 0.62;
      ctx.strokeStyle = color;
      ctx.lineWidth = tool === 'highlighter' ? w * 1.45 : w;
      ctx.lineCap = tool === 'highlighter' ? 'butt' : 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else {
      // pencil / colored_pencil
      ctx.globalAlpha = tool === 'pencil' ? 0.72 : 0.85;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, w * 0.35);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y, pressure } = getCoords(e);
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx) return;

    pushHistory();

    if (tool === 'bucket') {
      floodFill(x, y, color);
      onStrokeComplete?.();
      emitSnapshot();
      return;
    }
    if (tool === 'stamp') {
      drawStamp(ctx, x, y, Math.max(12, brushSize * 1.3), color);
      onStrokeComplete?.();
      emitSnapshot();
      return;
    }
    if (tool === 'line') {
      drawingRef.current = true;
      lineStart.current = { x, y };
      lineSnapshot.current = ctx.getImageData(0, 0, c.width, c.height);
      return;
    }

    drawingRef.current = true;
    lastPt.current = { x, y };
    drawBrushSegment(ctx, x, y, x + 0.1, y + 0.1, pressure);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const { x, y, pressure } = getCoords(e);
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx) return;

    if (tool === 'line' && lineStart.current && lineSnapshot.current) {
      ctx.putImageData(lineSnapshot.current, 0, 0);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, brushSize * 0.65);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lineStart.current.x, lineStart.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (lastPt.current) {
      drawBrushSegment(ctx, lastPt.current.x, lastPt.current.y, x, y, pressure);
      lastPt.current = { x, y };
    }
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPt.current = null;
    lineStart.current = null;
    lineSnapshot.current = null;
    onStrokeComplete?.();
    emitSnapshot();
  };

  const undo = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx || undoStack.current.length === 0) return;
    redoStack.current.push(ctx.getImageData(0, 0, c.width, c.height));
    ctx.putImageData(undoStack.current.pop()!, 0, 0);
    setCanUndo(undoStack.current.length > 0);
    setCanRedo(true);
    emitSnapshot();
  };

  const redo = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx || redoStack.current.length === 0) return;
    undoStack.current.push(ctx.getImageData(0, 0, c.width, c.height));
    ctx.putImageData(redoStack.current.pop()!, 0, 0);
    setCanUndo(true);
    setCanRedo(redoStack.current.length > 0);
    emitSnapshot();
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, c.width, c.height);
    setConfirmClear(false);
    emitSnapshot();
  };

  const exportPng = () => {
    const c = canvasRef.current;
    if (!c) return;
    const out = document.createElement('canvas');
    out.width = c.width;
    out.height = c.height;
    const octx = out.getContext('2d')!;
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(c, 0, 0);
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
  };

  const visibleTools = simplified
    ? TOOLS.filter((t) => ['crayon', 'paintbrush', 'bucket', 'eraser'].includes(t.id))
    : TOOLS;
  const visibleColors = simplified ? NAMED_COLORS_24.slice(0, 8) : NAMED_COLORS_24;

  const toolbarBlock = (
    <div className="space-y-3 bg-cream-50/95 border border-cream-300 rounded-2xl p-3">
      {/* Tools */}
      <div className="flex flex-wrap gap-1.5">
        {visibleTools.map((t) => {
          const Icon = t.icon;
          const active = tool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              title={t.label}
              className={`min-h-[44px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 border transition ${
                active ? 'bg-forest-700 text-ivory border-forest-700 shadow-sm' : 'bg-white text-forest-700 border-cream-300 hover:border-teal-500'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* 24 Named Colors + Custom Picker + Recent */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-forest-600">
            Color: {NAMED_COLORS_24.find((c) => c.hex === color)?.name ?? color}
          </span>
          <div className="flex items-center gap-1.5">
            {recentColors.map((rc) => (
              <button
                key={rc}
                type="button"
                onClick={() => setColor(rc)}
                aria-label={`Recent color ${rc}`}
                style={{ backgroundColor: rc }}
                className={`w-6 h-6 rounded-full border-2 ${color === rc ? 'border-forest-800 scale-110' : 'border-white shadow-sm'}`}
              />
            ))}
            <label className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-700 cursor-pointer ml-1">
              <span>Custom</span>
              <input
                type="color"
                value={color}
                onChange={(e) => selectColor(e.target.value)}
                aria-label="Custom color picker"
                className="w-7 h-7 rounded-full border-0 cursor-pointer bg-transparent"
              />
            </label>
          </div>
        </div>
        <div className="grid grid-cols-8 sm:grid-cols-12 gap-1.5">
          {visibleColors.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => selectColor(c.hex)}
              title={c.name}
              aria-label={c.name}
              style={{ backgroundColor: c.hex }}
              className={`w-full aspect-square min-h-[30px] rounded-full border-2 transition ${
                color === c.hex ? 'border-forest-800 ring-2 ring-honey-300 scale-105' : 'border-white shadow-sm'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Size, History, Zoom & Accessibility Controls */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-cream-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-forest-700">Size {brushSize}px</span>
          <input
            type="range"
            min={3}
            max={36}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            aria-label="Brush thickness"
            className="w-24 accent-forest-700"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button type="button" onClick={undo} disabled={!canUndo} className="btn-secondary !py-1.5 !px-2.5 min-h-[40px] text-xs disabled:opacity-40" aria-label="Undo">
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
          <button type="button" onClick={redo} disabled={!canRedo} className="btn-secondary !py-1.5 !px-2.5 min-h-[40px] text-xs disabled:opacity-40" aria-label="Redo">
            <Redo2 className="w-3.5 h-3.5" /> Redo
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))} className="btn-ghost !p-2 min-h-[40px]" aria-label="Zoom out">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))} className="btn-ghost !p-2 min-h-[40px]" aria-label="Zoom in">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setLeftHanded((v) => !v)} className="btn-ghost !py-1.5 !px-2.5 min-h-[40px] text-xs" title="Toggle left-handed layout">
            <Hand className="w-3.5 h-3.5" /> {leftHanded ? 'Right' : 'Left'}
          </button>
          <button type="button" onClick={() => setSimplified((v) => !v)} className="btn-ghost !py-1.5 !px-2.5 min-h-[40px] text-xs" title="Sensory-friendly simple toolbar">
            <SlidersHorizontal className="w-3.5 h-3.5" /> {simplified ? 'Full' : 'Simple'}
          </button>
          <button type="button" onClick={() => setFullscreen((v) => !v)} className="btn-ghost !p-2 min-h-[40px]" aria-label="Toggle fullscreen">
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          {confirmClear ? (
            <button type="button" onClick={clearCanvas} className="btn-primary !bg-terracotta !py-1.5 !px-2.5 min-h-[40px] text-xs">
              Confirm Clear?
            </button>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="btn-ghost !py-1.5 !px-2.5 min-h-[40px] text-xs text-terracotta">
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
          <button type="button" onClick={exportPng} className="btn-secondary !py-1.5 !px-2.5 min-h-[40px] text-xs">
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button type="button" onClick={() => window.print()} className="btn-secondary !py-1.5 !px-2.5 min-h-[40px] text-xs">
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={fullscreen ? 'fixed inset-0 z-50 bg-cream-50 p-4 overflow-auto flex flex-col gap-3' : 'space-y-3'}>
      <div className={`flex flex-col gap-3 ${leftHanded ? 'lg:flex-row-reverse' : ''}`}>
        {toolbarBlock}

        {/* Protected Outline Layer + Independent Drawing Canvas */}
        <div className="rounded-3xl border-4 border-white shadow-float bg-white overflow-auto relative">
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
            className="relative w-full"
          >
            {outlineSvg && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none select-none flex items-center justify-center p-2 opacity-90"
                dangerouslySetInnerHTML={{ __html: outlineSvg }}
              />
            )}
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="w-full h-auto block relative z-10 cursor-crosshair touch-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
