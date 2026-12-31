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
import { CharacterPortrait } from '@/components/AnimatedCharacter';
import { getCharacterForActivity } from '@/lib/activityRegistry';
import { matchBundleForGoal } from '@/lib/playPracticePrint';
import { ART_ASSETS } from '@/lib/artAssets';

export type StudioView = 'studio' | 'copilot' | 'games' | 'printables' | 'planner' | 'progress' | 'social' | 'settings';

interface Props {
  goView: (v: StudioView) => void;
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
          {/* Lush Sage Today's Session Banner (matching ref-therapist-studio.png) */}
          <section className="card !bg-gradient-to-br from-[#DDF1DB] via-[#EAF6E8] to-[#FFFDF8] !border-white/95 p-5 sm:p-6 space-y-4 overflow-hidden relative">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center rounded-full bg-forest-700 text-ivory px-3 py-1 text-xs font-extrabold tracking-wide shadow-sm">
                    {isInProgress ? `Today's session · ${completedCount}/${totalItems}` : "Today's session"}
                  </span>
                  <span className="text-xs font-bold text-forest-700/80">
                    {remainingMinutes} min remaining · {activePatient.disciplines.join(' + ')}
                  </span>
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-forest-800 leading-snug">
                  {activePlan.title.replace(/^.*?·\s*/, '')}
                </h2>
              </div>

              {/* Integrated Ollie & Daisy watercolor illustration */}
              <div className="hidden sm:flex shrink-0 w-36 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-card bg-cream-50 items-center justify-center">
                <img
                  src={ART_ASSETS.studioOllieDino}
                  alt="Ollie the Otter and Daisy the Dinosaur"
                  className="w-full h-full object-cover object-center"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
            </div>

            {/* Active Goal Selector & Progress Bar */}
            <div className="space-y-2.5 min-w-0">
              {activePatient.goals.length > 0 && (
                <select
                  value={selectedGoalId}
                  onChange={(e) => setSelectedGoalId(e.target.value)}
                  aria-label="Active plan-of-care goal"
                  className="input w-full max-w-full !py-2 min-h-[44px] text-xs font-semibold bg-[#FFFDF8]/95 truncate"
                >
                  {activePatient.goals.map((g) => (
                    <option key={g.id} value={g.id}>Goal ({g.discipline}): {g.title}</option>
                  ))}
                </select>
              )}

              <div className="flex items-center gap-3 text-xs font-bold text-forest-700">
                <div className="flex-1 h-2.5 rounded-full bg-white/80 border border-sage-400/50 overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="tabular-nums">{progressPct}% complete</span>
              </div>
            </div>

            {/* Differentiated Primary (Golden) vs Secondary Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={startOrResumeSession}
                className="btn-honey px-6 py-2.5 min-h-[44px] text-sm"
              >
                <Play className="w-4 h-4 fill-forest-900" />
                {isInProgress ? 'Resume Session' : 'Start Session'}
              </button>
              <button
                onClick={() => goView('copilot')}
                className="btn-secondary !bg-[#FFFDF8]/90 px-4 py-2.5 min-h-[44px] text-sm"
              >
                <Sparkles className="w-4 h-4 text-teal-600" /> Session Builder
              </button>
              <button
                onClick={() => goView('social')}
                className="btn-ghost px-3 py-2.5 min-h-[44px] text-xs font-bold text-forest-700"
              >
                <Users className="w-4 h-4" /> Group Play (2–8)
              </button>
            </div>
          </section>

          {/* Illustrated River-Journey Session Timeline */}
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-forest-800">Session Journey</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={quickNewSession}
                  className="btn-ghost !py-2 !px-3 min-h-[44px] text-xs font-bold"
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

