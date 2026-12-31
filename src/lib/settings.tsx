import { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'es';
export type Difficulty = 'easy' | 'standard' | 'challenge';

export interface AccessibilitySettings {
  reduceMotion: boolean;
  largerText: boolean;
  highContrast: boolean;
  touchTargets: boolean;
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
  a11y: { reduceMotion: false, largerText: false, highContrast: false, touchTargets: false },
};

const STRINGS: Record<string, { en: string; es: string }> = {
  'nav.today': { en: 'Today', es: 'Hoy' },
  'nav.copilot': { en: 'Copilot', es: 'Copiloto' },
  'nav.caseload': { en: 'Caseload', es: 'Casos' },
  'nav.library': { en: 'Library', es: 'Biblioteca' },
  'nav.printables': { en: 'Printables', es: 'Imprimibles' },
  'nav.progress': { en: 'Progress', es: 'Progreso' },
  'app.tagline': { en: 'calm, goal-directed pediatric sessions', es: 'sesiones pediátricas calmadas y dirigidas por metas' },
  'app.disclaimer': { en: 'demo data, not a medical record · not HIPAA compliant', es: 'datos de demostración, no es un registro médico · no cumple con HIPAA' },
  'copilot.title': { en: 'Session Copilot', es: 'Copiloto de Sesión' },
  'copilot.subtitle': { en: 'Describe your learner and your plan. I draft, you decide.', es: 'Describe a tu estudiante y tu plan. Yo preparo el borrador, tú decides.' },
  'copilot.placeholder': { en: 'Try: 5-year-old, working on /s/ blends, 20 minutes, crayons and paper… or ask to modify the plan', es: 'Prueba: niño de 5 años, trabaja grupos de /s/, 20 minutos, crayones y papel… o pide cambios al plan' },
  'copilot.send': { en: 'Send', es: 'Enviar' },
  'copilot.thinking': { en: 'Drafting plan…', es: 'Preparando borrador…' },
  'copilot.thinkingLive': { en: 'Contacting server-side AI…', es: 'Consultando IA del servidor…' },
  'copilot.retry': { en: 'Retry', es: 'Reintentar' },
  'copilot.retryLive': { en: 'Retry live AI', es: 'Reintentar IA en vivo' },
  'copilot.useLocal': { en: 'Use local planner', es: 'Usar planificador local' },
  'copilot.modeAuto': { en: 'Auto (AI + local fallback)', es: 'Auto (IA + respaldo local)' },
  'copilot.modeLocal': { en: 'Local rules only', es: 'Solo reglas locales' },
  'copilot.newChat': { en: 'New plan', es: 'Nuevo plan' },
  'copilot.demoBanner': { en: 'API keys stay server-side. When no free-tier AI key is configured, the deterministic on-device rule engine runs honestly — never simulated AI.', es: 'Las claves API se mantienen en el servidor. Sin clave de IA gratuita configurada, el motor local de reglas se ejecuta de forma transparente — nunca IA simulada.' },
  'plan.title': { en: 'Draft session plan', es: 'Borrador de plan' },
  'plan.launchGame': { en: 'Launch game', es: 'Abrir juego' },
  'plan.printSheet': { en: 'Worksheet', es: 'Hoja de trabajo' },
  'plan.soap': { en: 'SOAP draft', es: 'Borrador SOAP' },
  'plan.saveSession': { en: 'Save session', es: 'Guardar sesión' },
  'game.correct': { en: 'Correct', es: 'Correcto' },
  'game.wrong': { en: 'Try again', es: 'Otra vez' },
  'game.prompted': { en: 'Prompted', es: 'Con ayuda' },
  'game.done': { en: 'Great work!', es: '¡Buen trabajo!' },
  'game.exit': { en: 'Exit game', es: 'Salir' },
  'game.rounds': { en: 'Rounds', es: 'Rondas' },
  'settings.title': { en: 'Settings', es: 'Ajustes' },
  'settings.language': { en: 'Language', es: 'Idioma' },
  'settings.difficulty': { en: 'Difficulty', es: 'Dificultad' },
  'settings.a11y': { en: 'Accessibility', es: 'Accesibilidad' },
  'settings.reduceMotion': { en: 'Reduce motion', es: 'Menos movimiento' },
  'settings.largerText': { en: 'Larger text', es: 'Texto más grande' },
  'settings.highContrast': { en: 'High contrast', es: 'Alto contraste' },
  'settings.touchTargets': { en: 'Bigger touch targets', es: 'Botones más grandes' },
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
      /* ignore corrupted storage */
    }
    return DEFAULTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('doodleraft.settings', JSON.stringify(settings));
    } catch {
      /* ignore storage quota errors */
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
