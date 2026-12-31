/* Goal-First Activity & Worksheet Library (30 Authored Templates)
 * Groups variants under one distinct resource card; shows accurate counts of
 * original templates and available variations separately. */

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, SlidersHorizontal, Bookmark, Plus, Check, Printer,
  RefreshCw, X, Heart, Eye, AlertCircle, Save, Brush,
} from 'lucide-react';
import ArtStudioCanvas from '@/components/art/ArtStudioCanvas';
import { ART_ASSETS } from '@/lib/artAssets';
import type { DisciplineKey } from '@/lib/worksheets';
import {
  ALL_WORKSHEET_TEMPLATES,
  getTotalVariationCount,
  type CueingType,
  type DevelopmentalAbility,
  type MaterialCategory,
  type PaperSize,
  type ResourceFormat,
  type WorksheetLevel,
  type WorksheetTemplate,
} from '@/lib/worksheetGenerator';
import { useStudio } from '@/lib/store';
import { useSettings } from '@/lib/settings';

const DISCIPLINES: (DisciplineKey | 'All')[] = ['All', 'OT', 'SLP', 'PT', 'ABA'];

export default function Printables() {
  const { addActivityToPlan, favoriteIds, toggleFavorite, saveWorksheetConfig, recordRecentActivity } = useStudio();
  const { settings } = useSettings();
  const templates = ALL_WORKSHEET_TEMPLATES;
  const totalVariations = useMemo(() => getTotalVariationCount(templates), [templates]);

  const [discipline, setDiscipline] = useState<DisciplineKey | 'All'>('All');
  const [skillCat, setSkillCat] = useState('All');
  const [ageFilter, setAgeFilter] = useState<'all' | '3–5' | '5–7' | '7–10' | '10+'>('all');
  const [abilityFilter, setAbilityFilter] = useState<DevelopmentalAbility | 'all'>('all');
  const [cueFilter, setCueFilter] = useState<CueingType | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<ResourceFormat | 'all'>('all');
  const [materialFilter, setMaterialFilter] = useState<MaterialCategory | 'all'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 5 | 8 | 10>('all');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [query, setQuery] = useState('');

  // Shared configurator options
  const [level, setLevel] = useState<WorksheetLevel>('standard');
  const [lang, setLang] = useState<'en' | 'es'>(settings.language);
  const [paper, setPaper] = useState<PaperSize>('letter');
  const [inkFriendly, setInkFriendly] = useState(false);

  const [packetIds, setPacketIds] = useState<string[]>(['prewriting-strokes', 'figure-ground']);
  const [preview, setPreview] = useState<WorksheetTemplate | null>(null);
  const [variant, setVariant] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [drawOnPage, setDrawOnPage] = useState(false);
  const [seed, setSeed] = useState(1);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && preview) setPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  const skillCategories = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((t) => {
      if (discipline === 'All' || t.discipline === discipline) set.add(t.skillCategory);
    });
    return ['All', ...Array.from(set).sort()];
  }, [templates, discipline]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((t) => {
      if (discipline !== 'All' && t.discipline !== discipline) return false;
      if (skillCat !== 'All' && t.skillCategory !== skillCat) return false;
      if (ageFilter !== 'all' && t.ageRange !== ageFilter) return false;
      if (abilityFilter !== 'all' && t.developmentalAbility !== abilityFilter) return false;
      if (cueFilter !== 'all' && t.defaultCueing !== cueFilter) return false;
      if (formatFilter !== 'all' && t.format !== formatFilter) return false;
      if (materialFilter !== 'all' && t.materialCategory !== materialFilter) return false;
      if (timeFilter !== 'all' && t.minutes !== timeFilter) return false;
      if (onlyFavs && !favoriteIds.includes(`ws:${t.id}`)) return false;
      if (q) {
        return (
          t.title.toLowerCase().includes(q) ||
          t.titleEs.toLowerCase().includes(q) ||
          t.functionalGoal.toLowerCase().includes(q) ||
          t.functionalGoalEs.toLowerCase().includes(q) ||
          t.skillCategory.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [templates, discipline, skillCat, ageFilter, abilityFilter, cueFilter, formatFilter, materialFilter, timeFilter, onlyFavs, query, favoriteIds]);

  const thumbs = useMemo(() => {
    const out: Record<string, { svg: string; stimuliCount: number }> = {};
    filtered.forEach((t) => {
      out[t.id] = t.render({
        level,
        language: lang,
        variant: t.variants[0].value,
        paper,
        inkFriendly,
        seed: 1,
      });
    });
    return out;
  }, [filtered, level, lang, paper, inkFriendly]);

  const clearFilters = () => {
    setDiscipline('All');
    setSkillCat('All');
    setAgeFilter('all');
    setAbilityFilter('all');
    setCueFilter('all');
    setFormatFilter('all');
    setMaterialFilter('all');
    setTimeFilter('all');
    setOnlyFavs(false);
    setQuery('');
  };

  const togglePacket = (id: string) => {
    setPacketIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const printSvgs = (svgs: string[]) => {
    const win = window.open('', '_blank');
    if (!win) return;
    const sizeCss = paper === 'a4' ? 'A4' : 'letter';
    win.document.write(
      `<!doctype html><html><head><title>DoodleRaft Activity Packet</title><style>@page{size:${sizeCss};margin:0.3in}body{margin:0}.pg{page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto}svg{width:100%;height:auto;max-height:100vh;display:block}</style></head><body>${svgs.map((s) => `<div class="pg">${s}</div>`).join('')}</body></html>`
    );
    win.document.close();
    win.print();
  };

  const openPreview = (tpl: WorksheetTemplate) => {
    setPreview(tpl);
    setVariant(tpl.variants[0].value);
    setShowKey(false);
    setSeed((s) => s + 1);
    recordRecentActivity(tpl.id);
  };

  const addToPlan = (tpl: WorksheetTemplate) => {
    const es = lang === 'es';
    addActivityToPlan({
      id: `act-${Date.now().toString(36)}`,
      type: 'worksheet',
      title: es ? tpl.titleEs : tpl.title,
      titleEs: tpl.titleEs,
      discipline: tpl.discipline,
      goalLabel: es ? tpl.functionalGoalEs : tpl.functionalGoal,
      minutes: tpl.minutes,
      materials: es ? tpl.materialsEs : tpl.materials,
      instructions: [es ? tpl.therapistDirectionsEs : tpl.therapistDirections],
      cueingOptions: [tpl.defaultCueing, 'Visual guide', 'Model first item'],
      simplifyTip: es ? tpl.adaptations.simplifyEs : tpl.adaptations.simplify,
      challengeTip: es ? tpl.adaptations.challengeEs : tpl.adaptations.challenge,
      measurableCriteria: es ? tpl.measurableTrialEs : tpl.measurableTrial,
      worksheetId: tpl.id,
    });
    setAddedId(tpl.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const previewRendered = useMemo(() => {
    if (!preview) return null;
    return preview.render({
      level,
      language: lang,
      variant: variant || preview.variants[0].value,
      paper,
      inkFriendly,
      showAnswerKey: showKey,
      seed,
    });
  }, [preview, level, lang, variant, paper, inkFriendly, showKey, seed]);

  return (
    <div className="space-y-4 pb-24">
      {/* Woodland Library Header with Finn the Fox (matching ref-worksheet-library.png) */}
      <section className="card !bg-gradient-to-br from-[#F4EFE2] via-[#FFFDF8] to-[#DDF1DB]/70 !border-white/95 p-5 sm:p-6 flex items-center justify-between gap-4 overflow-hidden">
        <div className="flex items-center gap-4 min-w-0">
          <div className="hidden sm:block shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-card bg-cream-50">
            <img
              src={ART_ASSETS.libraryFinnFox}
              alt="Finn the Fox in the DoodleRaft Woodland Library"
              className="w-full h-full object-cover"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-forest-700 text-ivory px-3 py-1 text-xs font-extrabold mb-1.5 shadow-sm">
              {templates.length} original templates · {totalVariations} variations
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-forest-800 leading-tight">
              Activity &amp; Worksheet Library
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-forest-600 mt-0.5">
              Goal-first printable and hybrid resources with EN/ES support, adaptations, and answer keys.
            </p>
          </div>
        </div>
        <button
          onClick={() => setOnlyFavs((v) => !v)}
          aria-label="Toggle pinned favorites"
          className={`min-h-[44px] min-w-[44px] p-2.5 rounded-xl border transition shrink-0 ${onlyFavs ? 'bg-forest-700 text-ivory border-forest-700' : 'bg-cream-50 text-forest-700 border-cream-300 hover:bg-cream-200'}`}
        >
          <Bookmark className="w-5 h-5" />
        </button>
      </section>

      {/* Search Bar (Goal-Aware) */}
      <div className="relative">
        <Search className="w-4 h-4 text-forest-600 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by functional goal, skill (e.g. grasp, WH questions, coins, AAC)..."
          aria-label="Search worksheets by goal or skill"
          className="input !pl-11 !py-3 min-h-[44px] rounded-full shadow-soft"
        />
      </div>

      {/* Discipline Pills + Quick Level/Paper/Ink Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {DISCIPLINES.map((d) => (
            <button
              key={d}
              onClick={() => {
                setDiscipline(d);
                setSkillCat('All');
              }}
              className={`min-h-[44px] px-5 py-2 rounded-full text-sm font-extrabold transition shrink-0 ${
                discipline === d
                  ? 'bg-forest-700 text-ivory shadow-soft'
                  : 'bg-cream-200/90 text-forest-800 hover:bg-sage'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as WorksheetLevel)}
            aria-label="Difficulty level"
            className="input !w-auto !py-2 min-h-[44px] text-xs font-bold"
          >
            <option value="beginner">Level: Beginner</option>
            <option value="standard">Level: Standard</option>
            <option value="challenge">Level: Challenge</option>
          </select>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as 'en' | 'es')}
            aria-label="Worksheet language"
            className="input !w-auto !py-2 min-h-[44px] text-xs font-bold"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
          <button
            onClick={() => setShowMoreFilters((v) => !v)}
            className="btn-secondary !py-2 !px-3.5 min-h-[44px] text-xs"
          >
            <SlidersHorizontal className="w-4 h-4" /> More Filters
          </button>
        </div>
      </div>

      {/* Collapsible Clinical Taxonomy Filters */}
      {showMoreFilters && (
        <div className="card p-4 grid sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <label className="label">Skill Category</label>
            <select value={skillCat} onChange={(e) => setSkillCat(e.target.value)} className="input !py-2 min-h-[44px]">
              {skillCategories.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Skills' : c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Age Range</label>
            <select value={ageFilter} onChange={(e) => setAgeFilter(e.target.value as typeof ageFilter)} className="input !py-2 min-h-[44px]">
              <option value="all">All Ages</option>
              <option value="3–5">3–5 years</option>
              <option value="5–7">5–7 years</option>
              <option value="7–10">7–10 years</option>
              <option value="10+">10+ years</option>
            </select>
          </div>
          <div>
            <label className="label">Developmental Ability</label>
            <select value={abilityFilter} onChange={(e) => setAbilityFilter(e.target.value as typeof abilityFilter)} className="input !py-2 min-h-[44px]">
              <option value="all">All Abilities</option>
              <option value="early">Early / Emerging</option>
              <option value="developing">Developing</option>
              <option value="independent">Independent</option>
            </select>
          </div>
          <div>
            <label className="label">Cueing</label>
            <select value={cueFilter} onChange={(e) => setCueFilter(e.target.value as typeof cueFilter)} className="input !py-2 min-h-[44px]">
              <option value="all">Any Cueing</option>
              <option value="independent">Independent</option>
              <option value="visual">Visual</option>
              <option value="verbal">Verbal</option>
              <option value="model">Model</option>
            </select>
          </div>
          <div>
            <label className="label">Materials &amp; Time</label>
            <select value={materialFilter} onChange={(e) => setMaterialFilter(e.target.value as typeof materialFilter)} className="input !py-2 min-h-[44px]">
              <option value="all">Any Materials</option>
              <option value="pencil-paper">Pencil &amp; Paper</option>
              <option value="crayons">Crayons</option>
              <option value="scissors-glue">Scissors &amp; Glue</option>
              <option value="no-supplies">No Supplies</option>
            </select>
          </div>
          <div>
            <label className="label">Format</label>
            <select value={formatFilter} onChange={(e) => setFormatFilter(e.target.value as typeof formatFilter)} className="input !py-2 min-h-[44px]">
              <option value="all">All Formats</option>
              <option value="print">Print</option>
              <option value="hybrid">Hybrid</option>
              <option value="digital">Digital</option>
            </select>
          </div>
          <div className="sm:col-span-3 lg:col-span-6 flex flex-wrap items-center gap-4 pt-1 border-t border-cream-200">
            <label className="inline-flex items-center gap-2 font-bold text-forest-700 cursor-pointer min-h-[44px]">
              <input type="checkbox" checked={inkFriendly} onChange={(e) => setInkFriendly(e.target.checked)} className="w-4 h-4 accent-forest-700" />
              Ink-friendly print mode
            </label>
            <div className="inline-flex items-center gap-2">
              <span className="font-bold text-forest-700">Paper:</span>
              <button onClick={() => setPaper('letter')} className={`chip min-h-[44px] ${paper === 'letter' ? 'chip-active' : ''}`}>US Letter</button>
              <button onClick={() => setPaper('a4')} className={`chip min-h-[44px] ${paper === 'a4' ? 'chip-active' : ''}`}>A4</button>
            </div>
            <button onClick={clearFilters} className="text-xs font-extrabold text-forest-700 underline ml-auto min-h-[44px] px-2">
              Reset filters
            </button>
          </div>
        </div>
      )}

      {/* Accurate Template Count */}
      <div className="flex items-center justify-between text-sm font-bold text-forest-700">
        <span>Showing {filtered.length} of {templates.length} original templates ({level} level)</span>
      </div>

      {/* Contextual Empty State */}
      {filtered.length === 0 ? (
        <div className="card p-8 text-center space-y-3">
          <p className="font-display font-bold text-lg text-forest-800">No templates match those filters</p>
          <p className="text-sm text-forest-600">Try clearing a filter or searching by a broader skill like “visual”, “language”, or “routine”.</p>
          <button onClick={clearFilters} className="btn-primary min-h-[44px]">Clear all filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {filtered.map((tpl) => {
            const checked = packetIds.includes(tpl.id);
            const fav = favoriteIds.includes(`ws:${tpl.id}`);
            const added = addedId === tpl.id;
            const rendered = thumbs[tpl.id];
            const es = lang === 'es';
            return (
              <div key={tpl.id} className="card p-3 sm:p-4 flex gap-3 min-w-0 overflow-hidden hover:border-forest-400 transition">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <button
                    onClick={() => togglePacket(tpl.id)}
                    aria-label={`Include ${tpl.title} in print packet`}
                    className={`w-11 h-11 rounded-xl border-2 grid place-items-center transition ${
                      checked ? 'bg-forest-700 border-forest-700 text-ivory' : 'border-cream-300 bg-white text-forest-700'
                    }`}
                  >
                    {checked ? <Check className="w-5 h-5" /> : <Plus className="w-4 h-4 opacity-40" />}
                  </button>
                  <button
                    onClick={() => openPreview(tpl)}
                    className="w-24 sm:w-28 aspect-[3/4] rounded-xl border border-cream-300 bg-white overflow-hidden relative group"
                    aria-label={`Preview ${tpl.title}`}
                  >
                    <div
                      className="w-full h-full pointer-events-none"
                      dangerouslySetInnerHTML={{ __html: rendered?.svg ?? '' }}
                    />
                    <span className="absolute inset-0 bg-forest-900/0 group-hover:bg-forest-900/15 grid place-items-center transition">
                      <Eye className="w-5 h-5 text-forest-800 opacity-0 group-hover:opacity-100 bg-white/95 rounded-full p-1" />
                    </span>
                  </button>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="badge bg-sage text-forest-800 text-[11px]">{tpl.discipline} · {tpl.skillCategory}</span>
                        <span className="badge bg-cream-100 text-forest-700 text-[11px]">{tpl.variants.length} variants · {rendered?.stimuliCount} items</span>
                      </div>
                      <button
                        onClick={() => toggleFavorite(`ws:${tpl.id}`)}
                        aria-label={`Favorite ${tpl.title}`}
                        className="min-h-[44px] min-w-[44px] grid place-items-center rounded-full hover:bg-cream-100 -mt-2 -mr-2"
                      >
                        <Heart className={`w-4 h-4 ${fav ? 'fill-coral-500 text-coral-500' : 'text-forest-500'}`} />
                      </button>
                    </div>
                    <h2 className="font-display font-bold text-base sm:text-lg text-forest-800 leading-snug">
                      {es ? tpl.titleEs : tpl.title}
                    </h2>
                    <p className="text-xs font-semibold text-forest-600">
                      {es ? tpl.functionalGoalEs : tpl.functionalGoal}
                    </p>
                    {tpl.physicalObservationOnly && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-700 bg-honey-100 px-2.5 py-1 rounded-lg">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {es ? 'Requiere observación física del terapeuta' : 'Requires therapist physical observation'}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <button onClick={() => addToPlan(tpl)} className="btn-primary !py-2 !px-3.5 min-h-[44px] text-xs">
                      {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {added ? 'Added' : 'Add to session'}
                    </button>
                    <button onClick={() => openPreview(tpl)} className="btn-secondary !py-2 !px-3.5 min-h-[44px] text-xs">
                      Configure &amp; Preview
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky Packet Print Bar */}
      {packetIds.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 inset-x-4 lg:left-64 lg:right-8 z-20 max-w-xl mx-auto">
          <button
            onClick={() =>
              printSvgs(
                packetIds
                  .map((id) => templates.find((t) => t.id === id))
                  .filter((t): t is WorksheetTemplate => Boolean(t))
                  .map((t) => t.render({ level, language: lang, variant: t.variants[0].value, paper, inkFriendly }).svg)
              )
            }
            className="btn-primary w-full py-3.5 min-h-[48px] text-sm shadow-float"
          >
            <Printer className="w-4 h-4" /> Print Packet ({packetIds.length} {packetIds.length === 1 ? 'page' : 'pages'} · {paper.toUpperCase()})
          </button>
        </div>
      )}

      {/* Full-Screen Configurator & Preview Modal */}
      {preview && previewRendered && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Configure ${preview.title}`}
          className="fixed inset-0 z-50 bg-forest-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setPreview(null)}
        >
          <div className="card w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-float" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-cream-200 bg-white">
              <div className="min-w-0 pr-2">
                <h3 className="font-display font-bold text-lg text-forest-800 truncate">
                  {lang === 'es' ? preview.titleEs : preview.title}
                </h3>
                <p className="text-xs font-semibold text-forest-600 truncate">
                  {lang === 'es' ? preview.functionalGoalEs : preview.functionalGoal}
                </p>
              </div>
              <button onClick={() => setPreview(null)} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl hover:bg-cream-200" aria-label="Close preview">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 bg-cream-50 border-b border-cream-200 flex flex-wrap items-center gap-2 justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <select value={variant} onChange={(e) => setVariant(e.target.value)} aria-label="Variant" className="input !w-auto !py-2 min-h-[44px] text-xs font-bold">
                  {preview.variants.map((v) => <option key={v.value} value={v.value}>{lang === 'es' ? v.labelEs : v.label}</option>)}
                </select>
                <select value={level} onChange={(e) => setLevel(e.target.value as WorksheetLevel)} aria-label="Difficulty" className="input !w-auto !py-2 min-h-[44px] text-xs font-bold">
                  <option value="beginner">Beginner</option>
                  <option value="standard">Standard</option>
                  <option value="challenge">Challenge</option>
                </select>
                <button onClick={() => setSeed((s) => s + 1)} className="btn-secondary !py-2 min-h-[44px] text-xs">
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                </button>
                {preview.hasAnswerKey && (
                  <button onClick={() => setShowKey((v) => !v)} className={`btn-secondary !py-2 min-h-[44px] text-xs ${showKey ? '!bg-sage !border-forest-600' : ''}`}>
                    {showKey ? 'Hide Answer Key' : 'Answer Key'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setDrawOnPage((v) => !v)}
                  className={`!py-2 min-h-[44px] text-xs ${drawOnPage ? 'btn-honey' : 'btn-secondary'}`}
                >
                  <Brush className="w-3.5 h-3.5" /> {drawOnPage ? 'View Sheet' : 'Draw on Page'}
                </button>
                <button
                  onClick={() => {
                    saveWorksheetConfig({ templateId: preview.id, title: preview.title, level, language: lang, variant });
                    setSavedToast(true);
                    setTimeout(() => setSavedToast(false), 1500);
                  }}
                  className="btn-secondary !py-2 min-h-[44px] text-xs"
                >
                  <Save className="w-3.5 h-3.5" /> {savedToast ? 'Saved!' : 'Save'}
                </button>
                <button onClick={() => addToPlan(preview)} className="btn-mint !py-2 min-h-[44px] text-xs">
                  <Plus className="w-3.5 h-3.5" /> Add to Session
                </button>
                <button
                  onClick={() => printSvgs([showKey && previewRendered.answerKeySvg ? previewRendered.answerKeySvg : previewRendered.svg])}
                  className="btn-primary !py-2 min-h-[44px] text-xs"
                >
                  <Printer className="w-3.5 h-3.5" /> Print ({paper.toUpperCase()})
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto grid md:grid-cols-5 bg-cream-100">
              <div className="md:col-span-3 p-4 flex justify-center items-start">
                {drawOnPage ? (
                  <div className="w-full">
                    <ArtStudioCanvas
                      outlineSvg={previewRendered.svg}
                      width={612}
                      height={792}
                      title={preview.title}
                    />
                  </div>
                ) : (
                  <div
                    className="w-full max-w-md shadow-card bg-white rounded-xl overflow-hidden"
                    dangerouslySetInnerHTML={{
                      __html: showKey && previewRendered.answerKeySvg ? previewRendered.answerKeySvg : previewRendered.svg,
                    }}
                  />
                )}
              </div>
              <div className="md:col-span-2 p-4 sm:p-5 bg-white border-t md:border-t-0 md:border-l border-cream-200 space-y-3 text-xs">
                <div>
                  <div className="label">Therapist Directions</div>
                  <p className="text-forest-700 font-semibold">{lang === 'es' ? preview.therapistDirectionsEs : preview.therapistDirections}</p>
                </div>
                <div>
                  <div className="label">Child Instructions</div>
                  <p className="text-forest-700 font-semibold">{lang === 'es' ? preview.childInstructionsEs : preview.childInstructions}</p>
                </div>
                <div>
                  <div className="label">Materials &amp; Time</div>
                  <p className="text-forest-700 font-semibold">{(lang === 'es' ? preview.materialsEs : preview.materials).join(', ')} · {preview.minutes} min</p>
                </div>
                <div>
                  <div className="label">Adaptations</div>
                  <p className="text-forest-700"><b>Simplify:</b> {lang === 'es' ? preview.adaptations.simplifyEs : preview.adaptations.simplify}</p>
                  <p className="text-forest-700 mt-1"><b>Challenge:</b> {lang === 'es' ? preview.adaptations.challengeEs : preview.adaptations.challenge}</p>
                </div>
                <div>
                  <div className="label">Measurable Trial</div>
                  <p className="text-forest-700 font-semibold">{lang === 'es' ? preview.measurableTrialEs : preview.measurableTrial}</p>
                </div>
                <div>
                  <div className="label">Hands-On Alternative</div>
                  <p className="text-forest-700 font-semibold">{lang === 'es' ? preview.handsOnAlternativeEs : preview.handsOnAlternative}</p>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
