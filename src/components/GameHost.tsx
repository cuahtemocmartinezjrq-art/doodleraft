/* Shared Therapeutic GameHost Wrapper
 * Wraps every DoodleRaft game with:
 *   - Adaptive live therapist panel (difficulty, choices, clutter, target size, hints, sound, motion, language)
 *   - Automatic trial-level logging directly into the shared Studio store
 *   - Encouraging mascot celebration & Adventure Path "Next Stop" handoff
 *   - Zero ads, zero punishment, instant pause/restart/exit controls */

import { useState } from 'react';
import {
  X, SlidersHorizontal, Volume2, VolumeX, RotateCcw, Pause, Play, ArrowRight, Award,
} from 'lucide-react';
import { getCatalogGame } from '@/lib/gameCatalog';
import { useStudio } from '@/lib/store';
import type { AdventureGameConfig, DifficultyLevel } from '@/lib/goalToPlay';
import type { TrialOutcome } from '@/components/games/types';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import DressUpGame from '@/components/games/DressUpGame';
import MarketGame from '@/components/games/MarketGame';
import RoutineGame from '@/components/games/RoutineGame';
import RainbowCoveGame from '@/components/games/RainbowCoveGame';
import RiverRescueGame from '@/components/games/RiverRescueGame';
import { KitchenGame, LaundryGame } from '@/components/games/KitchenLaundryGames';
import { RaftRouteGame, DoodleRaftBuilderGame, TrailBuilderGame } from '@/components/games/BuilderRouteGames';
import { SafetyTownGame, TreasureSortGame } from '@/components/games/SafetyTreasureGames';
import {
  MemoryLagoonGame,
  SocialScenarioGame,
  SpeechSafariGame,
} from '@/components/games/UniversalEngineGames';

