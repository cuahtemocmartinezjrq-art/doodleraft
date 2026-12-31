/* Section 6: Child Mode — matches Reference 3 (photo-1.jpg)
 * Immersive illustrated river adventure acting as a visual schedule for the child's session:
 *   - Full-bleed vertical watercolor river scene (child-river-map.jpg)
 *   - "Hi, Maya!" + "My river adventure" + Sticker badge + Protected Therapist lock
 *   - Winding dotted river trail connecting numbered activity stops with character companions
 *   - Large golden "Start [Next Activity] ▶" + Audio Read-Aloud button + All 10 Worlds toggle */

import { useState } from 'react';
import { Lock, Play, Star, Volume2, Compass, Pause } from 'lucide-react';
import { WORLD_LOCATIONS, getCatalogGame } from '@/lib/gameCatalog';
import { createDefaultGameConfig } from '@/lib/goalToPlay';
import { type CharacterId } from '@/lib/characters';
import { useStudio } from '@/lib/store';
import { useSettings } from '@/lib/settings';
import { speakPrompt } from '@/lib/sound';
import { BrandMark } from '@/components/Mascots';
import { StorybookCharacter, WorldScene } from '@/components/StorybookArt';
import { CharacterPortrait } from '@/components/AnimatedCharacter';

const base = import.meta.env.BASE_URL;

function characterForItem(title: string, gameId?: string): CharacterId {
  const l = `${title} ${gameId ?? ''}`.toLowerCase();
  if (l.includes('dress')) return 'daisy';
  if (l.includes('morning') || l.includes('routine') || l.includes('laundry')) return 'toby';
  if (l.includes('market') || l.includes('kitchen')) return 'willow';
  if (l.includes('rescue') || l.includes('trail') || l.includes('memory')) return 'pip';
  if (l.includes('rainbow') || l.includes('art') || l.includes('builder')) return 'finn';
  if (l.includes('speech') || l.includes('language')) return 'luna';
  if (l.includes('friend') || l.includes('calm') || l.includes('feel')) return 'benny';
  return 'ollie';
}

