/* Child Mode: Immersive DoodleRaft Adventure World Map
 * Colorful, calm, playful, free from clinical menus or terminology.
 * Highlights the therapist's active Session Plan as a connected river adventure! */

import { Lock, Play, Sparkles, Award } from 'lucide-react';
import { WORLD_LOCATIONS, getCatalogGame, type MascotId } from '@/lib/gameCatalog';
import { createDefaultGameConfig } from '@/lib/goalToPlay';
import { useStudio } from '@/lib/store';
import { useSettings } from '@/lib/settings';
import { OllieOtter, PipFrog, TobyTurtle, WillowDuck } from '@/components/Mascots';

function renderMascot(id: MascotId, size = 40) {
  if (id === 'toby') return <TobyTurtle size={size} />;
  if (id === 'pip') return <PipFrog size={size} />;
  if (id === 'willow') return <WillowDuck size={size} />;
  return <OllieOtter size={size} animate={false} />;
}

export default function ChildMode() {
  const { activePatient, activePlan, launchGame, setMode, stickersEarned } = useStudio();
  const { settings } = useSettings();
  const es = settings.language === 'es';

  const adventureGames = activePlan.items.filter((i) => i.type === 'game' && i.gameConfig);

  const launchAdventure = () => {
    if (!adventureGames.length) return;
    const first = adventureGames[0];
    launchGame({
      config: first.gameConfig!,
      planItemId: first.id,
      returnTo: 'child',
      adventureQueue: adventureGames,
      adventureIndex: 0,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-cream-100 to-mint-100 flex flex-col">
      {/* Playful, minimal top bar */}
      <header className="px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5 bg-white/90 px-4 py-1.5 rounded-full border border-mint-200 shadow-soft">
          <OllieOtter size={34} animate={false} />
          <span className="font-display font-extrabold text-forest-800 text-sm">
            {es ? `¡Hola, ${activePatient.firstName}!` : `Hi, ${activePatient.firstName}!`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="badge bg-honey-200 text-forest-900 py-1.5 px-3 text-xs">
            <Award className="w-3.5 h-3.5" /> {stickersEarned.length} {es ? 'stickers' : 'stickers'}
          </span>
          <button
            onClick={() => setMode('therapist')}
            className="btn-secondary !py-1.5 !px-3 text-xs rounded-full"
            title="Return to Therapist Mode"
          >
            <Lock className="w-3.5 h-3.5" /> {es ? 'Modo Terapeuta' : 'Therapist Mode'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Adventure path callout */}
        {adventureGames.length > 0 && (
          <div className="bg-white/90 backdrop-blur rounded-3xl p-5 border-2 border-honey-300 shadow-card flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-honey-200 grid place-items-center shrink-0">
                <Sparkles className="w-7 h-7 text-forest-800" />
              </div>
              <div>
                <div className="font-display font-black text-xl text-forest-800">
                  {es ? '¡Tu aventura de hoy está lista!' : 'Today’s River Adventure is ready!'}
                </div>
                <p className="text-sm font-semibold text-forest-500">
                  {adventureGames.length} {es ? 'paradas divertidas' : 'fun stops'} · {adventureGames.map((g) => (es ? g.titleEs : g.title)).join(' → ')}
                </p>
              </div>
            </div>
            <button onClick={launchAdventure} className="btn-mint text-base px-6 py-3 rounded-2xl">
              <Play className="w-5 h-5" /> {es ? '¡Empezar!' : 'Start Adventure!'}
            </button>
          </div>
        )}

        {/* Interactive River World Map */}
        <div className="relative rounded-[2rem] overflow-hidden border-4 border-white shadow-float bg-gradient-to-br from-mint-100 via-cream-50 to-sky-100 min-h-[430px] sm:min-h-[500px]">
          <svg viewBox="0 0 1000 540" className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="xMidYMid slice">
            {/* Soft hills */}
            <path d="M0 160 Q220 80 480 150 T1000 130 L1000 0 L0 0 Z" fill="#DEF1EA" />
            <circle cx="880" cy="70" r="38" fill="#F6CE75" opacity="0.85" />
            {/* Winding adventure river */}
            <path
              d="M120 300 C240 160, 440 110, 620 150 C810 190, 880 340, 720 400 C540 465, 290 420, 150 430"
              fill="none"
              stroke="#5AAFD6"
              strokeWidth="44"
              strokeLinecap="round"
              opacity="0.45"
            />
            <path
              d="M120 300 C240 160, 440 110, 620 150 C810 190, 880 340, 720 400 C540 465, 290 420, 150 430"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeDasharray="12 16"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>

          {WORLD_LOCATIONS.map((loc) => {
            const firstGame = getCatalogGame(loc.gameIds[0]);
            const inPlan = adventureGames.some((a) => loc.gameIds.includes(a.gameConfig?.gameId ?? ''));
            return (
              <button
                key={loc.id}
                onClick={() => {
                  if (!firstGame) return;
                  const planItem = adventureGames.find((a) => loc.gameIds.includes(a.gameConfig?.gameId ?? ''));
                  launchGame({
                    config: planItem?.gameConfig ?? createDefaultGameConfig(firstGame, { theme: activePatient.preferredTheme, language: settings.language }),
                    planItemId: planItem?.id,
                    returnTo: 'child',
                  });
                }}
                style={{ left: `${loc.x}%`, top: `${loc.y}%`, transform: 'translate(-50%, -50%)' }}
                className={`absolute group flex flex-col items-center gap-1 transition-transform hover:scale-110 focus:outline-none ${inPlan ? 'z-20' : 'z-10'}`}
              >
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 shadow-float grid place-items-center transition ${
                    inPlan ? 'border-honey-400 ring-4 ring-honey-200 animate-bob' : 'border-white'
                  }`}
                  style={{ backgroundColor: loc.color }}
                >
                  {renderMascot(loc.mascot, 48)}
                </div>
                <span className="px-3 py-1 rounded-full bg-white/95 shadow-soft font-display font-extrabold text-[11px] sm:text-xs text-forest-800 whitespace-nowrap border border-cream-200">
                  {es ? loc.nameEs : loc.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sticker strip */}
        {stickersEarned.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {stickersEarned.map((st) => (
              <span key={st} className="badge bg-white text-forest-700 border border-cream-300 shadow-soft py-1.5 px-3">
                ⭐ {st}
              </span>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
