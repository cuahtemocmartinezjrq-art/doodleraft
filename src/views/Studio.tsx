/* Section 1: Therapist Studio
 * Storybook watercolor hero ("Hi, I'm Ollie!"), 2x2 illustrated Explore activities grid,
 * and connected Active Session Plan + Demo Caseload. */

import {
  Sparkles, Play, ChevronRight, Clock, CheckCircle2, ArrowRight,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { getCatalogGame } from '@/lib/gameCatalog';
import { createDefaultGameConfig } from '@/lib/goalToPlay';

export type StudioView = 'studio' | 'copilot' | 'games' | 'printables' | 'planner' | 'progress';

interface Props {
  goView: (v: StudioView) => void;
}

const base = import.meta.env.BASE_URL;

const EXPLORE_CARDS = [
  {
    gameId: 'little-river-market',
    title: 'River Market',
    subtitle: 'Money skills',
    img: `${base}art/river-market.jpg`,
    footerBg: 'bg-mint-50',
  },
  {
    gameId: 'morning-routine',
    title: 'Morning Routine',
    subtitle: 'Sequencing',
    img: `${base}art/morning-routine.jpg`,
    footerBg: 'bg-cream-100',
  },
  {
    gameId: 'river-rescue',
    title: 'River Rescue',
    subtitle: 'Visual search',
    img: `${base}art/river-rescue.jpg`,
    footerBg: 'bg-mint-50',
  },
  {
    gameId: 'rainbow-cove',
    title: 'Art Studio',
    subtitle: 'Fine motor skills',
    img: `${base}art/art-studio.jpg`,
    footerBg: 'bg-cream-100',
  },
];

export default function Studio({ goView }: Props) {
  const {
    patients, activePatient, setActivePatientId, activePlan,
    recordedSessions, launchGame,
  } = useStudio();

  const quickPlay = (gameId: string) => {
    const g = getCatalogGame(gameId);
    if (!g) return;
    launchGame({
      config: createDefaultGameConfig(g, { theme: activePatient.preferredTheme }),
      returnTo: 'therapist',
    });
  };

  return (
    <div className="space-y-7 animate-pop-in">
      {/* Storybook Watercolor Hero Banner */}
      <section className="relative rounded-[1.75rem] overflow-hidden shadow-float border-2 border-white min-h-[220px] sm:min-h-[280px] flex items-center">
        <img
          src={`${base}art/hero-ollie.jpg`}
          alt="Ollie the Otter waving on a wooden river raft"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-800/95 via-forest-800/75 to-transparent sm:w-3/5" />

        <div className="relative z-10 p-6 sm:p-10 max-w-sm space-y-2.5 text-white">
          <h1 className="font-display font-black text-3xl sm:text-5xl leading-[1.05] drop-shadow-sm">
            Hi, I’m<br />Ollie!
          </h1>
          <p className="text-cream-100 text-sm sm:text-base font-semibold leading-snug">
            Ready to plan<br />a session?
          </p>
          <div className="pt-1">
            <button onClick={() => goView('copilot')} className="btn-honey rounded-full px-5 py-2.5 text-sm shadow-float">
              Plan with AI <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Explore activities (2x2 Storybook Illustrated Grid) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-black text-xl sm:text-2xl text-forest-800">
            Explore activities
          </h2>
          <button
            onClick={() => goView('games')}
            className="text-sm font-bold text-forest-700 hover:text-forest-900 inline-flex items-center gap-0.5"
          >
            View all <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {EXPLORE_CARDS.map((card) => (
            <button
              key={card.gameId}
              onClick={() => quickPlay(card.gameId)}
              className="group rounded-3xl overflow-hidden bg-white border border-cream-300/90 shadow-card hover:-translate-y-1 hover:shadow-float transition-all text-left flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-mint-50">
                <img
                  src={card.img}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className={`px-3.5 py-3 flex items-center justify-between gap-2 ${card.footerBg}`}>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm sm:text-base text-forest-800 leading-tight">
                    {card.title}
                  </div>
                  <div className="text-xs font-medium text-forest-500 mt-0.5">
                    {card.subtitle}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-forest-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Connected Active Session Plan + Fictional Caseload */}
      <section className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="label !mb-0.5">Active Session · {activePatient.firstName} {activePatient.lastInitial}.</div>
              <h3 className="font-display font-extrabold text-lg text-forest-800">{activePlan.title}</h3>
            </div>
            <button onClick={() => goView('planner')} className="btn-secondary !py-1.5 text-xs">
              Edit Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {activePlan.items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-cream-50 border border-cream-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-8 h-8 rounded-xl grid place-items-center text-sm shrink-0 ${item.completed ? 'bg-mint-300 text-forest-900' : 'bg-white border border-cream-300'}`}>
                    {item.completed ? <CheckCircle2 className="w-4 h-4" /> : item.type === 'game' ? '🎮' : item.type === 'worksheet' ? '📄' : '🤸'}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-forest-800 truncate">{item.title}</div>
                    <div className="text-xs text-forest-500 flex items-center gap-1.5">
                      <span>{item.discipline}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {item.minutes} min</span>
                    </div>
                  </div>
                </div>
                {item.gameConfig && (
                  <button
                    onClick={() => launchGame({ config: item.gameConfig!, planItemId: item.id, returnTo: 'therapist' })}
                    className="btn-mint !py-1.5 !px-3 text-xs shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" /> Play
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <div className="label !mb-0.5">Fictional Learners</div>
              <h3 className="font-display font-extrabold text-lg text-forest-800">Demo Caseload</h3>
            </div>
            <span className="badge bg-mint-100 text-forest-800">{recordedSessions.length} logs</span>
          </div>
          <div className="space-y-2">
            {patients.map((p) => {
              const selected = p.id === activePatient.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePatientId(p.id)}
                  className={`w-full text-left p-3 rounded-2xl border-2 transition ${
                    selected ? 'border-forest-700 bg-mint-50' : 'border-cream-200 bg-white hover:border-mint-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-extrabold text-sm text-forest-800">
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
    </div>
  );
}
