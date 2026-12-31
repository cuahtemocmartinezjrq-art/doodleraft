import { useState } from 'react';
import {
  LayoutGrid, BookOpen, Gamepad2, BarChart3,
  Play, Settings as SettingsIcon, X, Sparkles, CalendarCheck, Users,
} from 'lucide-react';
import { SettingsProvider, useSettings, DIFFICULTY_TUNING, type Language, type Difficulty } from '@/lib/settings';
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

const PRIMARY_NAV: { id: StudioView; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'studio', label: 'Studio', icon: LayoutGrid },
  { id: 'printables', label: 'Library', icon: BookOpen },
  { id: 'games', label: 'Play', icon: Gamepad2 },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

function Shell() {
  const { settings, setLanguage, setDifficulty, setA11y, t } = useSettings();
  const { mode, setMode, launchingGame, activePatient } = useStudio();
  const [view, setView] = useState<StudioView>('studio');
  const [showSettings, setShowSettings] = useState(false);

  if (launchingGame) return <GameHost />;
  if (mode === 'child') return <ChildMode />;

  const activeBottom = (id: StudioView) =>
    view === id || ((view === 'copilot' || view === 'planner') && id === 'studio');

  return (
    <div
      className={`min-h-screen flex bg-ivory ${
        settings.a11y.highContrast ? 'contrast-more' : ''
      } ${settings.a11y.reduceMotion ? 'reduce-motion' : ''} ${
        settings.a11y.lowStimulation ? 'low-stim' : ''
      }`}
    >
      {/* Elegant Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-cream-300 bg-white/85 backdrop-blur sticky top-0 h-screen p-5 justify-between">
        <div className="space-y-6">
          <button onClick={() => setView('studio')} className="flex items-center gap-2.5">
            <BrandMark size={38} />
            <div className="text-left leading-tight">
              <div className="font-display font-bold text-xl text-forest-700">DoodleRaft</div>
              <div className="text-[11px] font-bold text-forest-500">Therapist Studio</div>
            </div>
          </button>

          <nav className="space-y-1.5" aria-label="Primary navigation">
            {PRIMARY_NAV.map(({ id, label, icon: Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition ${
                    active
                      ? 'bg-sage text-forest-700 shadow-soft'
                      : 'text-forest-600 hover:bg-cream-200/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-cream-200 space-y-1.5">
              <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-forest-400">
                Session Tools
              </div>
              <button
                onClick={() => setView('copilot')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                  view === 'copilot' ? 'bg-sage text-forest-700' : 'text-forest-600 hover:bg-cream-200/60'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Session Planner</span>
              </button>
              <button
                onClick={() => setView('planner')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                  view === 'planner' ? 'bg-sage text-forest-700' : 'text-forest-600 hover:bg-cream-200/60'
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Edit Timeline</span>
              </button>
              <button
                onClick={() => setView('social')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                  view === 'social' ? 'bg-sage text-forest-700' : 'text-forest-600 hover:bg-cream-200/60'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Social & Groups</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-sage/70 p-3.5 text-xs">
            <div className="font-bold text-forest-700">Active Demo Learner</div>
            <div className="text-forest-600 font-semibold mt-0.5">
              {activePatient.firstName} {activePatient.lastInitial}. · {activePatient.ageYears}y
            </div>
          </div>
          <button
            onClick={() => setMode('child')}
            className="btn-honey w-full py-3 text-sm"
          >
            <Play className="w-3.5 h-3.5 fill-forest-800" /> Child Mode
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="btn-secondary w-full py-2 text-xs"
          >
            <SettingsIcon className="w-3.5 h-3.5" /> Accessibility & Settings
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Clean Mobile/Tablet Top Bar matching Reference */}
        <header className="lg:hidden sticky top-0 z-30 bg-ivory/95 backdrop-blur border-b border-cream-300/70">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <button onClick={() => setView('studio')} className="flex items-center gap-2 shrink-0">
              <BrandMark size={34} />
              <div className="h-5 w-px bg-cream-300" />
              <span className="font-display font-bold text-lg text-forest-700">DoodleRaft</span>
            </button>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setMode('child')}
                className="btn-honey !py-1.5 !px-3.5 text-xs"
              >
                <Play className="w-3 h-3 fill-forest-800" /> Child Mode
              </button>
              <button
                onClick={() => setShowSettings(true)}
                aria-label={t('settings.title')}
                className="w-9 h-9 rounded-full grid place-items-center text-forest-700 hover:bg-cream-200 transition"
              >
                <SettingsIcon className="w-5 h-5" />
              </button>
            </div>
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
        </main>
      </div>

      {/* Exact 4-tab Mobile Bottom Navigation matching Reference Images */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-cream-300 px-3 py-1.5 grid grid-cols-4 gap-1"
      >
        {PRIMARY_NAV.map(({ id, label, icon: Icon }) => {
          const active = activeBottom(id);
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition ${
                active ? 'bg-sage text-forest-700' : 'text-forest-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-bold">{label}</span>
            </button>
          );
        })}
      </nav>

      {showSettings && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-forest-900/40 backdrop-blur-sm" onClick={() => setShowSettings(false)}>
          <div className="card w-full max-w-md p-6 shadow-float space-y-4 max-h-[88vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-forest-700">{t('settings.title')}</h2>
              <button onClick={() => setShowSettings(false)} className="text-forest-500 hover:text-forest-700 p-1" aria-label="Close settings">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="set-lang">{t('settings.language')}</label>
                <select id="set-lang" className="input !py-2 text-xs" value={settings.language} onChange={(e) => setLanguage(e.target.value as Language)}>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="set-diff">{t('settings.difficulty')}</label>
                <select id="set-diff" className="input !py-2 text-xs" value={settings.difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
                  {(Object.keys(DIFFICULTY_TUNING) as Difficulty[]).map((d) => (
                    <option key={d} value={d}>{DIFFICULTY_TUNING[d].label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <span className="label">{t('settings.a11y')}</span>
              {([
                ['lowStimulation', 'settings.lowStimulation'],
                ['reduceMotion', 'settings.reduceMotion'],
                ['soundEnabled', 'settings.soundEnabled'],
                ['largerText', 'settings.largerText'],
                ['highContrast', 'settings.highContrast'],
                ['touchTargets', 'settings.touchTargets'],
                ['untimedMode', 'settings.untimedMode'],
                ['simplifiedInstructions', 'settings.simplifiedInstructions'],
                ['ageNeutralTheme', 'settings.ageNeutralTheme'],
              ] as const).map(([key, labelKey]) => (
                <label key={key} className="flex items-center justify-between rounded-2xl bg-cream-50 border border-cream-200 px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-bold text-forest-700">{t(labelKey)}</span>
                  <input type="checkbox" checked={settings.a11y[key]} onChange={(e) => setA11y({ [key]: e.target.checked })} className="w-4 h-4 accent-forest-700" />
                </label>
              ))}
            </div>
            <p className="text-[11px] text-forest-400">
              Fictional demo data only. No real patient information should be entered or transmitted.
            </p>
          </div>
        </div>
      )}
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
