/* Section 1: Therapist Studio
 * Apple-clean central workspace connecting Copilot, Active Session Plan,
 * Caseload, Favorite Games, Templates, and Recent Performance Trends. */

import {
  Sparkles, Play, Gamepad2, Printer, CalendarCheck, LineChart,
  ArrowRight, Heart, BookmarkCheck, Clock, Compass, CheckCircle2,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { getCatalogGame } from '@/lib/gameCatalog';
import { createDefaultGameConfig } from '@/lib/goalToPlay';
import { OllieOtter } from '@/components/Mascots';

export type StudioView = 'studio' | 'copilot' | 'games' | 'printables' | 'planner' | 'progress';

interface Props {
  goView: (v: StudioView) => void;
}

export default function Studio({ goView }: Props) {
  const {
    patients, activePatient, setActivePatientId, activePlan,
    favoriteIds, templates, loadTemplate, recordedSessions,
    launchGame, setMode,
  } = useStudio();

  const recentForPatient = recordedSessions.filter((r) => r.patientId === activePatient.id).slice(0, 4);
  const totalTrials = recordedSessions.reduce((s, r) => s + r.trials, 0);
  const totalIndep = recordedSessions.reduce((s, r) => s + r.independentCorrect, 0);
  const avgIndep = totalTrials ? Math.round((totalIndep / totalTrials) * 100) : 0;

  const nextItem = activePlan.items.find((i) => !i.completed) ?? activePlan.items[0];
  const favGames = favoriteIds.map((id) => getCatalogGame(id)).filter((g): g is NonNullable<typeof g> => Boolean(g));

  const launchNext = () => {
    if (nextItem?.gameConfig) {
      launchGame({
        config: nextItem.gameConfig,
        planItemId: nextItem.id,
        returnTo: 'therapist',
        adventureQueue: activePlan.items.filter((i) => i.type === 'game' && i.gameConfig),
        adventureIndex: 0,
      });
    } else {
      goView('planner');
    }
  };

  return (
    <div className="space-y-8 animate-pop-in">
      {/* Hero Workspace Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-forest-700 via-forest-700 to-forest-800 text-cream-50 p-6 sm:p-8 shadow-card relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-mint-300/15 pointer-events-none" />
        <div className="flex items-center justify-between gap-6 flex-wrap relative z-10">
          <div className="max-w-xl space-y-3">
            <span className="badge bg-mint-300/20 text-mint-200 border border-mint-300/30">
              Every goal is a new adventure
            </span>
            <h1 className="font-display font-black text-3xl sm:text-4xl leading-tight text-white">
              Welcome to Therapist Studio
            </h1>
            <p className="text-cream-200 text-sm sm:text-base leading-relaxed">
              Plan personalized sessions for <b className="text-honey-300">{activePatient.firstName} {activePatient.lastInitial}.</b>, configure playable games, print worksheets, and draft notes from real recorded trials.
            </p>
            <div className="flex gap-2.5 flex-wrap pt-1">
              <button onClick={() => goView('copilot')} className="btn-honey">
                <Sparkles className="w-4 h-4" /> Open AI Copilot
              </button>
              <button onClick={() => setMode('child')} className="btn-mint">
                <Compass className="w-4 h-4" /> Enter Child Mode
              </button>
              <button onClick={launchNext} className="btn bg-white/10 text-white hover:bg-white/20 border border-white/20">
                <Play className="w-4 h-4" /> Start Next Activity
              </button>
            </div>
          </div>
          <div className="hidden md:flex flex-col items-center">
            <OllieOtter size={136} mood="waving" />
            <span className="text-[11px] font-bold text-mint-200 mt-1">Ollie · River Guide</span>
          </div>
        </div>
      </section>

      {/* Quick KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Active Plan', value: `${activePlan.items.length} steps`, sub: `${activePlan.durationMinutes} min · ${activePlan.theme}`, icon: CalendarCheck, tone: 'bg-mint-100 text-forest-800', target: 'planner' as StudioView },
          { label: 'Games Ready', value: '15 playable', sub: '5 flagships + adventure map', icon: Gamepad2, tone: 'bg-honey-100 text-forest-800', target: 'games' as StudioView },
          { label: 'Recorded Trials', value: `${totalTrials}`, sub: `${avgIndep}% independent`, icon: LineChart, tone: 'bg-sky-100 text-forest-800', target: 'progress' as StudioView },
          { label: 'Templates Saved', value: `${templates.length}`, sub: 'Reusable plans', icon: BookmarkCheck, tone: 'bg-coral-100 text-forest-800', target: 'planner' as StudioView },
        ].map(({ label, value, sub, icon: Icon, tone, target }) => (
          <button
            key={label}
            onClick={() => goView(target)}
            className="card p-4 text-left hover:border-mint-300 hover:shadow-card transition group"
          >
            <div className={`w-9 h-9 rounded-xl ${tone} grid place-items-center mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-forest-400">{label}</div>
            <div className="font-display font-black text-2xl text-forest-800 mt-0.5 tabular-nums">{value}</div>
            <div className="text-xs text-forest-500 mt-0.5">{sub}</div>
          </button>
        ))}
      </section>

      {/* Active Plan + Fictional Learners */}
      <section className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="label !mb-0.5">Active Session Plan</div>
              <h2 className="font-display font-extrabold text-xl text-forest-800">{activePlan.title}</h2>
            </div>
            <button onClick={() => goView('planner')} className="btn-secondary text-xs">
              Edit Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {activePlan.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-cream-50 border border-cream-200 hover:border-mint-300 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-8 h-8 rounded-xl grid place-items-center text-xs font-bold shrink-0 ${item.completed ? 'bg-mint-300 text-forest-900' : 'bg-white border border-cream-300 text-forest-600'}`}>
                    {item.completed ? <CheckCircle2 className="w-4 h-4" /> : item.type === 'game' ? '🎮' : item.type === 'worksheet' ? '📄' : '🤸'}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-forest-800 truncate">{item.title}</div>
                    <div className="text-xs text-forest-500 flex items-center gap-2">
                      <span>{item.discipline}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {item.minutes} min</span>
                      <span>·</span>
                      <span className="truncate">{item.goalLabel}</span>
                    </div>
                  </div>
                </div>
                {item.gameConfig && (
                  <button
                    onClick={() => launchGame({ config: item.gameConfig!, planItemId: item.id, returnTo: 'therapist' })}
                    className="btn-mint !py-1.5 !px-3 text-xs shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" /> Launch
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Fictional Caseload Switcher */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="label !mb-0.5">Fictional Learners</div>
              <h2 className="font-display font-extrabold text-lg text-forest-800">Demo Caseload</h2>
            </div>
            <button onClick={() => goView('progress')} className="text-xs font-bold text-forest-600 hover:underline">Manage</button>
          </div>
          <div className="space-y-2.5">
            {patients.map((p) => {
              const selected = p.id === activePatient.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePatientId(p.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border-2 transition ${
                    selected ? 'border-forest-700 bg-mint-50' : 'border-cream-200 bg-white hover:border-mint-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-extrabold text-forest-800 text-sm">
                      {p.firstName} {p.lastInitial}. <span className="font-semibold text-forest-400">· {p.ageYears}y</span>
                    </span>
                    <div className="flex gap-1">
                      {p.disciplines.map((d) => (
                        <span key={d} className="badge bg-cream-200 text-forest-700 text-[10px]">{d}</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-forest-500 mt-1 line-clamp-1">{p.supportNote}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Favorites, Templates & Recent Sessions */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="card p-5 space-y-3">
          <div className="flex items-center gap-2 font-display font-extrabold text-forest-800">
            <Heart className="w-4 h-4 text-coral-500" /> Favorite Games
          </div>
          <div className="space-y-2">
            {favGames.slice(0, 4).map((g) => (
              <button
                key={g.id}
                onClick={() => launchGame({ config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme }), returnTo: 'therapist' })}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-cream-50 hover:bg-mint-100 transition text-left"
              >
                <span className="text-sm font-bold text-forest-800">{g.title}</span>
                <Play className="w-3.5 h-3.5 text-forest-600" />
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center gap-2 font-display font-extrabold text-forest-800">
            <BookmarkCheck className="w-4 h-4 text-forest-600" /> Reusable Templates
          </div>
          <div className="space-y-2">
            {templates.slice(0, 3).map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => { loadTemplate(tpl); goView('planner'); }}
                className="w-full text-left p-2.5 rounded-xl bg-cream-50 hover:bg-honey-100 transition"
              >
                <div className="text-sm font-bold text-forest-800">{tpl.name}</div>
                <div className="text-[11px] text-forest-500">{tpl.discipline} · {tpl.durationMinutes} min</div>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-extrabold text-forest-800">
              <LineChart className="w-4 h-4 text-mint-600" /> Recent Activity
            </div>
            <button onClick={() => goView('printables')} className="text-xs font-bold text-forest-500 hover:text-forest-800 inline-flex items-center gap-1">
              <Printer className="w-3 h-3" /> Printables
            </button>
          </div>
          <div className="space-y-2">
            {recentForPatient.length === 0 ? (
              <p className="text-xs text-forest-400">Play a game or log a session to see recorded trials here.</p>
            ) : (
              recentForPatient.map((r) => (
                <div key={r.id} className="p-2.5 rounded-xl bg-cream-50 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-forest-800">{r.activityTitle}</div>
                    <div className="text-forest-500">{new Date(r.dateIso).toLocaleDateString()} · {r.assistanceLevel}</div>
                  </div>
                  <span className="badge bg-mint-200 text-forest-900 tabular-nums">
                    {r.independentCorrect}/{r.trials}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
