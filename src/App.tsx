import { useState } from 'react';
import {
  LayoutDashboard, Sparkles, Gamepad2, Printer, CalendarCheck, LineChart,
  Compass, Settings as SettingsIcon, X,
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

const NAV: { id: StudioView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'studio', label: 'Studio', icon: LayoutDashboard },
  { id: 'copilot', label: 'AI Copilot', icon: Sparkles },
  { id: 'games', label: 'Play & Learn', icon: Gamepad2 },
  { id: 'printables', label: 'Worksheets', icon: Printer },
  { id: 'planner', label: 'Planner', icon: CalendarCheck },
  { id: 'progress', label: 'Progress', icon: LineChart },
];

function Shell() {
  const { settings, setLanguage, setDifficulty, setA11y, t } = useSettings();
  const { mode, setMode, launchingGame } = useStudio();
  const [view, setView] = useState<StudioView>('studio');
  const [showSettings, setShowSettings] = useState(false);

  // Full-screen adaptive game host overlays both modes seamlessly
  if (launchingGame) {
    return <GameHost />;
  }

  // Dedicated playful Child Mode environment
  if (mode === 'child') {
    return <ChildMode />;
  }

  return (
    <div className={`min-h-screen flex flex-col bg-cream-100 ${settings.a11y.highContrast ? 'contrast-more' : ''} ${settings.a11y.reduceMotion ? 'reduce-motion' : ''}`}>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-cream-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 lg:py-0 lg:h-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <button onClick={() => setView('studio')} className="flex items-center gap-2.5 shrink-0">
              <BrandMark size={36} />
              <div className="text-left leading-none">
                <div className="font-display font-black text-lg text-forest-800">DoodleRaft</div>
                <div className="text-[10px] font-semibold text-forest-400">Therapist Studio</div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                onClick={() => setMode('child')}
                className="btn-honey !py-1.5 !px-3 text-xs rounded-xl"
                title="Switch to playful Child Mode"
              >
                <Compass className="w-3.5 h-3.5" /> Child Mode
              </button>
              <button
                onClick={() => setShowSettings(true)}
                aria-label={t('settings.title')}
                className="w-9 h-9 rounded-xl grid place-items-center text-forest-600 hover:bg-cream-200 transition"
              >
                <SettingsIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-cream-100 rounded-2xl p-1 border border-cream-200 overflow-x-auto no-scrollbar">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setView(id)}
                title={label}
                aria-label={label}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  view === id
                    ? 'bg-forest-700 text-cream-50 shadow-soft'
                    : 'text-forest-600 hover:bg-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setMode('child')}
              className="btn-honey !py-1.5 !px-3 text-xs rounded-xl"
              title="Switch to playful Child Mode"
            >
              <Compass className="w-3.5 h-3.5" /> Child Mode
            </button>
            <button
              onClick={() => setShowSettings(true)}
              aria-label={t('settings.title')}
              className="w-9 h-9 rounded-xl grid place-items-center text-forest-600 hover:bg-cream-200 transition"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 ${settings.a11y.largerText ? 'text-lg' : ''}`}>
        {view === 'studio' && <Studio goView={setView} />}
        {view === 'copilot' && <Copilot goView={setView} />}
        {view === 'games' && <GameLibrary />}
        {view === 'printables' && <Printables goView={setView} />}
        {view === 'planner' && <Planner goView={setView} />}
        {view === 'progress' && <Progress />}
      </main>

      <footer className="border-t border-cream-300 py-5 px-4 text-center text-[11px] text-forest-400">
        DoodleRaft · Every goal is a new adventure · Fictional demo data only — not a medical record, not HIPAA compliant.
      </footer>

      {showSettings && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-forest-900/40 backdrop-blur-sm" onClick={() => setShowSettings(false)}>
          <div className="card w-full max-w-md p-6 shadow-float space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-lg text-forest-800">{t('settings.title')}</h2>
              <button onClick={() => setShowSettings(false)} className="text-forest-400 hover:text-forest-700" aria-label="Close settings">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="label" htmlFor="set-lang">{t('settings.language')}</label>
              <select id="set-lang" className="input" value={settings.language} onChange={(e) => setLanguage(e.target.value as Language)}>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </div>
            <div>
              <span className="label">{t('settings.difficulty')}</span>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(DIFFICULTY_TUNING) as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`chip justify-center ${settings.difficulty === d ? 'chip-active' : ''}`}
                  >
                    {DIFFICULTY_TUNING[d].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <span className="label">{t('settings.a11y')}</span>
              {([
                ['reduceMotion', 'settings.reduceMotion'],
                ['largerText', 'settings.largerText'],
                ['highContrast', 'settings.highContrast'],
                ['touchTargets', 'settings.touchTargets'],
              ] as const).map(([key, labelKey]) => (
                <label key={key} className="flex items-center justify-between rounded-xl bg-cream-50 border border-cream-200 px-4 py-2.5 cursor-pointer">
                  <span className="text-sm font-semibold text-forest-700">{t(labelKey)}</span>
                  <input type="checkbox" checked={settings.a11y[key]} onChange={(e) => setA11y({ [key]: e.target.checked })} className="w-4 h-4 accent-forest-700" />
                </label>
              ))}
            </div>
            <p className="text-[11px] text-forest-400">
              Fictional demo data only. No real PHI should be entered or transmitted to external AI providers until appropriate privacy safeguards are established.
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
