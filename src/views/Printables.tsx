/* Section 4: Comprehensive Worksheet Library
 * Connects all 20 procedural SVG generators to the active Session Plan and AI Copilot. */

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, RefreshCw, Search, Plus, Check, X, Sparkles } from 'lucide-react';
import { WORKSHEETS, goalAreas, type Worksheet, type DisciplineKey } from '@/lib/worksheets';
import { useStudio } from '@/lib/store';
import type { StudioView } from '@/views/Studio';

const DISCIPLINES: (DisciplineKey | 'All')[] = ['All', 'OT', 'SLP', 'PT', 'ABA'];

export default function Printables({ goView }: { goView?: (v: StudioView) => void }) {
  const { addActivityToPlan } = useStudio();
  const [discipline, setDiscipline] = useState<DisciplineKey | 'All'>('All');
  const [area, setArea] = useState('All');
  const [query, setQuery] = useState('');
  const [pack, setPack] = useState<string[]>([]);
  const [preview, setPreview] = useState<Worksheet | null>(null);
  const [variant, setVariant] = useState('');
  const [seed, setSeed] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);

  const areas = useMemo(() => {
    const set = new Set<string>();
    WORKSHEETS.forEach((w) => {
      if (discipline === 'All') goalAreas(w).forEach((a) => set.add(a));
      else (w.areas[discipline] ?? []).forEach((a) => set.add(a));
    });
    return ['All', ...Array.from(set).sort()];
  }, [discipline]);

  const filtered = useMemo(
    () =>
      WORKSHEETS.filter((w) => {
        if (discipline !== 'All' && !w.areas[discipline]) return false;
        if (area !== 'All' && !goalAreas(w).includes(area)) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            w.title.toLowerCase().includes(q) ||
            w.description.toLowerCase().includes(q) ||
            goalAreas(w).some((a) => a.toLowerCase().includes(q))
          );
        }
        return true;
      }),
    [discipline, area, query]
  );

  const printSheets = (items: { ws: Worksheet; v: string }[]) => {
    const svgs = items.map(({ ws, v }) => ws.generate(v));
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(
      `<!doctype html><html><head><title>DoodleRaft printables</title><style>@page{margin:.4in}body{margin:0}.pg{page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto}svg{width:100%;height:auto;display:block}</style></head><body>${svgs.map((s) => `<div class="pg">${s}</div>`).join('')}</body></html>`
    );
    win.document.close();
    win.print();
  };

  const openPreview = (ws: Worksheet) => {
    setPreview(ws);
    setVariant(ws.variants?.[0]?.value ?? '');
    setSeed((s) => s + 1);
  };

  const addToPlan = (ws: Worksheet) => {
    const primaryDisc = (Object.keys(ws.areas)[0] as DisciplineKey) ?? 'OT';
    addActivityToPlan({
      id: `act-${Date.now().toString(36)}`,
      type: 'worksheet',
      title: ws.title,
      titleEs: ws.title,
      discipline: primaryDisc,
      goalLabel: goalAreas(ws)[0] ?? 'Printable Practice',
      minutes: ws.minutes || 6,
      materials: ['Printed sheet', 'pencils or crayons'],
      instructions: [`Print "${ws.title}" and pair with hands-on materials.`],
      cueingOptions: ['Visual boundary', 'Model first item'],
      simplifyTip: 'Fold page to reduce visual load.',
      challengeTip: 'Fade cues and add carrier sentences or copying.',
      measurableCriteria: `Completes ${ws.title} with clinician-recorded assistance level.`,
      worksheetId: ws.id,
    });
    setAddedId(ws.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const previewSvg = useMemo(
    () => (preview ? preview.generate(variant) : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [preview, variant, seed]
  );

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-black text-3xl text-forest-800">Worksheet Library</h1>
          <p className="text-forest-500 text-sm mt-1">
            Goal-based, freshly randomized printable resources. Pair with hands-on practice — never a replacement for clinical judgment.
          </p>
        </div>
        <div className="flex gap-2">
          {goView && (
            <button onClick={() => goView('copilot')} className="btn-secondary text-xs">
              <Sparkles className="w-3.5 h-3.5" /> Customize with AI
            </button>
          )}
          {pack.length > 0 && (
            <button
              onClick={() => printSheets(pack.map((id) => WORKSHEETS.find((w) => w.id === id)!).map((ws) => ({ ws, v: ws.variants?.[0]?.value ?? '' })))}
              className="btn-primary text-xs"
            >
              <Printer className="w-4 h-4" /> Print Pack ({pack.length})
            </button>
          )}
        </div>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {DISCIPLINES.map((d) => (
            <button
              key={d}
              onClick={() => {
                setDiscipline(d);
                setArea('All');
              }}
              className={`chip ${discipline === d ? 'chip-active' : ''}`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={area} onChange={(e) => setArea(e.target.value)} className="input !w-auto !py-1.5 text-xs">
            {areas.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Goal Areas' : a}</option>)}
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-forest-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search worksheets…" className="input !pl-8 !py-1.5 !w-48 text-xs" />
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((ws) => {
          const inPack = pack.includes(ws.id);
          const added = addedId === ws.id;
          return (
            <div key={ws.id} className="card p-4 flex flex-col justify-between gap-3 hover:border-mint-300 transition">
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{ws.emoji}</span>
                  <span className="badge bg-cream-200 text-forest-700 text-[10px]">{Object.keys(ws.areas).join(' · ')}</span>
                </div>
                <h3 className="font-display font-extrabold text-forest-800 text-base">{ws.title}</h3>
                <p className="text-xs text-forest-500 leading-relaxed">{ws.description}</p>
              </div>
              <div className="flex gap-1.5 flex-wrap pt-1">
                <button onClick={() => openPreview(ws)} className="btn-secondary !py-1.5 !px-2.5 text-xs flex-1">
                  Preview
                </button>
                <button onClick={() => addToPlan(ws)} className="btn-mint !py-1.5 !px-2.5 text-xs">
                  {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  Plan
                </button>
                <button
                  onClick={() => setPack((p) => (inPack ? p.filter((x) => x !== ws.id) : [...p, ws.id]))}
                  className={`chip !py-1 !px-2 text-[11px] ${inPack ? 'chip-active' : ''}`}
                  title={`Add ${ws.title} to pack`}
                >
                  <Printer className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {preview && createPortal(
        <div className="fixed inset-0 z-50 bg-forest-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6" onClick={() => setPreview(null)}>
          <div className="card w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-float" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-cream-200 bg-white">
              <div className="min-w-0 pr-2">
                <h3 className="font-display font-extrabold text-base sm:text-lg text-forest-800 truncate">{preview.title}</h3>
                <p className="text-xs text-forest-500 truncate">{preview.description}</p>
              </div>
              <button onClick={() => setPreview(null)} className="p-2 rounded-xl hover:bg-cream-200 shrink-0" aria-label="Close preview">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 sm:p-4 flex items-center justify-between gap-2 flex-wrap bg-cream-50 border-b border-cream-200">
              <div className="flex gap-2 items-center flex-wrap">
                {preview.variants && (
                  <select value={variant} onChange={(e) => setVariant(e.target.value)} className="input !w-auto !py-1.5 text-xs">
                    {preview.variants.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
                  </select>
                )}
                <button onClick={() => setSeed((s) => s + 1)} className="btn-secondary !py-1.5 text-xs">
                  <RefreshCw className="w-3.5 h-3.5" /> New Version
                </button>
              </div>
              <button onClick={() => printSheets([{ ws: preview, v: variant }])} className="btn-primary !py-1.5 text-xs">
                <Printer className="w-3.5 h-3.5" /> Print PDF
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3 sm:p-6 bg-cream-100 flex justify-center items-start">
              <div className="w-full max-w-lg shadow-card bg-white rounded-xl overflow-hidden" dangerouslySetInnerHTML={{ __html: previewSvg }} />
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
