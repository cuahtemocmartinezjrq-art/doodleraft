/* Section 1: Today (Therapist Studio)
 * Calm, editorial pediatric therapy productivity workspace:
 *   - Compact top bar with learner selector, skill level & goal-aware search
 *   - Restrained session overview with small integrated Ollie illustration (no oversized banner)
 *   - Purposeful 2-column desktop layout: Timeline (left) + Goal Progress, Favorites & Tools (right) */

import { useMemo, useState } from 'react';
import {
  Play, Sparkles, Plus, ChevronRight, Pencil, Users, Search,
  ArrowUp, ArrowDown, RefreshCw, Heart, Clock, CheckCircle2, FileText, Bookmark, History, Target,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { useSettings, type Difficulty } from '@/lib/settings';
import { GAME_CATALOG } from '@/lib/gameCatalog';
import { ALL_WORKSHEET_TEMPLATES } from '@/lib/worksheetGenerator';
import { buildPlanFromGuided, createDefaultGameConfig, DEFAULT_GUIDED_INPUT } from '@/lib/goalToPlay';
import { StorybookCharacter } from '@/components/StorybookArt';
import type { CharacterId } from '@/lib/characters';

export type StudioView = 'studio' | 'copilot' | 'games' | 'printables' | 'planner' | 'progress' | 'social' | 'settings';

interface Props {
  goView: (v: StudioView) => void;
}

function itemCharacter(title: string): CharacterId {
  const t = title.toLowerCase();
  if (t.includes('dress') || t.includes('dino')) return 'daisy';
  if (t.includes('market') || t.includes('money') || t.includes('coin')) return 'willow';
  if (t.includes('morning') || t.includes('routine') || t.includes('kitchen') || t.includes('laundry')) return 'toby';
  if (t.includes('rescue') || t.includes('scan') || t.includes('memory')) return 'pip';
  if (t.includes('rainbow') || t.includes('draw') || t.includes('trace') || t.includes('eight')) return 'finn';
  if (t.includes('speech') || t.includes('raft') || t.includes('direction')) return 'luna';
  if (t.includes('friend') || t.includes('calm') || t.includes('emotion')) return 'benny';
  return 'ollie';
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
  const progressPct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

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
    <div className="space-y-6 pb-8">
      {/* Compact Top Bar: Breadcrumb, Learner, Skill Level & Goal Search */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-forest-500 tracking-wide" aria-label="Breadcrumb">
              Today · {activePatient.firstName} {activePatient.lastInitial}.
              {totalItems > 0 && ` › Step ${nextPendingIdx === -1 ? totalItems : nextPendingIdx + 1} of ${totalItems}`}
            </div>
            <h1 className="font-display font-semibold text-2xl sm:text-3xl text-forest-700 leading-tight mt-0.5">
              Therapist Studio
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <label className="inline-flex items-center gap-2 bg-white border border-cream-300 rounded-xl px-3 py-2 min-h-[44px] text-xs font-semibold text-forest-700">
              <Users className="w-4 h-4 text-teal-500" />
              <select
                value={activePatient.id}
                onChange={(e) => setActivePatientId(e.target.value)}
                aria-label="Select fictional learner"
                className="bg-transparent font-bold focus:outline-none cursor-pointer"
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
              className="input !w-auto !py-2 min-h-[44px] text-xs font-semibold rounded-xl"
            >
              <option value="easy">Skill: Beginner</option>
              <option value="standard">Skill: Standard</option>
              <option value="challenge">Skill: Challenge</option>
            </select>
          </div>
        </div>

        {/* Goal-Aware Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-forest-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by therapy goal, skill, or game (e.g. dressing, scanning, WH questions, coins)..."
            aria-label="Search goals, games, and worksheets"
            className="input !pl-11 !py-2.5 min-h-[44px] rounded-xl bg-white border-cream-300"
          />
        </div>

        {search.trim() && (
          <div className="card p-4 space-y-3">
            {searchResults.games.length === 0 && searchResults.templates.length === 0 ? (
              <div className="text-center py-2 space-y-2">
                <p className="text-sm font-semibold text-forest-700">No matches for “{search}”</p>
                <button onClick={() => setSearch('')} className="btn-secondary !py-1.5 min-h-[44px] text-xs">
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                {searchResults.games.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                    className="flex items-center justify-between p-3 rounded-xl bg-cream-50 border border-cream-300 hover:border-teal-500 text-left min-h-[44px]"
                  >
                    <div>
                      <div className="font-bold text-forest-700">{g.title}</div>
                      <div className="text-forest-400">Game · {g.skills.slice(0, 2).join(', ')}</div>
                    </div>
                    <Play className="w-4 h-4 text-teal-500 shrink-0" />
                  </button>
                ))}
                {searchResults.templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => goView('printables')}
                    className="flex items-center justify-between p-3 rounded-xl bg-cream-50 border border-cream-300 hover:border-teal-500 text-left min-h-[44px]"
                  >
                    <div>
                      <div className="font-bold text-forest-700">{t.title}</div>
                      <div className="text-forest-400">Printable · {t.functionalGoal}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-teal-500 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Purposeful Two-Column Workspace */}
      <div className="grid lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Left Column (7 cols): Restrained Session Overview + Scannable Timeline */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          {/* Restrained Session Overview Card */}
          <section className="bg-white rounded-2xl border border-cream-300 p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center rounded-lg bg-sage px-2.5 py-0.5 text-xs font-semibold text-forest-700">
                    {isInProgress ? `In Progress · ${completedCount}/${totalItems}` : 'Active Session'}
                  </span>
                  <span className="text-xs font-semibold text-forest-400">
                    {remainingMinutes} min remaining · {activePatient.disciplines.join(' + ')}
                  </span>
                </div>
                <h2 className="font-display font-semibold text-xl sm:text-2xl text-forest-700 leading-snug">
                  {activePlan.title.replace(/^.*?·\s*/, '')}
                </h2>
              </div>

              {/* Small integrated mascot illustration */}
              <div className="hidden sm:block shrink-0">
                <StorybookCharacter id="ollie" size={64} mood="happy" />
              </div>
            </div>

            {/* Active Goal Selector & Progress Bar */}
            <div className="space-y-2.5 min-w-0">
              {activePatient.goals.length > 0 && (
                <select
                  value={selectedGoalId}
                  onChange={(e) => setSelectedGoalId(e.target.value)}
                  aria-label="Active plan-of-care goal"
                  className="input w-full max-w-full !py-2 min-h-[44px] text-xs font-semibold bg-cream-50 truncate"
                >
                  {activePatient.goals.map((g) => (
                    <option key={g.id} value={g.id}>Goal ({g.discipline}): {g.title}</option>
                  ))}
                </select>
              )}

              <div className="flex items-center gap-3 text-xs font-semibold text-forest-400">
                <div className="flex-1 h-2 rounded-full bg-cream-200 overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="tabular-nums">{progressPct}% complete</span>
              </div>
            </div>

            {/* Differentiated Primary vs Secondary Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={startOrResumeSession}
                className="btn-primary px-6 py-2.5 min-h-[44px] text-sm"
              >
                <Play className="w-4 h-4 fill-ivory" />
                {isInProgress ? 'Resume Session' : 'Start Session'}
              </button>
              <button
                onClick={() => goView('copilot')}
                className="btn-secondary px-4 py-2.5 min-h-[44px] text-sm"
              >
                <Sparkles className="w-4 h-4 text-teal-500" /> Session Builder
              </button>
              <button
                onClick={() => goView('social')}
                className="btn-ghost px-3 py-2.5 min-h-[44px] text-xs font-semibold"
              >
                <Users className="w-4 h-4" /> Group Play (2–8)
              </button>
            </div>
          </section>

          {/* Scannable Session Timeline */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-semibold text-xl text-forest-700">Session Timeline</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={quickNewSession}
                  className="btn-ghost !py-2 !px-3 min-h-[44px] text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> New 30m Plan
                </button>
                <button
                  onClick={() => setEditing((v) => !v)}
                  className="btn-secondary !py-2 !px-3 min-h-[44px] text-xs"
                >
                  {editing ? 'Done' : 'Edit'} <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-cream-300 divide-y divide-cream-200 overflow-hidden">
              {activePlan.items.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-cream-50 transition">
                  <button
                    onClick={() => {
                      if (item.gameConfig) {
                        launchGame({ config: item.gameConfig, planItemId: item.id, returnTo: 'therapist' });
                      } else {
                        goView('planner');
                      }
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left min-h-[44px]"
                  >
                    <span className="w-7 h-7 rounded-lg bg-cream-200 text-forest-700 font-bold text-xs grid place-items-center shrink-0">
                      {item.completed ? <CheckCircle2 className="w-4 h-4 text-teal-500" /> : idx + 1}
                    </span>
                    <StorybookCharacter id={itemCharacter(item.title)} size={42} mood="happy" />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-forest-700 truncate">{item.title}</div>
                      <div className="text-xs text-forest-400 truncate">
                        {item.discipline} · {item.type === 'game' ? 'Game' : item.type === 'worksheet' ? 'Printable' : 'Hands-on'} · {item.goalLabel}
                      </div>
                    </div>
                  </button>

                  {editing ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => quickReplaceItem(item.id, item.gameConfig?.gameId)} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl bg-sage text-forest-700" aria-label="Swap activity">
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
                    <div className="flex items-center gap-2 text-xs font-semibold text-forest-400 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{item.minutes}m</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Goal Progress, Favorites, Recent & Templates */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Goal Progress */}
          <div className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base text-forest-700 flex items-center gap-2">
                <Target className="w-4 h-4 text-teal-500" /> Goal Progress ({activePatient.firstName})
              </h3>
              <button onClick={() => goView('progress')} className="text-xs font-semibold text-teal-500 hover:underline min-h-[44px] px-1">
                Full Progress
              </button>
            </div>
            <div className="space-y-3">
              {activePatient.goals.map((g) => (
                <div key={g.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-forest-700 gap-2">
                    <span className="truncate">{g.title}</span>
                    <span className="tabular-nums text-teal-500 shrink-0">{g.avgAccuracy}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-cream-200 overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${g.avgAccuracy}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pinned Favorites & Recently Used */}
          <div className="bg-white rounded-2xl border border-cream-300 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base text-forest-700 flex items-center gap-2">
                <Heart className="w-4 h-4 text-terracotta" /> Pinned Favorites
              </h3>
              <button onClick={() => goView('games')} className="text-xs font-semibold text-teal-500 hover:underline min-h-[44px] px-1">
                All 15 Games
              </button>
            </div>
            {favGames.length === 0 ? (
              <p className="text-xs text-forest-400">Pin games in the Games gallery to keep them one tap away.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {favGames.slice(0, 4).map((g) => (
                  <button
                    key={g.id}
                    onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                    className="flex items-center gap-2.5 p-2.5 min-h-[48px] rounded-xl bg-cream-50 border border-cream-300 hover:border-teal-500 text-left transition"
                  >
                    <StorybookCharacter id={g.mascot} size={36} />
                    <span className="text-xs font-bold text-forest-700 line-clamp-2">{g.title}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-cream-200 space-y-2">
              <div className="text-[11px] font-bold text-forest-400 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" /> Recently Used
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentGames.slice(0, 3).map((g) => (
                  <button
                    key={g.id}
                    onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                    className="chip min-h-[44px] rounded-xl"
                  >
                    <Play className="w-3 h-3 text-teal-500" /> {g.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reusable Templates & Latest Trial */}
          <div className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base text-forest-700 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-teal-500" /> Reusable Templates
              </h3>
              <button
                onClick={() => setShowTplSave((v) => !v)}
                className="text-xs font-semibold text-teal-500 hover:underline min-h-[44px] px-1"
              >
                + Save current
              </button>
            </div>

            {showTplSave && (
              <div className="flex gap-2">
                <input
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Template name..."
                  className="input !py-1.5 min-h-[44px] text-xs"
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

            <div className="space-y-2">
              {templates.slice(0, 3).map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => loadTemplate(tpl)}
                  className="w-full flex items-center justify-between p-3 min-h-[44px] rounded-xl bg-cream-50 border border-cream-300 hover:border-teal-500 text-left text-xs transition"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-bold text-forest-700 truncate">{tpl.name}</div>
                    <div className="text-forest-400">{tpl.discipline} · {tpl.durationMinutes} min</div>
                  </div>
                  <span className="text-xs font-bold text-teal-500 shrink-0">Load</span>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-cream-200 space-y-1.5">
              <div className="text-[11px] font-bold text-forest-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Latest Trial
              </div>
              {recordedSessions.slice(0, 1).map((r) => (
                <button
                  key={r.id}
                  onClick={() => goView('progress')}
                  className="w-full flex items-center justify-between p-2.5 min-h-[44px] rounded-xl bg-cream-50 border border-cream-300 hover:border-teal-500 text-left text-xs"
                >
                  <span className="font-semibold text-forest-700 truncate">{r.activityTitle}</span>
                  <span className="badge bg-sage text-forest-700 tabular-nums shrink-0">{r.independentCorrect}/{r.trials}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
