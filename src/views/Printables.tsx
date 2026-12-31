/* Section 2: Worksheet Library — Superstar Worksheets–inspired 10,000+ Goal-Aligned Library
 * Features:
 *   - Finn the Fox storybook header banner + Favorites filter bookmark
 *   - Custom Editable Name Tracing generator (Superstar Worksheets style)
 *   - Prominent Search bar + OT/SLP/PT/ABA pills + Goal/Theme/Level filters
 *   - 11,500+ indexed worksheets with paginated inline SVG previews
 *   - Checkbox multi-selection, "+ Add to plan", Full-Screen Preview modal, and Batch Print */

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, SlidersHorizontal, Bookmark, Plus, Check, Printer,
  RefreshCw, X, Heart, Eye, Sparkles, Type,
} from 'lucide-react';
import { type DisciplineKey } from '@/lib/worksheets';
import {
  buildWorksheetMatrix,
  generateCustomNameSheet,
  type GeneratedWorksheetEntry,
  type WorksheetLevel,
  type WorksheetTheme,
} from '@/lib/worksheetGenerator';
import { useStudio } from '@/lib/store';

const DISCIPLINES: (DisciplineKey | 'All')[] = ['All', 'OT', 'SLP', 'PT', 'ABA'];
const THEMES: (WorksheetTheme | 'All')[] = ['All', 'River', 'Dinosaurs', 'Ocean', 'Space', 'Garden'];
const LEVELS: (WorksheetLevel | 'All')[] = ['All', 'Beginner', 'Guided', 'Independent', 'Challenge'];
const base = import.meta.env.BASE_URL;
const PAGE_SIZE = 24;

