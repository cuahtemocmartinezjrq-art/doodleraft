import { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'es';
export type Difficulty = 'easy' | 'standard' | 'challenge';

export interface AccessibilitySettings {
  lowStimulation: boolean;
  reduceMotion: boolean;
  soundEnabled: boolean;
  largerText: boolean;
  highContrast: boolean;
  touchTargets: boolean;
  untimedMode: boolean;
  simplifiedInstructions: boolean;
  ageNeutralTheme: boolean;
}

export interface Settings {
  language: Language;
  difficulty: Difficulty;
  a11y: AccessibilitySettings;
}

export const DIFFICULTY_TUNING: Record<Difficulty, { trials: number; timeFactor: number; distractors: number; label: string }> = {
  easy: { trials: 5, timeFactor: 1.5, distractors: -2, label: 'Easy' },
  standard: { trials: 10, timeFactor: 1, distractors: 0, label: 'Standard' },
  challenge: { trials: 15, timeFactor: 0.7, distractors: 2, label: 'Challenge' },
};

interface SettingsContextValue {
  settings: Settings;
  setLanguage: (l: Language) => void;
  setDifficulty: (d: Difficulty) => void;
  setA11y: (patch: Partial<AccessibilitySettings>) => void;
  t: (key: string) => string;
}

const DEFAULTS: Settings = {
  language: 'en',
  difficulty: 'standard',
  a11y: {
    lowStimulation: false,
    reduceMotion: false,
    soundEnabled: true,
    largerText: false,
    highContrast: false,
    touchTargets: false,
    untimedMode: true,
    simplifiedInstructions: false,
    ageNeutralTheme: false,
  },
};

const STRINGS: Record<string, { en: string; es: string }> = {
  'nav.studio': { en: 'Studio', es: 'Estudio' },
  'nav.library': { en: 'Library', es: 'Biblioteca' },
  'nav.play': { en: 'Play', es: 'Jugar' },
  'nav.progress': { en: 'Progress', es: 'Progreso' },
  'settings.title': { en: 'Accessibility & Preferences', es: 'Accesibilidad y Ajustes' },
  'settings.language': { en: 'Language', es: 'Idioma' },
  'settings.difficulty': { en: 'Default Difficulty', es: 'Dificultad' },
  'settings.a11y': { en: 'Sensory & Accessibility', es: 'Sensorial y Accesibilidad' },
  'settings.lowStimulation': { en: 'Low-stimulation mode', es: 'Modo baja estimulación' },
  'settings.reduceMotion': { en: 'Reduce motion', es: 'Menos movimiento' },
  'settings.soundEnabled': { en: 'Audio & voice prompts', es: 'Audio y voz' },
  'settings.largerText': { en: 'Larger text', es: 'Texto más grande' },
  'settings.highContrast': { en: 'High contrast', es: 'Alto contraste' },
  'settings.touchTargets': { en: 'Larger touch targets', es: 'Botones más grandes' },
  'settings.untimedMode': { en: 'Untimed activities (no countdown)', es: 'Sin límite de tiempo' },
  'settings.simplifiedInstructions': { en: 'Simplified instructions', es: 'Instrucciones simples' },
  'settings.ageNeutralTheme': { en: 'Age-neutral theme (older learners)', es: 'Tema neutral (mayores)' },
  'game.correct': { en: 'Correct', es: 'Correcto' },
  'game.wrong': { en: 'Try again', es: 'Otra vez' },
  'game.prompted': { en: 'Prompted', es: 'Con ayuda' },
  'game.done': { en: 'Great work!', es: '¡Buen trabajo!' },
  'game.exit': { en: 'Exit game', es: 'Salir' },
  'game.rounds': { en: 'Rounds', es: 'Rondas' },
};

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const saved = localStorage.getItem('doodleraft.settings');
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>;
        return {
          ...DEFAULTS,
          ...parsed,
          a11y: { ...DEFAULTS.a11y, ...(parsed.a11y ?? {}) },
        };
      }
    } catch {
      /* ignore */
    }
    return DEFAULTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('doodleraft.settings', JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  const t = (key: string) => STRINGS[key]?.[settings.language] ?? key;

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setLanguage: (language) => setSettings((s) => ({ ...s, language })),
        setDifficulty: (difficulty) => setSettings((s) => ({ ...s, difficulty })),
        setA11y: (patch) => setSettings((s) => ({ ...s, a11y: { ...s.a11y, ...patch } })),
        t,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