export default function GameHost() {
  const { launchingGame, closeGame, launchGame, logTrialSession, activePatient } = useStudio();
  const [config, setConfig] = useState<AdventureGameConfig | null>(launchingGame?.config ?? null);
  const [showAdapt, setShowAdapt] = useState(false);
  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [summary, setSummary] = useState<string | null>(null);
  const [stats, setStats] = useState({
    trials: 0,
    independent: 0,
    prompted: 0,
    incorrect: 0,
    retried: 0,
    skipped: 0,
    responseTotalMs: 0,
    responseCount: 0,
    cues: [] as string[],
  });

  if (!launchingGame || !config) return null;

  const entry = getCatalogGame(config.gameId);
  const es = config.language === 'es';

  const recordTrial = (outcome: TrialOutcome, responseMs?: number, cue?: string) => {
    setStats((prev) => ({
      trials: prev.trials + 1,
      independent: prev.independent + (outcome === 'independent' ? 1 : 0),
      prompted: prev.prompted + (outcome === 'prompted' ? 1 : 0),
      incorrect: prev.incorrect + (outcome === 'incorrect' ? 1 : 0),
      retried: prev.retried + (outcome === 'retried' ? 1 : 0),
      skipped: prev.skipped + (outcome === 'skipped' ? 1 : 0),
      responseTotalMs: prev.responseTotalMs + (responseMs ?? 0),
      responseCount: prev.responseCount + (responseMs ? 1 : 0),
      cues: cue && !prev.cues.includes(cue) ? [...prev.cues, cue] : prev.cues,
    }));
  };

  const commitSession = (completed: boolean, note?: string, extraSkipped = 0) => {
    const totalSkipped = stats.skipped + extraSkipped;
    const totalTrials = stats.trials + extraSkipped;
    if (totalTrials === 0 && !completed) return;
    logTrialSession({
      discipline: entry?.disciplines[0] ?? 'OT',
      activityTitle: entry?.title ?? config.title,
      gameId: config.gameId,
      goalLabel: config.goalLabel,
      trials: totalTrials,
      independentCorrect: stats.independent,
      prompted: stats.prompted,
      incorrect: stats.incorrect,
      retried: stats.retried,
      skipped: totalSkipped,
      avgResponseMs: stats.responseCount ? Math.round(stats.responseTotalMs / stats.responseCount) : undefined,
      assistanceLevel: config.assistanceLevel ?? 'minimal',
      cuesUsed: stats.cues,
      taskCompleted: completed,
      observations: note ?? '',
      planItemId: launchingGame.planItemId,
    });
  };

  const handleComplete = (note?: string) => {
    commitSession(true, note);
    setSummary(note ?? (es ? '¡Aventura completada!' : 'Adventure complete!'));
  };

  const handleExit = () => {
    if (!summary && stats.trials > 0) commitSession(false, 'Exited mid-activity');
    closeGame();
  };

  const nextAdventureItem = launchingGame.adventureQueue && typeof launchingGame.adventureIndex === 'number'
    ? launchingGame.adventureQueue[launchingGame.adventureIndex + 1]
    : undefined;

  const gameProps = {
    config,
    variant: entry?.variant,
    onTrial: recordTrial,
    onComplete: handleComplete,
  };

  const renderEngine = () => {
    switch (config.gameId) {
      case 'dress-up': return <DressUpGame key={runKey} {...gameProps} />;
      case 'little-river-market': return <MarketGame key={runKey} {...gameProps} />;
      case 'morning-routine': return <RoutineGame key={runKey} {...gameProps} />;
      case 'kitchen': return <KitchenGame key={runKey} {...gameProps} />;
      case 'laundry': return <LaundryGame key={runKey} {...gameProps} />;
      case 'rainbow-cove': return <RainbowCoveGame key={runKey} {...gameProps} />;
      case 'river-rescue': return <RiverRescueGame key={runKey} {...gameProps} />;
      case 'treasure-sort': return <TreasureSortGame key={runKey} {...gameProps} />;
      case 'friendship-island': return <SocialScenarioGame key={runKey} {...gameProps} />;
      case 'trail-builder': return <TrailBuilderGame key={runKey} {...gameProps} />;
      case 'safety-town': return <SafetyTownGame key={runKey} {...gameProps} />;
      case 'speech-safari': return <SpeechSafariGame key={runKey} {...gameProps} />;
      case 'memory-lagoon': return <MemoryLagoonGame key={runKey} {...gameProps} />;
      case 'builder': return <DoodleRaftBuilderGame key={runKey} {...gameProps} />;
      case 'raft-route': return <RaftRouteGame key={runKey} {...gameProps} />;
      default: return <DressUpGame key={runKey} {...gameProps} />;
    }
  };

  const suggestAdjustment = () => {
    if (stats.trials < 3 || config.showHints) return null;
    const indRate = stats.independent / stats.trials;
    if (indRate >= 0.85 && config.difficulty !== 'challenge') {
      return { text: 'Strong unprompted accuracy — consider trying Challenge mode.', next: 'challenge' as DifficultyLevel };
    }
    if (indRate < 0.5 && config.difficulty !== 'easy') {
      return { text: 'Extra support may help — consider trying Easy mode.', next: 'easy' as DifficultyLevel };
    }
    return null;
  };
  const suggestion = suggestAdjustment();

  return (
    <div className={`min-h-screen bg-cream-100 flex flex-col ${config.reduceMotion ? 'reduce-motion' : ''}`}>
      {/* Clean child-friendly top bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-cream-300">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <button onClick={handleExit} className="btn-ghost text-sm !px-3">
            <X className="w-4 h-4" /> <span className="hidden sm:inline">{es ? 'Salir' : 'Exit'}</span>
          </button>
          <div className="text-center min-w-0">
            <div className="font-display font-extrabold text-forest-800 text-sm sm:text-base truncate">
              {es ? config.titleEs : config.title}
            </div>
            <div className="text-[11px] font-semibold text-forest-400">
              {activePatient.firstName} {activePatient.lastInitial}. · {stats.independent}/{stats.trials} {es ? 'indep.' : 'independent'}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setConfig((c) => c ? { ...c, soundEnabled: !c.soundEnabled } : c)}
              className="p-2 rounded-xl hover:bg-cream-200 text-forest-700"
              aria-label="Toggle sound"
            >
              {config.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button onClick={() => setPaused((p) => !p)} className="p-2 rounded-xl hover:bg-cream-200 text-forest-700" aria-label="Pause">
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                setRunKey((k) => k + 1);
                setSummary(null);
              }}
              className="p-2 min-h-[44px] min-w-[44px] grid place-items-center rounded-xl hover:bg-cream-200 text-forest-700"
              aria-label="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                commitSession(false, 'Skipped or declined by learner/therapist', 1);
                closeGame();
              }}
              className="btn-ghost !px-2.5 !py-1.5 min-h-[44px] text-xs"
            >
              {es ? 'Saltar' : 'Skip'}
            </button>
            <button
              onClick={() => setShowAdapt((v) => !v)}
              className={`btn !px-3 !py-1.5 min-h-[44px] text-xs ${showAdapt ? 'bg-forest-700 text-cream-50' : 'bg-mint-100 text-forest-800 hover:bg-mint-200'}`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{es ? 'Ajustar' : 'Adapt'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Therapist live adaptation drawer */}
      {showAdapt && (
        <div className="bg-white border-b border-cream-300 shadow-soft">
          <div className="max-w-5xl mx-auto px-4 py-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="label">Difficulty</label>
              <div className="flex gap-1">
                {(['easy', 'standard', 'challenge'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setConfig({ ...config, difficulty: d, choices: d === 'easy' ? 2 : d === 'challenge' ? 4 : 3 })}
                    className={`chip flex-1 justify-center capitalize ${config.difficulty === d ? 'chip-active' : ''}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Visual Clutter</label>
              <div className="flex gap-1">
                {(['low', 'medium', 'high'] as const).map((cl) => (
                  <button
                    key={cl}
                    onClick={() => setConfig({ ...config, visualClutter: cl })}
                    className={`chip flex-1 justify-center capitalize ${config.visualClutter === cl ? 'chip-active' : ''}`}
                  >
                    {cl}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Language & Supports</label>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setConfig({ ...config, language: config.language === 'en' ? 'es' : 'en' })}
                  className="chip"
                >
                  {config.language === 'en' ? 'EN → ES' : 'ES → EN'}
                </button>
                <button
                  onClick={() => setConfig({ ...config, showHints: !config.showHints })}
                  className={`chip ${config.showHints ? 'chip-active' : ''}`}
                >
                  Hints {config.showHints ? 'ON' : 'OFF'}
                </button>
                <button
                  onClick={() => setConfig({ ...config, targetSize: config.targetSize === 'large' ? 'standard' : 'large' })}
                  className={`chip ${config.targetSize === 'large' ? 'chip-active' : ''}`}
                >
                  Large
                </button>
              </div>
            </div>
            <div>
              <label className="label">Accessibility</label>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setConfig({ ...config, reduceMotion: !config.reduceMotion })}
                  className={`chip ${config.reduceMotion ? 'chip-active' : ''}`}
                >
                  Calm Motion
                </button>
                <button
                  onClick={() => setConfig({ ...config, showTimer: !config.showTimer })}
                  className={`chip ${config.showTimer ? 'chip-active' : ''}`}
                >
                  Timer {config.showTimer ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
            {suggestion && (
              <div className="sm:col-span-2 lg:col-span-4 rounded-xl bg-honey-100 px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-forest-800">{suggestion.text} (optional therapist-approved adjustment)</span>
                <button
                  onClick={() => setConfig({ ...config, difficulty: suggestion.next, choices: suggestion.next === 'easy' ? 2 : 4 })}
                  className="btn-primary !py-1 !px-3 text-xs"
                >
                  Apply
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main game stage */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {paused ? (
          <div className="card p-10 text-center max-w-md mx-auto space-y-4">
            <AnimatedCharacter id="ollie" size="xl" mood="calm" reduceMotion={config.reduceMotion} className="mx-auto" />
            <h2 className="font-display font-extrabold text-2xl text-forest-800">{es ? 'Pausa tranquila' : 'Taking a calm break'}</h2>
            <p className="text-sm text-forest-500">{es ? 'Respira hondo cuando estés listo.' : 'Take a slow breath whenever you are ready to continue.'}</p>
            <button onClick={() => setPaused(false)} className="btn-primary px-8">{es ? 'Continuar' : 'Resume Play'}</button>
          </div>
        ) : summary ? (
          <div className="card-play p-8 sm:p-10 text-center max-w-lg mx-auto space-y-5 animate-dr-pop">
            <AnimatedCharacter id="ollie" size="xl" mood="cheering" reduceMotion={config.reduceMotion} className="mx-auto" />
            <div>
              <span className="badge bg-honey-200 text-forest-900 mb-2"><Award className="w-3.5 h-3.5" /> {es ? '¡Logro registrado!' : 'Progress saved!'}</span>
              <h2 className="font-display font-black text-3xl text-forest-800">{es ? '¡Maravilloso!' : 'Way to go, explorer!'}</h2>
              <p className="text-sm text-forest-500 mt-1">{summary}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 bg-cream-100 rounded-2xl p-4">
              <div>
                <div className="font-display font-black text-2xl text-forest-800 tabular-nums">{stats.independent}</div>
                <div className="text-[11px] font-bold text-forest-500">{es ? 'Indep.' : 'Independent'}</div>
              </div>
              <div>
                <div className="font-display font-black text-2xl text-honey-600 tabular-nums">{stats.prompted}</div>
                <div className="text-[11px] font-bold text-forest-500">{es ? 'Con apoyo' : 'Prompted'}</div>
              </div>
              <div>
                <div className="font-display font-black text-2xl text-forest-600 tabular-nums">{stats.trials}</div>
                <div className="text-[11px] font-bold text-forest-500">{es ? 'Intentos' : 'Total Trials'}</div>
              </div>
            </div>
            <p className="text-[11px] text-forest-400">
              Saved directly to {activePatient.firstName} {activePatient.lastInitial}.’s Progress & Notes (demo data only).
            </p>
            <div className="flex gap-2 justify-center flex-wrap">
              {nextAdventureItem?.gameConfig && (
                <button
                  onClick={() =>
                    launchGame({
                      config: nextAdventureItem.gameConfig!,
                      planItemId: nextAdventureItem.id,
                      returnTo: launchingGame.returnTo,
                      adventureQueue: launchingGame.adventureQueue,
                      adventureIndex: (launchingGame.adventureIndex ?? 0) + 1,
                    })
                  }
                  className="btn-mint px-6"
                >
                  {es ? 'Siguiente parada' : 'Next Adventure Stop'} <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button onClick={closeGame} className="btn-primary px-6">
                {es ? 'Volver' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          renderEngine()
        )}
      </main>
    </div>
  );
}