export default function Printables() {
  const { addActivityToPlan, favoriteIds, toggleFavorite } = useStudio();
  const catalog = useMemo(() => buildWorksheetMatrix(), []);

  const [discipline, setDiscipline] = useState<DisciplineKey | 'All'>('All');
  const [area, setArea] = useState('All');
  const [themeFilter, setThemeFilter] = useState<WorksheetTheme | 'All'>('All');
  const [levelFilter, setLevelFilter] = useState<WorksheetLevel | 'All'>('All');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [query, setQuery] = useState('');
  const [customName, setCustomName] = useState('Maya');
  const [pageCount, setPageCount] = useState(PAGE_SIZE);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    catalog.slice(0, 2).map((c) => c.uid)
  );
  const [preview, setPreview] = useState<GeneratedWorksheetEntry | null>(null);
  const [customPreviewSvg, setCustomPreviewSvg] = useState<string | null>(null);
  const [seed, setSeed] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);

  const areas = useMemo(() => {
    const set = new Set<string>();
    catalog.forEach((w) => {
      if (discipline === 'All' || w.discipline === discipline) set.add(w.goalArea);
    });
    return ['All', ...Array.from(set).sort()];
  }, [catalog, discipline]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((w) => {
      if (discipline !== 'All' && w.discipline !== discipline) return false;
      if (area !== 'All' && w.goalArea !== area) return false;
      if (themeFilter !== 'All' && w.theme !== themeFilter) return false;
      if (levelFilter !== 'All' && w.level !== levelFilter) return false;
      if (onlyFavs && !favoriteIds.includes(`ws:${w.uid}`) && !favoriteIds.includes(`ws:${w.baseId}`)) return false;
      if (q) {
        return (
          w.title.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q) ||
          w.goalArea.toLowerCase().includes(q) ||
          w.theme.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [catalog, discipline, area, themeFilter, levelFilter, onlyFavs, query, favoriteIds]);

  const visible = useMemo(() => filtered.slice(0, pageCount), [filtered, pageCount]);

  // Generate SVG thumbnails only for visible cards (cached by baseId + variant)
  const visibleThumbs = useMemo(() => {
    const cache: Record<string, string> = {};
    const out: Record<string, string> = {};
    visible.forEach((w) => {
      const key = `${w.baseId}:${w.variant}:${w.theme}`;
      if (!cache[key]) cache[key] = w.generate();
      out[w.uid] = cache[key];
    });
    return out;
  }, [visible]);

  const toggleSelect = (uid: string) => {
    setSelectedIds((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  const printSvgs = (svgs: string[]) => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(
      `<!doctype html><html><head><title>DoodleRaft Printables</title><style>@page{size:letter;margin:0.35in}body{margin:0}.pg{page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto}svg{width:100%;height:auto;display:block}</style></head><body>${svgs.map((s) => `<div class="pg">${s}</div>`).join('')}</body></html>`
    );
    win.document.close();
    win.print();
  };

  const openPreview = (ws: GeneratedWorksheetEntry) => {
    setCustomPreviewSvg(null);
    setPreview(ws);
    setSeed((s) => s + 1);
  };

  const addToPlan = (ws: GeneratedWorksheetEntry) => {
    addActivityToPlan({
      id: `act-${Date.now().toString(36)}`,
      type: 'worksheet',
      title: ws.title,
      titleEs: ws.title,
      discipline: ws.discipline,
      goalLabel: ws.goalArea,
      minutes: ws.minutes || 6,
      materials: ['Printed sheet', 'crayons or pencils'],
      instructions: [`Print "${ws.title}" and pair with hands-on practice.`],
      cueingOptions: ['Visual boundary', 'Model first item'],
      simplifyTip: 'Fold sheet to reduce visual load.',
      challengeTip: 'Fade cues and add carrier sentences.',
      measurableCriteria: `Completes ${ws.title} with clinician-recorded assistance.`,
      worksheetId: ws.baseId,
    });
    setAddedId(ws.uid);
    setTimeout(() => setAddedId(null), 1500);
  };

  const previewSvg = useMemo(() => {
    if (customPreviewSvg) return customPreviewSvg;
    return preview ? preview.generate() : '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, customPreviewSvg, seed]);

  return (
    <div className="space-y-4 pb-24">
      {/* Storybook Header Banner */}
      <section className="relative rounded-[1.75rem] overflow-hidden border-2 border-white shadow-card min-h-[150px] sm:min-h-[180px] flex items-center bg-cream-50">
        <img
          src={`${base}art/library-finn-fox.jpg`}
          alt="Finn the Fox holding a dotted star worksheet"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/90 to-transparent sm:w-3/5" />
        <div className="relative z-10 p-5 sm:p-7 flex items-start justify-between w-full">
          <div>
            <span className="badge bg-mint-200 text-forest-900 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> {catalog.length.toLocaleString()}+ Goal-Aligned Sheets
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700 leading-tight">
              Worksheet Library
            </h1>
          </div>
          <button
            onClick={() => setOnlyFavs((v) => !v)}
            aria-label="Toggle favorites filter"
            className={`p-2.5 rounded-2xl border shadow-soft transition ${onlyFavs ? 'bg-forest-700 text-ivory border-forest-700' : 'bg-white/90 text-forest-700 border-cream-300'}`}
          >
            <Bookmark className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Editable Name Tracing Generator (Superstar Worksheets style) */}
      <section className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-mint-50 to-cream-50 border-mint-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-forest-700 text-ivory grid place-items-center shrink-0">
            <Type className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm sm:text-base text-forest-800">
              Custom Name Tracing Sheet
            </h2>
            <p className="text-xs text-forest-500">Type any child’s name to generate a dotted handwriting sheet.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Child's name"
            className="input !py-2 !w-36 sm:!w-44 text-sm"
          />
          <button
            onClick={() => {
              setPreview(null);
              setCustomPreviewSvg(generateCustomNameSheet(customName));
            }}
            className="btn-primary !py-2 !px-4 text-xs shrink-0"
          >
            <Eye className="w-3.5 h-3.5" /> Preview Name Sheet
          </button>
        </div>
      </section>

      {/* Prominent Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-forest-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPageCount(PAGE_SIZE);
          }}
          placeholder="Search 11,500+ worksheets by skill, letter, goal, or theme..."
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
              setPageCount(PAGE_SIZE);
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
          {themeFilter !== 'All' && (
            <button onClick={() => setThemeFilter('All')} className="badge bg-sage text-forest-700 py-1.5 px-3 text-xs">
              {themeFilter} <X className="w-3 h-3" />
            </button>
          )}
          {levelFilter !== 'All' && (
            <button onClick={() => setLevelFilter('All')} className="badge bg-sage text-forest-700 py-1.5 px-3 text-xs">
              {levelFilter} <X className="w-3 h-3" />
            </button>
          )}
          {onlyFavs && (
            <button onClick={() => setOnlyFavs(false)} className="badge bg-sage text-forest-700 py-1.5 px-3 text-xs">
              Favorites <X className="w-3 h-3" />
            </button>
          )}
          <span className="font-display font-bold text-lg text-forest-700">
            {filtered.length.toLocaleString()} worksheets
          </span>
        </div>

        <button
          onClick={() => setShowMoreFilters((v) => !v)}
          className="btn-secondary !py-1.5 !px-3.5 text-xs"
          aria-label="More filters"
        >
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </div>

      {showMoreFilters && (
        <div className="card p-4 grid sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="label">Therapeutic Goal</label>
            <select value={area} onChange={(e) => { setArea(e.target.value); setPageCount(PAGE_SIZE); }} className="input !py-1.5">
              {areas.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Goals' : a}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Theme</label>
            <select value={themeFilter} onChange={(e) => { setThemeFilter(e.target.value as WorksheetTheme | 'All'); setPageCount(PAGE_SIZE); }} className="input !py-1.5">
              {THEMES.map((t) => <option key={t} value={t}>{t === 'All' ? 'All Themes' : t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Scaffolding Level</label>
            <select value={levelFilter} onChange={(e) => { setLevelFilter(e.target.value as WorksheetLevel | 'All'); setPageCount(PAGE_SIZE); }} className="input !py-1.5">
              {LEVELS.map((l) => <option key={l} value={l}>{l === 'All' ? 'All Levels' : l}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Paginated Worksheet Cards */}
      <div className="space-y-3">
        {visible.map((ws) => {
          const checked = selectedIds.includes(ws.uid);
          const fav = favoriteIds.includes(`ws:${ws.uid}`) || favoriteIds.includes(`ws:${ws.baseId}`);
          const added = addedId === ws.uid;
          return (
            <div key={ws.uid} className="card p-3 sm:p-4 flex items-center gap-3 hover:border-forest-300 transition">
              <button
                onClick={() => toggleSelect(ws.uid)}
                aria-label={`Select ${ws.title}`}
                className={`w-6 h-6 rounded-lg border-2 grid place-items-center shrink-0 transition ${
                  checked ? 'bg-forest-700 border-forest-700 text-ivory' : 'border-cream-300 bg-white'
                }`}
              >
                {checked && <Check className="w-4 h-4" />}
              </button>

              <button
                onClick={() => openPreview(ws)}
                className="w-28 sm:w-36 aspect-[4/3] rounded-2xl border border-cream-300 bg-white overflow-hidden shrink-0 relative group"
                title={`Preview ${ws.title}`}
              >
                <div
                  className="w-full h-full pointer-events-none scale-[1.08] origin-top"
                  dangerouslySetInnerHTML={{ __html: visibleThumbs[ws.uid] ?? '' }}
                />
                <span className="absolute inset-0 bg-forest-900/0 group-hover:bg-forest-900/15 grid place-items-center transition">
                  <Eye className="w-5 h-5 text-forest-700 opacity-0 group-hover:opacity-100 bg-white/90 rounded-full p-1" />
                </span>
              </button>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                      <span className="badge bg-mint-100 text-forest-800 !py-0.5 !px-2 text-[10px]">{ws.discipline}</span>
                      <span className="badge bg-cream-100 text-forest-600 !py-0.5 !px-2 text-[10px]">{ws.goalArea}</span>
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-forest-700 leading-tight">
                      {ws.title}
                    </h3>
                    <p className="text-xs font-semibold text-forest-500 line-clamp-1">
                      {ws.description}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleFavorite(`ws:${ws.uid}`)}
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

      {visible.length < filtered.length && (
        <div className="text-center pt-2">
          <button
            onClick={() => setPageCount((c) => c + PAGE_SIZE)}
            className="btn-secondary px-8"
          >
            Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more ({(filtered.length - visible.length).toLocaleString()} remaining)
          </button>
        </div>
      )}

      {/* Sticky Batch Print Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 inset-x-4 lg:left-72 lg:right-8 z-20 max-w-2xl mx-auto">
          <button
            onClick={() =>
              printSvgs(
                selectedIds
                  .map((id) => catalog.find((w) => w.uid === id))
                  .filter((w): w is GeneratedWorksheetEntry => Boolean(w))
                  .map((ws) => ws.generate())
              )
            }
            className="btn-primary w-full py-3.5 text-sm shadow-float"
          >
            <Printer className="w-4 h-4" /> Print selected ({selectedIds.length})
          </button>
        </div>
      )}

      {/* Full-Screen Viewport-Portaled Preview Modal */}
      {(preview || customPreviewSvg) && createPortal(
        <div
          className="fixed inset-0 z-50 bg-forest-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setPreview(null);
            setCustomPreviewSvg(null);
          }}
        >
          <div className="card w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-float" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-cream-200 bg-white">
              <div className="min-w-0 pr-2">
                <h3 className="font-display font-bold text-lg text-forest-700 truncate">
                  {preview ? preview.title : `Custom Name Tracing: ${customName || 'Maya'}`}
                </h3>
                <p className="text-xs text-forest-500 truncate">
                  {preview ? preview.description : 'Dotted letter formation practice tailored for your learner.'}
                </p>
              </div>
              <button
                onClick={() => {
                  setPreview(null);
                  setCustomPreviewSvg(null);
                }}
                className="p-2 rounded-xl hover:bg-cream-200 shrink-0"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 sm:p-4 flex items-center justify-between gap-2 flex-wrap bg-cream-50 border-b border-cream-200">
              {preview ? (
                <button onClick={() => setSeed((s) => s + 1)} className="btn-secondary !py-1.5 text-xs">
                  <RefreshCw className="w-3.5 h-3.5" /> New Version
                </button>
              ) : (
                <span className="text-xs font-bold text-forest-600">US Letter · Print-Ready</span>
              )}
              <button onClick={() => printSvgs([previewSvg])} className="btn-primary !py-1.5 text-xs">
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
