/* Section 1: Therapist Studio — matches Reference 1 (photo-3.png)
 * Fast, clear clinical dashboard:
 *   - Child profile selector pill + Demo learner indicator
 *   - Illustrated "Today's session" sage banner with Ollie & Daisy + Start session ▶
 *   - Editable Session plan timeline (reorder, quick replace, tap to launch)
 *   - Plan with AI & + New session CTAs
 *   - Favorites, Recently used, & Quick access to Progress */

import { useState } from 'react';
import {
  Play, Sparkles, Plus, ChevronRight, Pencil, Users,
  ArrowUp, ArrowDown, RefreshCw, Heart, Clock, CheckCircle2, FileText,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { GAME_CATALOG } from '@/lib/gameCatalog';
import { buildPlanFromGuided, createDefaultGameConfig, DEFAULT_GUIDED_INPUT } from '@/lib/goalToPlay';
import { CHARACTERS } from '@/lib/characters';

export type StudioView = 'studio' | 'copilot' | 'games' | 'printables' | 'planner' | 'progress' | 'social';

interface Props {
  goView: (v: StudioView) => void;
}

const base = import.meta.env.BASE_URL;

function itemThumb(title: string, type: string): string {
  const l = title.toLowerCase();
  if (l.includes('dress')) return `${base}art/char-daisy-dino.jpg`;
  if (l.includes('market') || l.includes('money')) return `${base}art/river-market.jpg`;
  if (l.includes('morning') || l.includes('routine')) return `${base}art/morning-routine.jpg`;
  if (l.includes('rescue') || l.includes('scan')) return `${base}art/river-rescue.jpg`;
  if (l.includes('rainbow') || l.includes('art') || l.includes('color') || l.includes('lazy')) return `${base}art/art-studio.jpg`;
  if (l.includes('speech') || l.includes('raft') || l.includes('direction')) return `${base}art/char-luna-owl.jpg`;
  if (l.includes('calm') || l.includes('feel') || l.includes('social')) return `${base}art/char-benny-bear.jpg`;
  if (type === 'worksheet') return `${base}art/library-finn-fox.jpg`;
  return `${base}art/hero-ollie.jpg`;
}

export default function Studio({ goView }: Props) {
  const {
    patients, activePatient, setActivePatientId, activePlan, setActivePlan,
    movePlanItem, updatePlanItem, favoriteIds, recordedSessions, launchGame, setMode,
  } = useStudio();

  const [editing, setEditing] = useState(false);

  const favGames = favoriteIds
    .map((id) => GAME_CATALOG.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const startSession = () => {
    const games = activePlan.items.filter((i) => i.type === 'game' && i.gameConfig);
    if (games.length > 0) {
      launchGame({
        config: games[0].gameConfig!,
        planItemId: games[0].id,
        returnTo: 'child',
        adventureQueue: games,
        adventureIndex: 0,
      });
    } else {
      setMode('child');
    }
  };

  const quickNewSession = () => {
    const fresh = buildPlanFromGuided({
      ...DEFAULT_GUIDED_INPUT,
      ageYears: activePatient.ageYears,
      discipline: activePatient.disciplines[0] ?? 'OT',
      interests: activePatient.preferredTheme,
    });
    fresh.title = `${activePatient.firstName} ${activePatient.lastInitial}. · Custom Session`;
    setActivePlan(fresh);
    goView('copilot');
  };

  const quickReplaceItem = (itemId: string, currentGameId?: string) => {
    const idx = GAME_CATALOG.findIndex((g) => g.id === currentGameId);
    const nextGame = GAME_CATALOG[(idx + 1) % GAME_CATALOG.length];
    updatePlanItem(itemId, {
      type: 'game',
      title: nextGame.title,
      titleEs: nextGame.titleEs,
      discipline: nextGame.disciplines[0],
      goalLabel: nextGame.skills[0],
      gameConfig: createDefaultGameConfig(nextGame, { theme: activePatient.preferredTheme }),
    });
  };

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Page Title + Learner Selector */}
      <div className="space-y-2.5">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Therapist Studio
        </h1>
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={activePatient.id}
            onChange={(e) => setActivePatientId(e.target.value)}
            aria-label="Select fictional learner"
            className="rounded-full bg-sage border border-forest-200 px-4 py-1.5 text-sm font-extrabold text-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-500/30 cursor-pointer"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.firstName} {p.lastInitial}. ({p.ageYears}y)
              </option>
            ))}
          </select>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-500">
            <Users className="w-4 h-4" /> Demo learner
          </span>
        </div>
      </div>

      {/* Reference-Matched "Today's session" Illustrated Sage Card */}
      <section className="rounded-[2rem] bg-sage border-2 border-white shadow-card overflow-hidden relative">
        <div className="grid sm:grid-cols-5 items-center">
          <div className="sm:col-span-3 p-6 sm:p-7 space-y-2 relative z-10">
            <div className="text-xs font-extrabold text-forest-600 uppercase tracking-wide">
              Today’s session
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700 leading-tight">
              {activePlan.title.replace(/^.*?·\s*/, '')}
            </h2>
            <p className="text-sm font-bold text-forest-600">
              {activePlan.durationMinutes} min · {activePatient.disciplines.join(' + ')}
            </p>
          </div>
          <div className="sm:col-span-2 h-40 sm:h-48 overflow-hidden relative">
            <img
              src={`${base}art/studio-ollie-dino.jpg`}
              alt="Ollie the Otter hugging Daisy the Dinosaur"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
        <div className="px-5 pb-5 pt-1 bg-sage">
          <button
            onClick={startSession}
            className="btn-primary w-full py-3.5 text-base shadow-card"
          >
            Start session <Play className="w-4 h-4 fill-ivory" />
          </button>
        </div>
      </section>

      {/* Session Plan Timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-forest-700">Session plan</h2>
          <button
            onClick={() => setEditing((v) => !v)}
            className="text-sm font-bold text-forest-600 hover:text-forest-800 inline-flex items-center gap-1.5"
          >
            {editing ? 'Done' : 'Edit'} <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="card divide-y divide-cream-200 overflow-hidden">
          {activePlan.items.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-cream-50/70 transition"
            >
              <button
                onClick={() => {
                  if (item.gameConfig) {
                    launchGame({ config: item.gameConfig, planItemId: item.id, returnTo: 'therapist' });
                  } else {
                    goView('planner');
                  }
                }}
                className="flex items-center gap-3.5 min-w-0 flex-1 text-left"
              >
                <img
                  src={itemThumb(item.title, item.type)}
                  alt=""
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-white shrink-0 shadow-card"
                />
                <div className="min-w-0">
                  <div className="font-extrabold text-sm sm:text-base text-forest-700 truncate flex items-center gap-1.5">
                    {item.completed && <CheckCircle2 className="w-4 h-4 text-forest-500 shrink-0" />}
                    <span>{item.title}</span>
                  </div>
                  <div className="text-xs font-semibold text-forest-500 truncate">
                    {item.discipline} · {item.goalLabel}
                  </div>
                </div>
              </button>

              {editing ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => quickReplaceItem(item.id, item.gameConfig?.gameId)}
                    className="p-2 rounded-xl bg-sage text-forest-700 hover:bg-mint-200"
                    title="Swap activity"
                    aria-label="Swap activity"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => movePlanItem(item.id, -1)}
                    disabled={idx === 0}
                    className="p-2 rounded-xl bg-cream-100 hover:bg-cream-200 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => movePlanItem(item.id, 1)}
                    disabled={idx === activePlan.items.length - 1}
                    className="p-2 rounded-xl bg-cream-100 hover:bg-cream-200 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-bold text-forest-500 shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{item.minutes} min</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Plan with AI + New Session + Social Group Play */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <button onClick={() => goView('copilot')} className="btn-secondary py-3 text-sm">
            <Sparkles className="w-4 h-4 text-forest-500" /> Plan with AI
          </button>
          <button onClick={quickNewSession} className="btn-secondary py-3 text-sm">
            <Plus className="w-4 h-4 text-forest-700" /> New session
          </button>
          <button onClick={() => goView('social')} className="btn-mint py-3 text-sm col-span-2 sm:col-span-1">
            <Users className="w-4 h-4 text-forest-700" /> Group Play (2–8 Kids)
          </button>
        </div>
      </section>

      {/* Meet the 8 Storybook Companions + Favorites & Recent */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-forest-700 flex items-center gap-2">
              <Heart className="w-4 h-4 text-coral-500" /> Favorite Games
            </h3>
            <button onClick={() => goView('games')} className="text-xs font-bold text-forest-500 hover:underline">
              Browse all 15
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {favGames.slice(0, 4).map((g) => (
              <button
                key={g.id}
                onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme }), returnTo: 'therapist' })}
                className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-cream-50 border border-cream-200 hover:border-forest-400 text-left transition"
              >
                <img src={CHARACTERS[g.mascot].image} alt={g.title} className="w-9 h-9 rounded-xl object-cover shrink-0" />
                <span className="text-xs font-extrabold text-forest-700 line-clamp-2">{g.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-forest-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-forest-500" /> Recent Notes & Trials
            </h3>
            <button onClick={() => goView('progress')} className="text-xs font-bold text-forest-500 hover:underline">
              Open Progress
            </button>
          </div>
          <div className="space-y-2">
            {recordedSessions.slice(0, 3).map((r) => (
              <button
                key={r.id}
                onClick={() => goView('progress')}
                className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-cream-50 border border-cream-200 hover:border-forest-400 text-left text-xs transition"
              >
                <div>
                  <div className="font-extrabold text-forest-700">{r.activityTitle}</div>
                  <div className="text-forest-500">{r.patientName} · {r.assistanceLevel}</div>
                </div>
                <span className="badge bg-sage text-forest-700 tabular-nums">
                  {r.independentCorrect}/{r.trials}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