export default function ChildMode() {
  const { activePatient, activePlan, launchGame, setMode, stickersEarned } = useStudio();
  const { settings } = useSettings();
  const es = settings.language === 'es';
  const [showBreak, setShowBreak] = useState(false);
  const [showWorlds, setShowWorlds] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const adventureItems = activePlan.items.filter((i) => i.type === 'game' && i.gameConfig);
  const nextStop = adventureItems.find((i) => !i.completed) ?? adventureItems[0];

  const launchStop = (idx: number) => {
    const item = adventureItems[idx];
    if (!item?.gameConfig) return;
    launchGame({
      config: item.gameConfig,
      planItemId: item.id,
      returnTo: 'child',
      adventureQueue: adventureItems,
      adventureIndex: idx,
    });
  };

  const readAdventureAloud = () => {
    const text = nextStop
      ? (es
          ? `¡Hola ${activePatient.firstName}! Tu siguiente parada es ${nextStop.titleEs}.`
          : `Hi ${activePatient.firstName}! Let’s start your river adventure with ${nextStop.title}!`)
      : `Hi ${activePatient.firstName}! Pick a river world to play!`;
    speakPrompt(text, settings.language, true);
  };

  return (
    <div className={`min-h-screen relative flex flex-col overflow-hidden bg-forest-800 ${settings.a11y.lowStimulation ? 'low-stim' : ''}`}>
      {/* Full-bleed sunlit river & woodland cottage watercolor scene */}
      <div className="absolute inset-0">
        <WorldScene theme={activePatient.preferredTheme === 'garden' ? 'woodland' : activePatient.preferredTheme} />
        <img
          src={`${base}art/child-river-map.jpg`}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ivory/75 via-transparent to-ivory/40 pointer-events-none" />

      {/* Top Bar matching Reference 3 */}
      <header className="relative z-20 max-w-2xl w-full mx-auto px-4 pt-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <BrandMark size={26} />
            <span className="font-display font-bold text-base text-forest-700">DoodleRaft</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700 mt-0.5">
            {es ? `¡Hola, ${activePatient.firstName}!` : `Hi, ${activePatient.firstName}!`}
          </h1>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <span className="badge bg-ivory/95 border-2 border-honey-300 text-forest-700 py-1.5 px-3 text-xs shadow-soft">
            <Star className="w-3.5 h-3.5 fill-honey-300 text-honey-400" /> {stickersEarned.length} stickers
          </span>
          <button
            onClick={() => setShowBreak(true)}
            className="w-9 h-9 rounded-full bg-ivory/95 border-2 border-cream-300 grid place-items-center text-forest-700 shadow-soft"
            title="Calm Break"
            aria-label="Take a calm break"
          >
            <Pause className="w-4 h-4" />
          </button>
          <button
            onClick={() => setConfirmExit(true)}
            className="w-9 h-9 rounded-full bg-ivory/95 border-2 border-cream-300 grid place-items-center text-forest-700 shadow-soft"
            title="Return to Therapist Mode"
            aria-label="Return to Therapist Mode"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main River Adventure Schedule */}
      <main className="relative z-10 flex-1 max-w-2xl w-full mx-auto px-4 py-3 flex flex-col justify-between gap-4">
        <div className="text-center space-y-2">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest-700 drop-shadow-[0_2px_6px_rgba(255,249,238,0.95)] leading-tight">
            {es ? 'Mi aventura\nen el río' : 'My river\nadventure'}
          </h2>
          <button
            onClick={() => setShowWorlds((v) => !v)}
            className="badge bg-ivory/90 text-forest-700 border border-cream-300 py-1 px-3 shadow-soft hover:bg-white"
          >
            <Compass className="w-3.5 h-3.5" /> {showWorlds ? 'Show My Schedule' : 'Explore All 10 Worlds'}
          </button>
        </div>

        {showWorlds ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-auto pb-24">
            {WORLD_LOCATIONS.map((loc, idx) => {
              const firstGame = getCatalogGame(loc.gameIds[0]);
              const charId = characterForItem(loc.name, firstGame?.id);
              return (
                <button
                  key={loc.id}
                  onClick={() => {
                    if (!firstGame) return;
                    launchGame({
                      config: createDefaultGameConfig(firstGame, { theme: activePatient.preferredTheme, language: settings.language }),
                      returnTo: 'child',
                    });
                  }}
                  className="bg-ivory/95 rounded-2xl p-3 border-2 border-[#FFC438] shadow-float flex flex-col items-center gap-2 hover:scale-105 transition"
                >
                  <CharacterPortrait id={charId} sizePx={68} />
                  <span className="font-display font-bold text-xs text-forest-700 text-center">
                    {idx + 1}. {es ? loc.nameEs : loc.name}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Dynamic Winding River Stops reflecting the child's actual session plan */
          <div className="relative flex-1 flex flex-col justify-evenly gap-4 py-2 pb-28">
            {adventureItems.length === 0 ? (
              <div className="card p-6 text-center max-w-sm mx-auto space-y-3">
                <p className="font-display font-bold text-lg text-forest-700">No activities scheduled yet</p>
                <button onClick={() => setShowWorlds(true)} className="btn-honey min-h-[44px]">
                  Explore River Worlds
                </button>
              </div>
            ) : (
              adventureItems.map((item, idx) => {
                const charId = characterForItem(item.title, item.gameConfig?.gameId);
                const alignRight = idx % 2 === 1;
                const hasNext = idx < adventureItems.length - 1;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col ${alignRight ? 'items-end pr-2 sm:pr-6' : 'items-start pl-2 sm:pl-6'} relative`}
                  >
                    <button
                      onClick={() => launchStop(idx)}
                      className="group flex flex-col items-center gap-1.5 focus:outline-none relative z-10"
                    >
                      <div className={`rounded-full p-0.5 shadow-float transition group-hover:scale-105 ${item.completed ? 'bg-teal-500' : 'bg-[#FFC438]'}`}>
                        <CharacterPortrait id={charId} sizePx={86} mood={item.completed ? 'cheering' : 'happy'} className="border-[3px]" />
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-ivory/95 border-2 border-[#FFC438] px-4 py-1.5 shadow-float">
                        <span className="w-6 h-6 rounded-full bg-[#FFC438] text-forest-700 font-display font-bold text-xs grid place-items-center shrink-0">
                          {item.completed ? '✓' : idx + 1}
                        </span>
                        <span className="font-display font-bold text-sm sm:text-base text-forest-700 whitespace-nowrap">
                          {es ? item.titleEs : item.title}
                        </span>
                      </div>
                    </button>

                    {hasNext && (
                      <div
                        aria-hidden="true"
                        className={`w-28 h-6 border-b-[4px] border-dotted border-ivory/90 ${alignRight ? 'mr-12 -rotate-12' : 'ml-12 rotate-12'}`}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Fixed Bottom Start CTA + Audio Button matching Reference 3 */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-ivory/95 backdrop-blur border-t border-cream-300 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            onClick={() => launchStop(Math.max(0, adventureItems.findIndex((i) => !i.completed)))}
            className="btn-honey flex-1 py-3.5 text-base sm:text-lg shadow-card"
          >
            <Play className="w-5 h-5 fill-forest-800" />
            {nextStop
              ? (es ? `Iniciar ${nextStop.titleEs}` : `Start ${nextStop.title}`)
              : (es ? '¡Explorar!' : 'Start Adventure!')}
          </button>
          <button
            onClick={readAdventureAloud}
            aria-label="Read instructions aloud"
            className="w-12 h-12 rounded-full bg-white border-2 border-forest-700 grid place-items-center text-forest-700 shadow-soft shrink-0 active:scale-95"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calm Break Overlay */}
      {showBreak && (
        <div className="fixed inset-0 z-50 bg-forest-900/50 backdrop-blur-sm grid place-items-center p-4" onClick={() => setShowBreak(false)}>
          <div className="card max-w-sm w-full p-6 text-center space-y-4 shadow-float" onClick={(e) => e.stopPropagation()}>
            <StorybookCharacter id="benny" size={96} mood="calm" className="mx-auto" />
            <h3 className="font-display font-bold text-2xl text-forest-700">Calm Break with Benny</h3>
            <p className="text-sm text-forest-600">Take 3 slow breaths: smell the flowers, blow out the bubbles. You can return whenever you feel ready.</p>
            <button onClick={() => setShowBreak(false)} className="btn-primary w-full py-3">I’m Ready to Continue</button>
          </div>
        </div>
      )}

      {/* Protected Return to Therapist Mode */}
      {confirmExit && (
        <div className="fixed inset-0 z-50 bg-forest-900/50 backdrop-blur-sm grid place-items-center p-4" onClick={() => setConfirmExit(false)}>
          <div className="card max-w-xs w-full p-6 text-center space-y-4 shadow-float" onClick={(e) => e.stopPropagation()}>
            <Lock className="w-8 h-8 text-forest-700 mx-auto" />
            <h3 className="font-display font-bold text-lg text-forest-700">Therapist Check</h3>
            <p className="text-xs text-forest-500">Return to Therapist Studio?</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmExit(false)} className="btn-secondary flex-1 text-xs">Stay</button>
              <button onClick={() => { setConfirmExit(false); setMode('therapist'); }} className="btn-primary flex-1 text-xs">Exit to Studio</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