            <div className="card p-4 sm:p-5 space-y-2 relative overflow-hidden">
              {activePlan.items.map((item, idx) => (
                <div key={item.id} className="relative">
                  {idx < activePlan.items.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="absolute left-[29px] top-[52px] bottom-[-12px] w-0.5 border-l-2 border-dashed border-teal-500/40 pointer-events-none"
                    />
                  )}
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl bg-cream-50/75 hover:bg-mint-50/70 border border-cream-200/80 transition relative z-10">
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
                      <span className={`w-8 h-8 rounded-full font-extrabold text-xs grid place-items-center shrink-0 border-2 shadow-sm ${
                        item.completed
                          ? 'bg-teal-500 text-ivory border-white'
                          : 'bg-honey-300 text-forest-800 border-white'
                      }`}>
                        {item.completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </span>
                      <CharacterPortrait id={getCharacterForActivity(item.title, item.gameConfig?.gameId)} sizePx={48} mood="happy" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-forest-800 truncate">{item.title}</div>
                        <div className="text-xs font-semibold text-forest-500 truncate">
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
                      <div className="flex items-center gap-2 text-xs font-bold text-forest-600 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-teal-600" />
                        <span className="tabular-nums">{item.minutes}m</span>
                        <ChevronRight className="w-4 h-4 text-forest-400" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Goal Progress, Favorites, Recent & Templates */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Goal Progress */}
          <div className="card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-forest-800 flex items-center gap-2">
                <Target className="w-4 h-4 text-teal-600" /> Goal Progress ({activePatient.firstName})
              </h3>
              <button onClick={() => goView('progress')} className="text-xs font-bold text-teal-600 hover:underline min-h-[44px] px-1">
                Full Progress
              </button>
            </div>
            <div className="space-y-3">
              {activePatient.goals.map((g) => (
                <div key={g.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-forest-700 gap-2">
                    <span className="truncate">{g.title}</span>
                    <span className="tabular-nums text-teal-600 shrink-0">{g.avgAccuracy}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-cream-200 overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${g.avgAccuracy}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Phase 7: Unified PLAY · PRACTICE · PRINT Goal Bundle */}
          {(() => {
            const activeGoalTitle = activePatient.goals.find((g) => g.id === selectedGoalId)?.title ?? activePatient.goals[0]?.title ?? '';
            const ppp = matchBundleForGoal(activeGoalTitle);
            const pppGame = GAME_CATALOG.find((g) => g.id === ppp.gameId);
            const es = settings.language === 'es';
            return (
              <div className="card p-5 space-y-3 border-sage-400/60 bg-gradient-to-br from-[#FFFDF8] to-[#DDF1DB]/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="badge bg-forest-700 text-ivory">Play · Practice · Print</span>
                  <span className="text-[11px] font-bold text-forest-600">{ppp.discipline}</span>
                </div>
                <div className="font-display font-bold text-sm text-forest-800">
                  {es ? ppp.titleEs : ppp.title}
                </div>
                <div className="text-xs text-forest-700 space-y-1.5">
                  <p><b>Hands-On:</b> {es ? ppp.handsOnActivityEs : ppp.handsOnActivity}</p>
                  <p><b>Caregiver Home Tip:</b> {es ? ppp.caregiverHomeTipEs : ppp.caregiverHomeTip}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {pppGame && (
                    <button
                      onClick={() => launchGame({ config: createDefaultGameConfig(pppGame, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                      className="btn-honey !py-2 !px-3 min-h-[40px] text-xs"
                    >
                      <Play className="w-3.5 h-3.5 fill-forest-900" /> Play Game
                    </button>
                  )}
                  <button
                    onClick={() => goView('printables')}
                    className="btn-secondary !py-2 !px-3 min-h-[40px] text-xs"
                  >
                    <FileText className="w-3.5 h-3.5" /> Print / Draw on Page
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Pinned Favorites & Recently Used */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-forest-800 flex items-center gap-2">
                <Heart className="w-4 h-4 text-terracotta" /> Pinned Favorites
              </h3>
              <button onClick={() => goView('games')} className="text-xs font-bold text-teal-600 hover:underline min-h-[44px] px-1">
                All 15 Games
              </button>
            </div>
            {favGames.length === 0 ? (
              <p className="text-xs text-forest-500">Pin games in the Games gallery to keep them one tap away.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {favGames.slice(0, 4).map((g) => (
                  <button
                    key={g.id}
                    onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme, difficulty: settings.difficulty }), returnTo: 'therapist' })}
                    className="flex items-center gap-2.5 p-2.5 min-h-[52px] rounded-2xl bg-cream-50/90 border border-cream-300 hover:border-teal-500 text-left transition"
                  >
                    <CharacterPortrait id={g.mascot} sizePx={38} />
                    <span className="text-xs font-bold text-forest-800 line-clamp-2">{g.title}</span>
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
