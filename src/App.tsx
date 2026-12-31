import { useState } from 'react';
import {
  LayoutGrid, BookOpen, Gamepad2, BarChart3,
  Play, Settings as SettingsIcon, Sparkles, Compass,
} from 'lucide-react';
import { SettingsProvider, useSettings } from '@/lib/settings';
import { StudioProvider, useStudio } from '@/lib/store';
import { BrandMark } from '@/components/Mascots';
import GameHost from '@/components/GameHost';
import ChildMode from '@/components/ChildMode';
import Studio, { type StudioView } from '@/views/Studio';
import Copilot from '@/views/Copilot';
import GameLibrary from '@/views/GameLibrary';
import Printables from '@/views/Printables';
import Planner from '@/views/Planner';
import Progress from '@/views/Progress';
import SocialGroups from '@/views/SocialGroups';
import SettingsView from '@/views/SettingsView';
import Landing from '@/views/Landing';
import { createDefaultGameConfig } from '@/lib/goalToPlay';
import { GAME_CATALOG } from '@/lib/gameCatalog';

const PRIMARY_NAV: { id: StudioView; label: string; shortLabel: string; icon: typeof LayoutGrid }[] = [
  { id: 'studio', label: 'Today', shortLabel: 'Today', icon: LayoutGrid },
  { id: 'copilot', label: 'Session Builder', shortLabel: 'Builder', icon: Sparkles },
  { id: 'printables', label: 'Activity Library', shortLabel: 'Library', icon: BookOpen },
  { id: 'games', label: 'Games', shortLabel: 'Games', icon: Gamepad2 },
  { id: 'progress', label: 'Progress', shortLabel: 'Progress', icon: BarChart3 },
];

