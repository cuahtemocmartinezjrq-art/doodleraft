/* Section 1: Today (Therapist Studio)
 * Fast, calm daily workspace:
 *   - Goal-aware search bar (searches games + 30 worksheet templates)
 *   - Fictional learner selector + Goal & Skill Level quick selector
 *   - Prominent Resume / Start Session CTA with progress breadcrumb
 *   - Editable Session plan timeline
 *   - Pinned Favorites, Recently Used, Reusable Session Templates, & Recent Trials */

import { useMemo, useState } from 'react';
import {
  Play, Sparkles, Plus, ChevronRight, Pencil, Users, Search,
  ArrowUp, ArrowDown, RefreshCw, Heart, Clock, CheckCircle2, FileText, Bookmark, History,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { useSettings, type Difficulty } from '@/lib/settings';
import { GAME_CATALOG } from '@/lib/gameCatalog';
import { ALL_WORKSHEET_TEMPLATES } from '@/lib/worksheetGenerator';
import { buildPlanFromGuided, createDefaultGameConfig, DEFAULT_GUIDED_INPUT } from '@/lib/goalToPlay';
import { CHARACTERS } from '@/lib/characters';

export type StudioView = 'studio' | 'copilot' | 'games' | 'printables' | 'planner' | 'progress' | 'social' | 'settings';

interface Props {
  goView: (v: StudioView) => void;
}

const base = import.meta.env.BASE_URL;

function itemThumb(title: string, type: string): string {
  const t = title.toLowerCase();
  if (t.includes('dress') || t.includes('dino')) return `${base}art/char-daisy-dino.jpg`;
  if (t.includes('market') || t.includes('money') || t.includes('coin')) return `${base}art/river-market.jpg`;
  if (t.includes('morning') || t.includes('routine') || t.includes('kitchen') || t.includes('laundry')) return `${base}art/morning-routine.jpg`;
  if (t.includes('rescue') || t.includes('scan') || t.includes('memory')) return `${base}art/river-rescue.jpg`;
  if (t.includes('rainbow') || t.includes('draw') || t.includes('trace') || t.includes('eight')) return `${base}art/art-studio.jpg`;
  if (t.includes('speech') || t.includes('raft') || t.includes('direction')) return `${base}art/char-luna-owl.jpg`;
  if (t.includes('friend') || t.includes('calm') || t.includes('emotion')) return `${base}art/char-benny-bear.jpg`;
  if (type === 'worksheet') return `${base}art/library-finn-fox.jpg`;
  return `${base}art/hero-ollie.jpg`;
}

export default function Studio({ goView }: Props) {
  const {
    patients,
    activePatient,
    setActivePatientId,
    activePlan,
    setActivePlan,
    movePlanItem,
    updatePlanItem,
    launchGame,
    favoriteIds,
    recentActivityIds,
    templates,
    saveCurrentAsTemplate,
    loadTemplate,
    recordedSessions,
  } = useStudio();
  const { settings, setDifficulty } = useSettings();

  const [editing, setEditing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState(activePatient.goals[0]?.id ?? '');
  const [tplName, setTplName] = useState('');
  const [showTplSave, setShowTplSave] = useState(false);

  const completedCount = activePlan.items.filter((i) => i.completed).length;
  const totalItems = activePlan.items.length;
  const nextPendingIdx = activePlan.items.findIndex((i) => !i.completed);
  const isInProgress = completedCount > 0 && completedCount < totalItems;
  const remainingMinutes = activePlan.items
    .filter((i) => !i.completed)
    .reduce((sum, i) => sum + i.minutes, 0);

  const quickNewSession = () => {
    const goalObj = activePatient.goals.find((g) => g.id === selectedGoalId) ?? activePatient.goals[0];
    const plan = buildPlanFromGuided({
      ...DEFAULT_GUIDED_INPUT,
      discipline: activePatient.disciplines[0] ?? 'OT',
      ageYears: activePatient.ageYears,
      goalsText: goalObj?.title ?? 'Visual motor & dressing',
      durationMinutes: 30,
      language: settings.language,
    });
    setActivePlan({ ...plan, title: `${activePatient.firstName} · Custom 30 min Session` });
  };

  const quickReplaceItem = (itemId: string, currentGameId?: string) => {
    const pool = GAME_CATALOG.filter((g) => g.id !== currentGameId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    updatePlanItem(itemId, {
      type: 'game',
      title: pick.title,
      titleEs: pick.titleEs,
      discipline: pick.disciplines[0],
      goalLabel: pick.skills[0] ?? 'Therapeutic Play',
      gameConfig: createDefaultGameConfig(pick, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }),
    });
  };

  const startOrResumeSession = () => {
    const games = activePlan.items.filter((i) => i.gameConfig);
    const targetIdx = Math.max(0, games.findIndex((i) => !i.completed));
    if (games.length > 0) {
      launchGame({
        config: games[targetIdx].gameConfig!,
        planItemId: games[targetIdx].id,
        returnTo: 'therapist',
        adventureQueue: games,
        adventureIndex: targetIdx,
      });
    } else {
      goView('games');
    }
  };

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return { games: [], templates: [] };
    return {
      games: GAME_CATALOG.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.skills.some((s) => s.toLowerCase().includes(q)) ||
          g.disciplines.some((d) => d.toLowerCase().includes(q))
      ).slice(0, 4),
      templates: ALL_WORKSHEET_TEMPLATES.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.functionalGoal.toLowerCase().includes(q) ||
          t.skillCategory.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [search]);

  const favGames = GAME_CATALOG.filter((g) => favoriteIds.includes(g.id));
  const recentGames = recentActivityIds
    .map((id) => GAME_CATALOG.find((g) => g.id === id))
    .filter((g): g is (typeof GAME_CATALOG)[number] => Boolean(g));

  return (
    <div className="space-y-5 pb-8">
      {/* Top Breadcrumb + Fictional Learner & Skill Level Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-forest-600 uppercase tracking-wide" aria-label="Breadcrumb">
            Today · {activePatient.firstName} {activePatient.lastInitial}.
            {totalItems > 0 && ` › Step ${nextPendingIdx === -1 ? totalItems : nextPendingIdx + 1} of ${totalItems}`}
          </div>
          <h1 className="font-display font-bold text-3xl text-forest-800 leading-tight">
            Today’s Workspace
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <label className="inline-flex items-center gap-2 bg-white border border-cream-300 rounded-full px-3.5 py-2 min-h-[44px] shadow-soft text-xs font-bold text-forest-800">
            <Users className="w-4 h-4 text-forest-600" />
            <select
              value={activePatient.id}
              onChange={(e) => setActivePatientId(e.target.value)}
              aria-label="Select fictional learner"
              className="bg-transparent font-extrabold focus:outline-none cursor-pointer"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastInitial}. ({p.ageYears}y)
                </option>
              ))}
            </select>
          </label>
          <select
            value={settings.difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            aria-label="Skill difficulty level"
            className="input !w-auto !py-2 min-h-[44px] text-xs font-bold rounded-full"
          >
            <option value="easy">Skill: Beginner</option>
            <option value="standard">Skill: Standard</option>
            <option value="challenge">Skill: Challenge</option>
          </select>
        </div>
      </div>

      {/* Goal-Aware Search Bar */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-forest-600 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by therapy goal, skill, or game (e.g. dressing, scanning, WH questions, coins)..."
            aria-label="Search goals, games, and worksheets"
            className="input !pl-11 !py-3 min-h-[44px] rounded-full shadow-soft"
          />
        </div>
        {search.trim() && (
          <div className="card p-4 space-y-3">
            {searchResults.games.length === 0 && searchResults.templates.length === 0 ? (
              <div className="text-center py-2 space-y-2">
                <p className="text-sm font-bold text-forest-700">No matches for “{search}”</p>
                <button onClick={() => setSearch('')} className="btn-secondary !py-1.5 min-h-[44px] text-xs">
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                {searchResults.games.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                    className="flex items-center justify-between p-3 rounded-2xl bg-cream-50 border border-cream-200 hover:border-forest-500 text-left min-h-[44px]"
                  >
                    <div>
                      <div className="font-extrabold text-forest-800">{g.title}</div>
                      <div className="text-forest-600">Game · {g.skills.slice(0, 2).join(', ')}</div>
                    </div>
                    <Play className="w-4 h-4 text-forest-700 shrink-0" />
                  </button>
                ))}
                {searchResults.templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => goView('printables')}
                    className="flex items-center justify-between p-3 rounded-2xl bg-cream-50 border border-cream-200 hover:border-forest-500 text-left min-h-[44px]"
                  >
                    <div>
                      <div className="font-extrabold text-forest-800">{t.title}</div>
                      <div className="text-forest-600">Printable · {t.functionalGoal}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-forest-700 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Prominent Resume / Start Session Banner */}
      <section className="rounded-[1.75rem] bg-sage border-2 border-white shadow-card overflow-hidden">
        <div className="grid sm:grid-cols-5 items-center">
          <div className="sm:col-span-3 p-5 sm:p-7 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge bg-white/90 text-forest-800 text-[11px]">
                {isInProgress ? `In Progress · ${completedCount}/${totalItems} done` : 'Today’s Session'}
              </span>
              <span className="text-xs font-extrabold text-forest-700">
                {remainingMinutes} min remaining · {activePatient.disciplines.join(' + ')}
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-800 leading-tight">
              {activePlan.title.replace(/^.*?·\s*/, '')}
            </h2>
            {activePatient.goals.length > 0 && (
              <div className="pt-1">
                <select
                  value={selectedGoalId}
                  onChange={(e) => setSelectedGoalId(e.target.value)}
                  aria-label="Active plan-of-care goal"
                  className="input !py-2 min-h-[44px] text-xs font-bold bg-white/90"
                >
                  {activePatient.goals.map((g) => (
                    <option key={g.id} value={g.id}>Goal ({g.discipline}): {g.title}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="sm:col-span-2 h-40 sm:h-48 overflow-hidden relative">
            <img
              src={`${base}art/studio-ollie-dino.jpg`}
              alt="Ollie the Otter and Daisy the Dinosaur"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
        <div className="px-5 pb-5 pt-2 bg-sage flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={startOrResumeSession}
            className="btn-primary flex-1 py-3.5 min-h-[48px] text-base shadow-card"
          >
            {isInProgress ? 'Resume Session' : 'Start Session'} <Play className="w-4 h-4 fill-ivory" />
          </button>
          <button
            onClick={() => goView('copilot')}
            className="btn-secondary min-h-[48px] px-5 text-sm"
          >
            <Sparkles className="w-4 h-4" /> Session Builder
          </button>
        </div>
      </section>

      {/* Session Plan Timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-2xl text-forest-800">Session Plan</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTplSave((v) => !v)}
              className="btn-secondary !py-2 !px-3 min-h-[44px] text-xs"
            >
              <Bookmark className="w-3.5 h-3.5" /> Save Template
            </button>
            <button
              onClick={() => setEditing((v) => !v)}
              className="btn-secondary !py-2 !px-3 min-h-[44px] text-xs"
            >
              {editing ? 'Done' : 'Edit'} <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showTplSave && (
          <div className="card p-3.5 flex gap-2 items-center">
            <input
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Template name (e.g. 30m Dressing & Scanning)"
              className="input !py-2 min-h-[44px] text-xs"
            />
            <button
              onClick={() => {
                if (!tplName.trim()) return;
                saveCurrentAsTemplate(tplName.trim());
                setTplName('');
                setShowTplSave(false);
              }}
              className="btn-primary min-h-[44px] text-xs shrink-0"
            >
              Save
            </button>
          </div>
        )}

        <div className="card divide-y divide-cream-200 overflow-hidden">
          {activePlan.items.map((item, idx) => (
            <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-cream-50/70 transition">
              <button
                onClick={() => {
                  if (item.gameConfig) {
                    launchGame({ config: item.gameConfig, planItemId: item.id, returnTo: 'therapist' });
                  } else {
                    goView('planner');
                  }
                }}
                className="flex items-center gap-3.5 min-w-0 flex-1 text-left min-h-[44px]"
              >
                <img
                  src={itemThumb(item.title, item.type)}
                  alt=""
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-white shrink-0 shadow-soft"
                />
                <div className="min-w-0">
                  <div className="font-extrabold text-sm sm:text-base text-forest-800 truncate flex items-center gap-1.5">
                    {item.completed && <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0" />}
                    <span>{item.title}</span>
                  </div>
                  <div className="text-xs font-semibold text-forest-600 truncate">
                    {item.discipline} · {item.goalLabel}
                  </div>
                </div>
              </button>

              {editing ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => quickReplaceItem(item.id, item.gameConfig?.gameId)} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl bg-sage text-forest-800" aria-label="Swap activity">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button onClick={() => movePlanItem(item.id, -1)} disabled={idx === 0} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl bg-cream-100 disabled:opacity-30" aria-label="Move up">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button onClick={() => movePlanItem(item.id, 1)} disabled={idx === activePlan.items.length - 1} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl bg-cream-100 disabled:opacity-30" aria-label="Move down">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-bold text-forest-600 shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{item.minutes} min</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <button onClick={() => goView('copilot')} className="btn-secondary min-h-[44px] py-3 text-sm">
            <Sparkles className="w-4 h-4 text-forest-600" /> Plan with AI
          </button>
          <button onClick={quickNewSession} className="btn-secondary min-h-[44px] py-3 text-sm">
            <Plus className="w-4 h-4 text-forest-700" /> New 30m Session
          </button>
          <button onClick={() => goView('social')} className="btn-mint min-h-[44px] py-3 text-sm col-span-2 sm:col-span-1">
            <Users className="w-4 h-4 text-forest-700" /> Group Play (2–8 Kids)
          </button>
        </div>
      </section>

      {/* Pinned Favorites, Recently Used, Templates & Recent Trials */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-forest-800 flex items-center gap-2">
              <Heart className="w-4 h-4 text-coral-500" /> Pinned Favorites
            </h3>
            <button onClick={() => goView('games')} className="text-xs font-bold text-forest-600 hover:underline min-h-[44px] px-2">
              Browse all 15
            </button>
          </div>
          {favGames.length === 0 ? (
            <div className="rounded-2xl bg-cream-50 p-4 text-xs font-semibold text-forest-600">
              No pinned games yet. Tap the heart icon in Games to pin favorites here.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {favGames.slice(0, 4).map((g) => (
                <button
                  key={g.id}
                  onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                  className="flex items-center gap-2.5 p-2.5 min-h-[48px] rounded-2xl bg-cream-50 border border-cream-200 hover:border-forest-500 text-left transition"
                >
                  <img src={CHARACTERS[g.mascot].image} alt={g.title} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                  <span className="text-xs font-extrabold text-forest-800 line-clamp-2">{g.title}</span>
                </button>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-cream-200 space-y-2">
            <div className="text-xs font-extrabold text-forest-600 uppercase tracking-wide flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" /> Recently Used
            </div>
            <div className="flex flex-wrap gap-2">
              {recentGames.slice(0, 4).map((g) => (
                <button
                  key={g.id}
                  onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                  className="chip min-h-[44px]"
                >
                  <Play className="w-3 h-3" /> {g.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-forest-800 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-forest-600" /> Reusable Templates
            </h3>
            <button onClick={() => goView('progress')} className="text-xs font-bold text-forest-600 hover:underline min-h-[44px] px-2">
              Open Progress
            </button>
          </div>
          <div className="space-y-2">
            {templates.slice(0, 3).map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => loadTemplate(tpl)}
                className="w-full flex items-center justify-between p-3 min-h-[48px] rounded-2xl bg-cream-50 border border-cream-200 hover:border-forest-500 text-left text-xs transition"
              >
                <div>
                  <div className="font-extrabold text-forest-800">{tpl.name}</div>
                  <div className="text-forest-600">{tpl.discipline} · {tpl.durationMinutes} min</div>
                </div>
                <span className="badge bg-sage text-forest-800">Load</span>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-cream-200 space-y-1.5">
            <div className="text-xs font-extrabold text-forest-600 uppercase tracking-wide flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Latest Trial Log
            </div>
            {recordedSessions.slice(0, 2).map((r) => (
              <button
                key={r.id}
                onClick={() => goView('progress')}
                className="w-full flex items-center justify-between p-2.5 min-h-[44px] rounded-xl bg-cream-50 border border-cream-200 hover:border-forest-500 text-left text-xs"
              >
                <span className="font-bold text-forest-800 truncate">{r.activityTitle}</span>
                <span className="badge bg-sage text-forest-800 tabular-nums shrink-0">{r.independentCorrect}/{r.trials}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
