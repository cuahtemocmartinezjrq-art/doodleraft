/* Section 3: Interactive Game Library
 * Showcases all 15 therapeutic games (5 Flagships + 10 goal-directed adventures).
 * Supports theme/difficulty selection, favorites, launching directly, adding to Session Plan,
 * and jumping into Child Mode Adventure World! */

import { useState } from 'react';
import { Play, Heart, Plus, Search, Compass, Sparkles, Check } from 'lucide-react';
import { GAME_CATALOG, THEME_META, type MascotId, type ThemeId } from '@/lib/gameCatalog';
import { createDefaultGameConfig, type DifficultyLevel } from '@/lib/goalToPlay';
import { useStudio } from '@/lib/store';
import { useSettings } from '@/lib/settings';
import { CHARACTERS, type CharacterId } from '@/lib/characters';
import { StorybookCharacter, WorldScene } from '@/components/StorybookArt';
import type { Discipline } from '@/lib/types';

function charForGame(id: string, fallback: MascotId): CharacterId {
  if (id === 'dress-up') return 'daisy';
  if (id === 'speech-safari' || id === 'raft-route') return 'luna';
  if (id === 'friendship-island') return 'benny';
  if (id === 'rainbow-cove' || id === 'builder') return 'finn';
  if (id === 'little-river-market' || id === 'kitchen' || id === 'treasure-sort' || id === 'memory-lagoon') return 'willow';
  if (id === 'morning-routine' || id === 'laundry' || id === 'safety-town') return 'toby';
  if (id === 'river-rescue' || id === 'trail-builder') return 'pip';
  return fallback;
}

export default function GameLibrary() {
  const { launchGame, addActivityToPlan, favoriteIds, toggleFavorite, setMode, activePatient } = useStudio();
  const { settings } = useSettings();
  const es = settings.language === 'es';
  const [discipline, setDiscipline] = useState<'all' | Discipline>('all');
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState<ThemeId>(activePatient.preferredTheme ?? 'river');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(settings.difficulty);
  const [addedId, setAddedId] = useState<string | null>(null);

  const filtered = GAME_CATALOG.filter((g) => {
    if (discipline !== 'all' && !g.disciplines.includes(discipline)) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handlePlay = (gameId: string) => {
    const entry = GAME_CATALOG.find((g) => g.id === gameId);
    if (!entry) return;
    launchGame({
      config: createDefaultGameConfig(entry, { theme, difficulty, language: settings.language }),
      returnTo: 'therapist',
    });
  };

  const handleAdd = (gameId: string) => {
    const entry = GAME_CATALOG.find((g) => g.id === gameId);
    if (!entry) return;
    addActivityToPlan({
      id: `act-${Date.now().toString(36)}`,
      type: 'game',
      title: entry.title,
      titleEs: entry.titleEs,
      discipline: entry.disciplines[0],
      goalLabel: entry.skills[0],
      minutes: 8,
      materials: ['iPad / touchscreen'],
      instructions: [`Launch ${entry.title} (${theme} theme, ${difficulty}).`],
      cueingOptions: ['Visual hint', 'Verbal cue', '3–5s time delay'],
      simplifyTip: 'Switch to Easy (2 choices, large targets).',
      challengeTip: 'Switch to Challenge (4 choices, hints faded).',
      measurableCriteria: entry.measurableCriteria,
      gameConfig: createDefaultGameConfig(entry, { theme, difficulty, language: settings.language }),
    });
    setAddedId(gameId);
    setTimeout(() => setAddedId(null), 1600);
  };

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-black text-3xl text-forest-800">Play & Learn Game Library</h1>
          <p className="text-forest-500 text-sm mt-1">
            15 genuinely playable games backed by reusable engines. Every session logs trial-level data.
          </p>
        </div>
        <button onClick={() => setMode('child')} className="btn-honey">
          <Compass className="w-4 h-4" /> Open Adventure World Map
        </button>
      </div>

      {/* Controls */}
      <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', 'OT', 'SLP', 'ABA', 'PT'] as const).map((d) => (
            <button key={d} onClick={() => setDiscipline(d)} className={`chip ${discipline === d ? 'chip-active' : ''}`}>
              {d === 'all' ? 'All Disciplines' : d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-forest-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills or games…"
              className="input !pl-8 !py-1.5 !w-48 text-xs"
            />
          </div>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemeId)}
            aria-label="Game theme"
            className="input !w-auto !py-1.5 text-xs font-semibold"
          >
            {(Object.keys(THEME_META) as ThemeId[]).map((t) => (
              <option key={t} value={t}>{THEME_META[t].badge} {THEME_META[t].label}</option>
            ))}
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            aria-label="Game difficulty"
            className="input !w-auto !py-1.5 text-xs font-semibold capitalize"
          >
            <option value="easy">Easy</option>
            <option value="standard">Standard</option>
            <option value="challenge">Challenge</option>
          </select>
        </div>
      </div>

      {/* Game cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((g) => {
          const fav = favoriteIds.includes(g.id);
          const added = addedId === g.id;
          const charId = charForGame(g.id, g.mascot);
          const artSrc = CHARACTERS[charId]?.image;
          return (
            <div key={g.id} className="card overflow-hidden flex flex-col justify-between hover:border-teal-500 transition">
              <div className="aspect-[16/9] w-full overflow-hidden relative bg-cream-50 flex items-center justify-center">
                <WorldScene theme={theme === 'garden' ? 'woodland' : theme} className="absolute inset-0" />
                {artSrc ? (
                  <img
                    src={artSrc}
                    alt={`${g.title} illustration`}
                    className="relative z-10 w-full h-full object-cover object-center"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="relative z-10">
                    <StorybookCharacter id={charId} size={84} mood="happy" />
                  </div>
                )}
                <button
                  onClick={() => toggleFavorite(g.id)}
                  aria-label="Toggle favorite"
                  className="absolute top-2.5 right-2.5 z-10 min-h-[44px] min-w-[44px] grid place-items-center rounded-full bg-white/90 hover:bg-white border border-cream-300 transition shadow-sm"
                >
                  <Heart className={`w-4 h-4 ${fav ? 'fill-terracotta text-terracotta' : 'text-forest-400'}`} />
                </button>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display font-bold text-lg text-forest-700">{es ? g.titleEs : g.title}</h3>
                      {g.flagship && (
                        <span className="badge bg-honey-300 text-forest-800">
                          <Sparkles className="w-3 h-3" /> Flagship
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-forest-600 mt-1 leading-relaxed">{es ? g.taglineEs : g.tagline}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {g.disciplines.map((d) => (
                      <span key={d} className="badge bg-forest-700 text-ivory text-[10px]">{d}</span>
                    ))}
                    {g.skills.slice(0, 2).map((s) => (
                      <span key={s} className="badge bg-white/90 text-forest-700 text-[10px] border border-cream-300">{s}</span>
                    ))}
                    <span className="badge bg-white/80 text-forest-500 text-[10px]">{g.ageRange[0]}–{g.ageRange[1]}y</span>
                  </div>
                  {g.clinicalNote && (
                    <p className="text-[10px] text-forest-500 italic">{g.clinicalNote}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button onClick={() => handlePlay(g.id)} className="btn-primary flex-1 text-xs !py-2">
                    <Play className="w-3.5 h-3.5" /> Play
                  </button>
                  <button onClick={() => handleAdd(g.id)} className="btn-secondary text-xs !py-2 !px-3">
                    {added ? <Check className="w-3.5 h-3.5 text-forest-500" /> : <Plus className="w-3.5 h-3.5" />}
                    {added ? 'Added' : 'Plan'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
