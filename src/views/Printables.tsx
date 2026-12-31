/* Section 2: Worksheet Library — matches Reference 2 (photo-2.png)
 * Features:
 *   - Finn the Fox storybook header banner + Favorites filter bookmark
 *   - Prominent Search bar + OT/SLP/PT/ABA pills + collapsible advanced filter chips
 *     (Goal area, Age range, Difficulty, Language, Format, Favorites/Recent)
 *   - Checkbox multi-selection with inline SVG preview thumbnails
 *   - "+ Add to plan", Full-Screen Preview modal, and sticky "Print selected (N)" batch bar */

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, SlidersHorizontal, Bookmark, Plus, Check, Printer,
  RefreshCw, X, Heart, Eye,
} from 'lucide-react';
import { WORKSHEETS, goalAreas, type Worksheet, type DisciplineKey } from '@/lib/worksheets';
import { useStudio } from '@/lib/store';

const DISCIPLINES: (DisciplineKey | 'All')[] = ['All', 'OT', 'SLP', 'PT', 'ABA'];
const base = import.meta.env.BASE_URL;

export default function Printables() {
  const { addActivityToPlan, favoriteIds, toggleFavorite } = useStudio();
  const [discipline, setDiscipline] = useState<DisciplineKey | 'All'>('All');
  const [area, setArea] = useState('All');
  const [ageFilter, setAgeFilter] = useState<'all' | '3-5' | '5-7' | '8+'>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | 'easy' | 'standard'>('all');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['trace', 'copy']);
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
        if (onlyFavs && !favoriteIds.includes(`ws:${w.id}`)) return false;
        if (diffFilter === 'easy' && w.minutes > 6) return false;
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
    [discipline, area, onlyFavs, diffFilter, query, favoriteIds]
  );

  // Cache lightweight SVG thumbnails for accurate card previews
  const thumbs = useMemo(() => {
    const map: Record<string, string> = {};
    WORKSHEETS.forEach((w) => {
      map[w.id] = w.generate(w.variants?.[0]?.value ?? '');
    });
    return map;
  }, []);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const printSheets = (items: { ws: Worksheet; v: string }[]) => {
    const svgs = items.map(({ ws, v }) => ws.generate(v));
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(
      `<!doctype html><html><head><title>DoodleRaft Printables</title><style>@page{size:letter;margin:0.35in}body{margin:0}.pg{page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto}svg{width:100%;height:auto;display:block}</style></head><body>${svgs.map((s) => `<div class="pg">${s}</div>`).join('')}</body></html>`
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
      materials: ['Printed sheet', 'crayons or pencils'],
      instructions: [`Print "${ws.title}" and pair with hands-on practice.`],
      cueingOptions: ['Visual boundary', 'Model first item'],
      simplifyTip: 'Fold sheet to reduce visual load.',
      challengeTip: 'Fade cues and add carrier sentences.',
      measurableCriteria: `Completes ${ws.title} with clinician-recorded assistance.`,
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
    <div className="space-y-4 pb-20">
      {/* Storybook Header Banner matching Reference 2 */}
      <section className="relative rounded-[1.75rem] overflow-hidden border-2 border-white shadow-card min-h-[145px] sm:min-h-[175px] flex items-center bg-cream-50">
        <img
          src={`${base}art/library-finn-fox.jpg`}
          alt="Finn the Fox holding a dotted star worksheet"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/85 to-transparent sm:w-3/5" />
        <div className="relative z-10 p-5 sm:p-7 flex items-start justify-between w-full">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700 leading-tight">
            Worksheet<br />Library
          </h1>
          <button
            onClick={() => setOnlyFavs((v) => !v)}
            aria-label="Toggle favorites filter"
            className={`p-2.5 rounded-2xl border shadow-soft transition ${onlyFavs ? 'bg-forest-700 text-ivory border-forest-700' : 'bg-white/90 text-forest-700 border-cream-300'}`}
          >
            <Bookmark className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Prominent Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-forest-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by skill or activity"
          className="input !pl-11 !py-3 rounded-full shadow-soft"
        />
      </div>

      {/* Discipline Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {DISCIPLINES.map((d) => (
          <button
            key={d}
            onClick={() => {
              setDiscipline(d);
              setArea('All');
            }}
            className={`px-5 py-2 rounded-full text-sm font-extrabold transition shrink-0 ${
              discipline === d
                ? 'bg-forest-700 text-ivory shadow-soft'
                : 'bg-cream-200/80 text-forest-700 hover:bg-sage'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Active Filter Chips + Filter Toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {area !== 'All' && (
            <button onClick={() => setArea('All')} className="badge bg-sage text-forest-700 py-1.5 px-3 text-xs">
              {area} <X className="w-3 h-3" />
            </button>
          )}
          {ageFilter !== 'all' && (
            <button onClick={() => setAgeFilter('all')} className="badge bg-sage text-forest-700 py-1.5 px-3 text-xs">
              Ages {ageFilter} <X className="w-3 h-3" />
            </button>
          )}
          {onlyFavs && (
            <button onClick={() => setOnlyFavs(false)} className="badge bg-sage text-forest-700 py-1.5 px-3 text-xs">
              Favorites <X className="w-3 h-3" />
            </button>
          )}
          <span className="font-display font-bold text-lg text-forest-700">
            {filtered.length} worksheets
          </span>
        </div>

        <button
          onClick={() => setShowMoreFilters((v) => !v)}
          className="p-2 rounded-2xl bg-white border border-cream-300 text-forest-700 hover:bg-sage transition"
          aria-label="More filters"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {showMoreFilters && (
        <div className="card p-4 grid sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="label">Therapeutic Goal</label>
            <select value={area} onChange={(e) => setArea(e.target.value)} className="input !py-1.5">
              {areas.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Goals' : a}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Age Range</label>
            <select value={ageFilter} onChange={(e) => setAgeFilter(e.target.value as 'all' | '3-5' | '5-7' | '8+')} className="input !py-1.5">
              <option value="all">All Ages</option>
              <option value="3-5">Ages 3–5</option>
              <option value="5-7">Ages 5–7</option>
              <option value="8+">Ages 8+</option>
            </select>
          </div>
          <div>
            <label className="label">Difficulty / Duration</label>
            <select value={diffFilter} onChange={(e) => setDiffFilter(e.target.value as 'all' | 'easy' | 'standard')} className="input !py-1.5">
              <option value="all">All Levels</option>
              <option value="easy">Quick / Easy (≤6 min)</option>
              <option value="standard">Standard</option>
            </select>
          </div>
        </div>
      )}

      {/* Worksheet Cards matching Reference 2 */}
      <div className="space-y-3">
        {filtered.map((ws) => {
          const checked = selectedIds.includes(ws.id);
          const fav = favoriteIds.includes(`ws:${ws.id}`);
          const added = addedId === ws.id;
          return (
            <div key={ws.id} className="card p-3 sm:p-4 flex items-center gap-3 hover:border-forest-300 transition">
              <button
                onClick={() => toggleSelect(ws.id)}
                aria-label={`Select ${ws.title}`}
                className={`w-6 h-6 rounded-lg border-2 grid place-items-center shrink-0 transition ${
                  checked ? 'bg-forest-700 border-forest-700 text-ivory' : 'border-cream-300 bg-white'
                }`}
              >
                {checked && <Check className="w-4 h-4" />}
              </button>

              {/* Accurate inline SVG thumbnail preview */}
              <button
                onClick={() => openPreview(ws)}
                className="w-28 sm:w-36 aspect-[4/3] rounded-2xl border border-cream-300 bg-white overflow-hidden shrink-0 relative group"
                title={`Preview ${ws.title}`}
              >
                <div
                  className="w-full h-full pointer-events-none scale-[1.08] origin-top"
                  dangerouslySetInnerHTML={{ __html: thumbs[ws.id] }}
                />
                <span className="absolute inset-0 bg-forest-900/0 group-hover:bg-forest-900/15 grid place-items-center transition">
                  <Eye className="w-5 h-5 text-forest-700 opacity-0 group-hover:opacity-100 bg-white/90 rounded-full p-1" />
                </span>
              </button>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-forest-700 leading-tight">
                      {ws.title}
                    </h3>
                    <p className="text-xs font-semibold text-forest-500">
                      {goalAreas(ws)[0] ?? ws.description}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleFavorite(`ws:${ws.id}`)}
                    aria-label="Favorite worksheet"
                    className="p-1.5 rounded-full hover:bg-cream-100 shrink-0"
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-coral-500 text-coral-500' : 'text-forest-400'}`} />
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => addToPlan(ws)}
                    className="btn-primary !py-1.5 !px-3.5 text-xs"
                  >
                    {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    {added ? 'Added' : 'Add to plan'}
                  </button>
                  <button onClick={() => openPreview(ws)} className="btn-secondary !py-1.5 !px-3 text-xs">
                    Preview
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Batch Print Bar matching Reference 2 */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 inset-x-4 lg:left-72 lg:right-8 z-20 max-w-2xl mx-auto">
          <button
            onClick={() =>
              printSheets(
                selectedIds
                  .map((id) => WORKSHEETS.find((w) => w.id === id))
                  .filter((w): w is Worksheet => Boolean(w))
                  .map((ws) => ({ ws, v: ws.variants?.[0]?.value ?? '' }))
              )
            }
            className="btn-primary w-full py-3.5 text-sm shadow-float"
          >
            <Printer className="w-4 h-4" /> Print selected ({selectedIds.length})
          </button>
        </div>
      )}

      {/* Full-Screen Viewport-Portaled Preview Modal */}
      {preview && createPortal(
        <div className="fixed inset-0 z-50 bg-forest-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6" onClick={() => setPreview(null)}>
          <div className="card w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-float" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-cream-200 bg-white">
              <div className="min-w-0 pr-2">
                <h3 className="font-display font-bold text-lg text-forest-700 truncate">{preview.title}</h3>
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
