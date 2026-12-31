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
import { OllieOtter, PipFrog, TobyTurtle, WillowDuck } from '@/components/Mascots';
import type { Discipline } from '@/lib/types';

function mascotIcon(id: MascotId) {
  if (id === 'toby') return <TobyTurtle size={52} />;
  if (id === 'pip') return <PipFrog size={52} />;
  if (id === 'willow') return <WillowDuck size={52} />;
  return <OllieOtter size={52} animate={false} />;
}

const base = import.meta.env.BASE_URL;
const GAME_ART: Record<string, string> = {
  'dress-up': `${base}art/hero-ollie.jpg`,
  'little-river-market': `${base}art/river-market.jpg`,
  'morning-routine': `${base}art/morning-routine.jpg`,
  'river-rescue': `${base}art/river-rescue.jpg`,
  'rainbow-cove': `${base}art/art-studio.jpg`,
};

const ACCENT_BG: Record<string, string> = {
  mint: 'from-mint-100 to-cream-50 border-mint-200',
  honey: 'from-honey-100 to-cream-50 border-honey-200',
  coral: 'from-coral-100 to-cream-50 border-coral-200',
  forest: 'from-forest-50 to-cream-50 border-mint-200',
  sky: 'from-sky-100 to-cream-50 border-sky-200',
};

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
          const art = GAME_ART[g.id];
          return (
            <div key={g.id} className={`rounded-3xl bg-gradient-to-br ${ACCENT_BG[g.accent]} border-2 overflow-hidden shadow-soft flex flex-col justify-between hover:shadow-card transition`}>
              {art && (
                <div className="aspect-[16/10] w-full overflow-hidden relative">
                  <img src={art} alt={g.title} className="w-full h-full object-cover" />
                  <button
                    onClick={() => toggleFavorite(g.id)}
                    aria-label="Toggle favorite"
                    className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white shadow-soft transition"
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-coral-500 text-coral-500' : 'text-forest-400'}`} />
                  </button>
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {!art && (
                    <div className="flex items-start justify-between gap-2">
                      <div className="bg-white/85 rounded-2xl p-2 shadow-soft">{mascotIcon(g.mascot)}</div>
                      <button
                        onClick={() => toggleFavorite(g.id)}
                        aria-label="Toggle favorite"
                        className="p-2 rounded-full bg-white/80 hover:bg-white transition"
                      >
                        <Heart className={`w-4 h-4 ${fav ? 'fill-coral-500 text-coral-500' : 'text-forest-400'}`} />
                      </button>
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display font-extrabold text-lg text-forest-800">{es ? g.titleEs : g.title}</h3>
                      {g.flagship && (
                        <span className="badge bg-honey-200 text-forest-900">
                          <Sparkles className="w-3 h-3" /> Flagship
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-forest-600 mt-1 leading-relaxed">{es ? g.taglineEs : g.tagline}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {g.disciplines.map((d) => (
                      <span key={d} className="badge bg-forest-700 text-cream-50 text-[10px]">{d}</span>
                    ))}
                    {g.skills.slice(0, 2).map((s) => (
                      <span key={s} className="badge bg-white/85 text-forest-700 text-[10px] border border-cream-300">{s}</span>
                    ))}
                    <span className="badge bg-white/70 text-forest-500 text-[10px]">{g.ageRange[0]}–{g.ageRange[1]}y</span>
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
                    {added ? <Check className="w-3.5 h-3.5 text-mint-600" /> : <Plus className="w-3.5 h-3.5" />}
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