function Shell() {
  const { settings } = useSettings();
  const { mode, setMode, launchingGame, launchGame, activePatient, activePlan } = useStudio();
  const [view, setView] = useState<StudioView>('studio');
  const [showLanding, setShowLanding] = useState(false);

  const rootClass = [
    'min-h-screen',
    settings.a11y.reduceMotion ? 'reduce-motion' : '',
    settings.a11y.lowStimulation ? 'low-stim' : '',
    settings.a11y.highContrast ? 'high-contrast' : '',
    settings.a11y.ageNeutralTheme ? 'older-child' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (launchingGame) {
    return (
      <div className={rootClass}>
        <GameHost />
      </div>
    );
  }

  if (showLanding) {
    return (
      <div className={rootClass}>
        <Landing
          onEnterStudio={() => {
            setShowLanding(false);
            setView('studio');
          }}
          onStartDemo={() => {
            setShowLanding(false);
            const firstGame = activePlan.items.find((i) => i.gameConfig)?.gameConfig
              ?? createDefaultGameConfig(GAME_CATALOG[0], { theme: activePatient.preferredTheme });
            launchGame({ config: firstGame, returnTo: 'therapist' });
          }}
        />
      </div>
    );
  }

  if (mode === 'child') {
    return (
      <div className={rootClass}>
        <ChildMode />
      </div>
    );
  }

  const base = import.meta.env.BASE_URL;

  return (
    <div className={`${rootClass} flex bg-ivory text-forest-800 relative`}>
      {/* Shared Illustrated Storybook World Backdrop (soft atmospheric wash) */}
      {!settings.a11y.ageNeutralTheme && !settings.a11y.lowStimulation && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          <img
            src={`${base}art/child-river-map.jpg`}
            alt=""
            className="w-full h-full object-cover opacity-[0.11]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ivory/85 via-ivory/75 to-ivory/90" />
        </div>
      )}

      {/* Desktop Compact Left Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 border-r border-cream-300/90 bg-ivory/90 backdrop-blur-md px-4 py-5 justify-between sticky top-0 h-screen z-20">
        <div className="space-y-5">
          <button
            onClick={() => setShowLanding(true)}
            className="flex items-center gap-2.5 px-2 w-full text-left rounded-xl min-h-[44px] hover:bg-cream-100 transition"
            title="View public overview"
          >
            <BrandMark />
            <span className="font-display font-bold text-xl text-forest-800">DoodleRaft</span>
          </button>

          <nav className="space-y-1" aria-label="Primary workspace navigation">
            {PRIMARY_NAV.map(({ id, label, icon: Icon }) => {
              const active = view === id || (id === 'copilot' && view === 'planner');
              return (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-2xl text-sm font-bold transition ${
                    active
                      ? 'bg-sage text-forest-800 shadow-soft'
                      : 'text-forest-700 hover:bg-cream-200/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}

            <button
              onClick={() => setView('settings')}
              aria-current={view === 'settings' ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-2xl text-sm font-bold transition ${
                view === 'settings'
                  ? 'bg-sage text-forest-800 shadow-soft'
                  : 'text-forest-700 hover:bg-cream-200/60'
              }`}
            >
              <SettingsIcon className="w-4 h-4 shrink-0" />
              <span>Settings</span>
            </button>

            <div className="pt-2 mt-2 border-t border-cream-200">
              <button
                onClick={() => setShowLanding(true)}
                className="w-full flex items-center gap-3 px-3.5 py-2 min-h-[44px] rounded-2xl text-xs font-bold text-forest-600 hover:bg-cream-200/60 transition"
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>Public Overview &amp; Demo</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-2xl bg-sage/75 p-3 text-xs">
            <div className="font-extrabold text-forest-800">Fictional Demo Learner</div>
            <div className="text-forest-700 font-semibold mt-0.5">
              {activePatient.firstName} {activePatient.lastInitial}. · {activePatient.ageYears}y
            </div>
          </div>
          <button
            onClick={() => setMode('child')}
            className="btn-honey w-full py-3 min-h-[44px] text-sm"
          >
            <Play className="w-3.5 h-3.5 fill-forest-800" /> Adventure Mode
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-6 relative z-10">
        <header className="lg:hidden sticky top-0 z-30 bg-ivory/95 backdrop-blur border-b border-cream-300/80 px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          <button
            onClick={() => setShowLanding(true)}
            className="flex items-center gap-2 min-h-[44px] px-1"
            aria-label="DoodleRaft public overview"
          >
            <BrandMark />
            <span className="font-display font-bold text-lg text-forest-800">DoodleRaft</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setMode('child')}
              className="btn-honey !py-2 !px-3.5 min-h-[44px] text-xs"
            >
              <Play className="w-3.5 h-3.5 fill-forest-800" /> Adventure
            </button>
            <button
              onClick={() => setView('settings')}
              aria-label="Settings and accessibility"
              aria-current={view === 'settings' ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] grid place-items-center rounded-full border transition ${
                view === 'settings' ? 'bg-sage border-forest-600 text-forest-800' : 'bg-white border-cream-300 text-forest-700'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className={`flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-7 ${settings.a11y.largerText ? 'text-lg' : ''}`}>
          {view === 'studio' && <Studio goView={setView} />}
          {view === 'copilot' && <Copilot goView={setView} />}
          {view === 'games' && <GameLibrary />}
          {view === 'printables' && <Printables />}
          {view === 'planner' && <Planner goView={setView} />}
          {view === 'progress' && <Progress />}
          {view === 'social' && <SocialGroups />}
          {view === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Accessible Mobile Bottom Navigation with Safe-Area Spacing */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-cream-300 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 shadow-float"
      >
        {PRIMARY_NAV.map(({ id, shortLabel, icon: Icon }) => {
          const active = view === id || (id === 'copilot' && view === 'planner');
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 min-h-[48px] rounded-2xl text-[11px] font-extrabold transition ${
                active
                  ? 'bg-sage text-forest-800'
                  : 'text-forest-700 hover:bg-cream-100'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <StudioProvider>
        <Shell />
      </StudioProvider>
    </SettingsProvider>
  );
}
