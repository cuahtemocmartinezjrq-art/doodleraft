/* Unified interconnected client store for DoodleRaft.
 * Connects all six sections: Therapist Studio, AI Copilot, Game Library,
 * Worksheet Library, Session Planner, and Progress & Documentation.
 * Persists immediately in localStorage ($0 setup) with fictional demo data only. */

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Discipline } from '@/lib/types';
import { selectTargetGoalIds } from '@/lib/clinicalScoring';
import {
  DEFAULT_GUIDED_INPUT,
  buildPlanFromGuided,
  type AdventureGameConfig,
  type AssistanceLevel,
  type SessionActivityItem,
  type SessionPlan,
} from '@/lib/goalToPlay';

export interface DemoGoal {
  id: string;
  title: string;
  discipline: Discipline;
  masteryThreshold: number;
  avgAccuracy: number;
  lastWorkedAt: string | null;
  active: boolean;
}

export interface DemoPatient {
  id: string;
  firstName: string;
  lastInitial: string;
  ageYears: number;
  disciplines: Discipline[];
  visitType: string;
  weeklyVisits: number;
  supportNote: string;
  preferredTheme: 'river' | 'dinosaurs' | 'ocean' | 'space' | 'garden';
  goals: DemoGoal[];
}

export interface RecordedTrialSession {
  id: string;
  patientId: string;
  patientName: string;
  dateIso: string;
  discipline: Discipline;
  activityTitle: string;
  gameId?: string;
  goalId?: string;
  goalLabel?: string;
  trials: number;
  independentCorrect: number;
  prompted: number;
  incorrect: number;
  retried?: number;
  skipped?: number;
  avgResponseMs?: number;
  assistanceLevel: AssistanceLevel;
  cuesUsed: string[];
  taskCompleted: boolean;
  observations: string;
  soapDraft?: string;
  soapApproved?: boolean;
}

export interface SessionTemplate {
  id: string;
  name: string;
  discipline: Discipline | 'Multidisciplinary';
  durationMinutes: number;
  plan: SessionPlan;
  createdAt: string;
}

export interface LaunchGameTarget {
  config: AdventureGameConfig;
  planItemId?: string;
  returnTo?: 'child' | 'therapist';
  adventureQueue?: SessionActivityItem[];
  adventureIndex?: number;
}

export interface SavedWorksheetConfig {
  id: string;
  templateId: string;
  title: string;
  level: 'beginner' | 'standard' | 'challenge';
  language: 'en' | 'es';
  variant: string;
  savedAt: string;
}

interface PersistedState {
  patients: DemoPatient[];
  activePatientId: string;
  activePlan: SessionPlan;
  templates: SessionTemplate[];
  favoriteIds: string[];
  recentActivityIds: string[];
  savedWorksheets: SavedWorksheetConfig[];
  recordedSessions: RecordedTrialSession[];
  stickersEarned: string[];
  recentPlans: SessionPlan[];
}

const STORAGE_KEY = 'doodleraft.studio.v2';

function seedPatients(): DemoPatient[] {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();
  return [
    {
      id: 'pat-maya',
      firstName: 'Maya',
      lastInitial: 'L',
      ageYears: 6,
      disciplines: ['OT', 'SLP'],
      visitType: 'clinic',
      weeklyVisits: 2,
      supportNote: 'Fictional demo learner · Thrives with visual schedules and dinosaur themes.',
      preferredTheme: 'dinosaurs',
      goals: [
        { id: 'g-maya-1', title: 'Sequences weather-appropriate dressing steps', discipline: 'OT', masteryThreshold: 80, avgAccuracy: 72, lastWorkedAt: daysAgo(2), active: true },
        { id: 'g-maya-2', title: 'Follows 2- to 3-step directions with visual support', discipline: 'SLP', masteryThreshold: 80, avgAccuracy: 65, lastWorkedAt: daysAgo(3), active: true },
        { id: 'g-maya-3', title: 'Visual scanning in low-to-medium clutter', discipline: 'OT', masteryThreshold: 85, avgAccuracy: 84, lastWorkedAt: daysAgo(1), active: true },
      ],
    },
    {
      id: 'pat-leo',
      firstName: 'Leo',
      lastInitial: 'R',
      ageYears: 8,
      disciplines: ['OT', 'ABA'],
      visitType: 'school',
      weeklyVisits: 1,
      supportNote: 'Fictional demo learner · Enjoys Little River Market and ocean adventures.',
      preferredTheme: 'ocean',
      goals: [
        { id: 'g-leo-1', title: 'Stays within a budget using coins and bills', discipline: 'OT', masteryThreshold: 80, avgAccuracy: 70, lastWorkedAt: daysAgo(4), active: true },
        { id: 'g-leo-2', title: 'Sorts functional categories with minimal cues', discipline: 'ABA', masteryThreshold: 85, avgAccuracy: 88, lastWorkedAt: daysAgo(2), active: true },
      ],
    },
    {
      id: 'pat-sofia',
      firstName: 'Sofia',
      lastInitial: 'M',
      ageYears: 5,
      disciplines: ['SLP', 'OT'],
      visitType: 'teletherapy',
      weeklyVisits: 2,
      supportNote: 'Fictional demo learner · Bilingual EN/ES home; loves art and space.',
      preferredTheme: 'space',
      goals: [
        { id: 'g-sofia-1', title: 'Identifies target /s/ words in play-based prompts', discipline: 'SLP', masteryThreshold: 80, avgAccuracy: 60, lastWorkedAt: daysAgo(5), active: true },
        { id: 'g-sofia-2', title: 'Completes prewriting visual-motor tracing paths', discipline: 'OT', masteryThreshold: 80, avgAccuracy: 75, lastWorkedAt: daysAgo(1), active: true },
      ],
    },
  ];
}

function seedRecordedSessions(): RecordedTrialSession[] {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();
  return [
    {
      id: 'rec-1',
      patientId: 'pat-maya',
      patientName: 'Maya L.',
      dateIso: daysAgo(1),
      discipline: 'OT',
      activityTitle: 'River Rescue',
      gameId: 'river-rescue',
      trials: 6,
      independentCorrect: 5,
      prompted: 1,
      incorrect: 0,
      avgResponseMs: 3200,
      assistanceLevel: 'minimal',
      cuesUsed: ['Visual highlight'],
      taskCompleted: true,
      observations: 'Demo record: Scanned systematically from left to right on low clutter.',
    },
    {
      id: 'rec-2',
      patientId: 'pat-maya',
      patientName: 'Maya L.',
      dateIso: daysAgo(2),
      discipline: 'OT',
      activityTitle: 'Dress-Up Adventure',
      gameId: 'dress-up',
      trials: 5,
      independentCorrect: 3,
      prompted: 2,
      incorrect: 0,
      avgResponseMs: 4800,
      assistanceLevel: 'moderate',
      cuesUsed: ['Verbal cue', 'Visual step strip'],
      taskCompleted: true,
      observations: 'Demo record: Simulated dressing completed; follow up with real jacket zipper.',
    },
    {
      id: 'rec-3',
      patientId: 'pat-leo',
      patientName: 'Leo R.',
      dateIso: daysAgo(4),
      discipline: 'OT',
      activityTitle: 'Little River Market',
      gameId: 'little-river-market',
      trials: 4,
      independentCorrect: 3,
      prompted: 0,
      incorrect: 1,
      avgResponseMs: 5600,
      assistanceLevel: 'minimal',
      cuesUsed: ['Number line visual'],
      taskCompleted: true,
      observations: 'Demo record: Stayed within $10 budget on 3 of 4 baskets.',
    },
  ];
}

function createInitialState(): PersistedState {
  const patients = seedPatients();
  const initialPlan = buildPlanFromGuided(DEFAULT_GUIDED_INPUT);
  initialPlan.title = 'Maya L. · Dinosaur Dressing & Directions (30 min)';
  return {
    patients,
    activePatientId: patients[0].id,
    activePlan: initialPlan,
    templates: [
      {
        id: 'tpl-1',
        name: 'OT Dressing & Visual-Motor Starter',
        discipline: 'OT',
        durationMinutes: initialPlan.durationMinutes,
        plan: initialPlan,
        createdAt: new Date().toISOString(),
      },
    ],
    favoriteIds: ['dress-up', 'little-river-market', 'rainbow-cove'],
    recentActivityIds: ['dress-up', 'little-river-market', 'morning-routine'],
    savedWorksheets: [],
    recordedSessions: seedRecordedSessions(),
    stickersEarned: ['River Explorer', 'Kind Helper'],
    recentPlans: [initialPlan],
  };
}

export function buildSoapNoteDraft(rec: RecordedTrialSession): string {
  const indPct = rec.trials ? Math.round((rec.independentCorrect / rec.trials) * 100) : 0;
  const totalSuccess = rec.trials ? Math.round(((rec.independentCorrect + rec.prompted) / rec.trials) * 100) : 0;
  return [
    'DRAFT — requires review and approval by the treating clinician.',
    `Date: ${new Date(rec.dateIso).toLocaleDateString()} | Fictional Learner: ${rec.patientName} | Discipline: ${rec.discipline}`,
    'S: [Clinician: add caregiver/child report here. Do not leave unverified assumptions.]',
    `O: Completed "${rec.activityTitle}" (${rec.taskCompleted ? 'task completed' : 'partial completion'}). Digital/in-session trials (${rec.trials}): ${rec.independentCorrect} unprompted in-game (${indPct}%), ${rec.prompted} prompted/assisted, ${rec.retried ?? 0} retried, ${rec.incorrect} incorrect, ${rec.skipped ?? 0} skipped (${totalSuccess}% with support). Clinician-rated assistance level: ${rec.assistanceLevel}. Cues used: ${rec.cuesUsed.length ? rec.cuesUsed.join(', ') : 'none recorded'}.${rec.avgResponseMs ? ` Avg response time: ${(rec.avgResponseMs / 1000).toFixed(1)}s.` : ''} Physical/real-world performance: [Clinician: document actual hands-on motor/ADL performance separately from screen play].${rec.observations ? ` Therapist note: ${rec.observations}` : ''}`,
    'A: [Clinician: interpret recorded performance relative to the child’s individualized goals. Automated tools do not assess clinical mastery, speech accuracy, or physical grasp.]',
    'P: [Clinician: document plan for next session, cue fading, or physical carryover.]',
    'Notice: Fictional demo data only — not a medical record, not HIPAA compliant.',
  ].join('\n');
}

interface StudioContextValue {
  patients: DemoPatient[];
  activePatient: DemoPatient;
  activePatientId: string;
  setActivePatientId: (id: string) => void;
  addPatient: (p: Omit<DemoPatient, 'id' | 'goals'>) => void;
  addGoal: (patientId: string, title: string, discipline: Discipline, masteryThreshold: number) => void;

  activePlan: SessionPlan;
  setActivePlan: (plan: SessionPlan, addToRecent?: boolean) => void;
  addActivityToPlan: (item: SessionActivityItem) => void;
  removePlanItem: (itemId: string) => void;
  movePlanItem: (itemId: string, dir: -1 | 1) => void;
  updatePlanItem: (itemId: string, patch: Partial<SessionActivityItem>) => void;
  togglePlanItemComplete: (itemId: string) => void;
  approveActivePlan: () => void;

  templates: SessionTemplate[];
  saveCurrentAsTemplate: (name: string) => void;
  loadTemplate: (tpl: SessionTemplate) => void;
  deleteTemplate: (id: string) => void;

  favoriteIds: string[];
  toggleFavorite: (id: string) => void;

  recentActivityIds: string[];
  recordRecentActivity: (id: string) => void;
  savedWorksheets: SavedWorksheetConfig[];
  saveWorksheetConfig: (cfg: Omit<SavedWorksheetConfig, 'id' | 'savedAt'>) => void;

  recentPlans: SessionPlan[];
  recordedSessions: RecordedTrialSession[];
  logTrialSession: (entry: Omit<RecordedTrialSession, 'id' | 'dateIso' | 'patientName' | 'patientId'> & { planItemId?: string }) => RecordedTrialSession;
  updateRecordedSession: (id: string, patch: Partial<RecordedTrialSession>) => void;

  stickersEarned: string[];
  awardSticker: (name: string) => void;

  mode: 'therapist' | 'child';
  setMode: (mode: 'therapist' | 'child') => void;

  launchingGame: LaunchGameTarget | null;
  launchGame: (target: LaunchGameTarget) => void;
  closeGame: () => void;

  resetDemoData: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed.patients?.length && parsed.activePlan?.items) return parsed;
      }
    } catch {
      /* ignore corrupt storage */
    }
    return createInitialState();
  });

  const [mode, setMode] = useState<'therapist' | 'child'>('therapist');
  const [launchingGame, setLaunchingGame] = useState<LaunchGameTarget | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore storage errors */
    }
  }, [state]);

  const activePatient = useMemo(
    () => state.patients.find((p) => p.id === state.activePatientId) ?? state.patients[0],
    [state.patients, state.activePatientId]
  );

  const setActivePatientId = (id: string) =>
    setState((s) => ({ ...s, activePatientId: id }));

  const addPatient = (p: Omit<DemoPatient, 'id' | 'goals'>) => {
    const newPat: DemoPatient = { ...p, id: `pat-${Date.now().toString(36)}`, goals: [] };
    setState((s) => ({
      ...s,
      patients: [...s.patients, newPat],
      activePatientId: newPat.id,
    }));
  };

  const addGoal = (patientId: string, title: string, discipline: Discipline, masteryThreshold: number) => {
    const newGoal: DemoGoal = {
      id: `g-${Date.now().toString(36)}`,
      title,
      discipline,
      masteryThreshold,
      avgAccuracy: 0,
      lastWorkedAt: null,
      active: true,
    };
    setState((s) => ({
      ...s,
      patients: s.patients.map((p) => (p.id === patientId ? { ...p, goals: [...p.goals, newGoal] } : p)),
    }));
  };

  const setActivePlan = (plan: SessionPlan, addToRecent = true) => {
    setState((s) => ({
      ...s,
      activePlan: { ...plan, updatedAt: new Date().toISOString() },
      recentPlans: addToRecent
        ? [plan, ...s.recentPlans.filter((rp) => rp.id !== plan.id)].slice(0, 8)
        : s.recentPlans,
    }));
  };

  const addActivityToPlan = (item: SessionActivityItem) => {
    setState((s) => {
      const items = [...s.activePlan.items, item];
      const durationMinutes = items.reduce((acc, a) => acc + a.minutes, 0);
      return {
        ...s,
        activePlan: { ...s.activePlan, items, durationMinutes, updatedAt: new Date().toISOString() },
      };
    });
  };

  const removePlanItem = (itemId: string) => {
    setState((s) => {
      const items = s.activePlan.items.filter((i) => i.id !== itemId);
      const durationMinutes = items.reduce((acc, a) => acc + a.minutes, 0);
      return {
        ...s,
        activePlan: { ...s.activePlan, items, durationMinutes, updatedAt: new Date().toISOString() },
      };
    });
  };

  const movePlanItem = (itemId: string, dir: -1 | 1) => {
    setState((s) => {
      const idx = s.activePlan.items.findIndex((i) => i.id === itemId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= s.activePlan.items.length) return s;
      const items = [...s.activePlan.items];
      [items[idx], items[target]] = [items[target], items[idx]];
      return { ...s, activePlan: { ...s.activePlan, items, updatedAt: new Date().toISOString() } };
    });
  };

  const updatePlanItem = (itemId: string, patch: Partial<SessionActivityItem>) => {
    setState((s) => {
      const items = s.activePlan.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i));
      const durationMinutes = items.reduce((acc, a) => acc + a.minutes, 0);
      return { ...s, activePlan: { ...s.activePlan, items, durationMinutes, updatedAt: new Date().toISOString() } };
    });
  };

  const togglePlanItemComplete = (itemId: string) => {
    setState((s) => ({
      ...s,
      activePlan: {
        ...s.activePlan,
        items: s.activePlan.items.map((i) => (i.id === itemId ? { ...i, completed: !i.completed } : i)),
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const approveActivePlan = () => {
    setState((s) => ({
      ...s,
      activePlan: { ...s.activePlan, approved: true, updatedAt: new Date().toISOString() },
    }));
  };

  const saveCurrentAsTemplate = (name: string) => {
    const trimmed = name.trim() || state.activePlan.title;
    const tpl: SessionTemplate = {
      id: `tpl-${Date.now().toString(36)}`,
      name: trimmed,
      discipline: state.activePlan.discipline,
      durationMinutes: state.activePlan.durationMinutes,
      plan: state.activePlan,
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({ ...s, templates: [tpl, ...s.templates].slice(0, 12) }));
  };

  const loadTemplate = (tpl: SessionTemplate) => {
    setActivePlan({
      ...tpl.plan,
      id: `plan-${Date.now().toString(36)}`,
      approved: false,
      items: tpl.plan.items.map((i) => ({ ...i, completed: false, recordedSummary: undefined })),
    });
  };

  const deleteTemplate = (id: string) =>
    setState((s) => ({ ...s, templates: s.templates.filter((t) => t.id !== id) }));

  const toggleFavorite = (id: string) => {
    setState((s) => ({
      ...s,
      favoriteIds: s.favoriteIds.includes(id)
        ? s.favoriteIds.filter((f) => f !== id)
        : [...s.favoriteIds, id],
    }));
  };

  const awardSticker = (name: string) => {
    setState((s) => (s.stickersEarned.includes(name) ? s : { ...s, stickersEarned: [...s.stickersEarned, name] }));
  };

  const logTrialSession: StudioContextValue['logTrialSession'] = (entry) => {
    const patient = state.patients.find((p) => p.id === state.activePatientId) ?? state.patients[0];
    const rec: RecordedTrialSession = {
      id: `rec-${Date.now().toString(36)}`,
      patientId: patient.id,
      patientName: `${patient.firstName} ${patient.lastInitial}.`,
      dateIso: new Date().toISOString(),
      discipline: entry.discipline,
      activityTitle: entry.activityTitle,
      gameId: entry.gameId,
      goalId: entry.goalId,
      goalLabel: entry.goalLabel,
      trials: entry.trials,
      independentCorrect: entry.independentCorrect,
      prompted: entry.prompted,
      incorrect: entry.incorrect,
      retried: entry.retried ?? 0,
      skipped: entry.skipped ?? 0,
      avgResponseMs: entry.avgResponseMs,
      assistanceLevel: entry.assistanceLevel,
      cuesUsed: entry.cuesUsed,
      taskCompleted: entry.taskCompleted,
      observations: entry.observations,
    };
    rec.soapDraft = buildSoapNoteDraft(rec);

    const scoredTrials = Math.max(0, rec.trials - (rec.skipped ?? 0));
    const sessionAcc = scoredTrials ? Math.round((rec.independentCorrect / scoredTrials) * 100) : 0;
    const targetGoalIds = scoredTrials > 0 ? selectTargetGoalIds(patient.goals, entry) : [];

    setState((s) => ({
      ...s,
      recordedSessions: [rec, ...s.recordedSessions].slice(0, 120),
      patients: s.patients.map((p) => {
        if (p.id !== patient.id) return p;
        return {
          ...p,
          goals: p.goals.map((g) => {
            if (targetGoalIds.includes(g.id)) {
              const nextAcc = g.avgAccuracy === 0 ? sessionAcc : Math.round(g.avgAccuracy * 0.65 + sessionAcc * 0.35);
              return { ...g, avgAccuracy: nextAcc, lastWorkedAt: rec.dateIso };
            }
            return g;
          }),
        };
      }),
      activePlan: entry.planItemId
        ? {
            ...s.activePlan,
            items: s.activePlan.items.map((item) =>
              item.id === entry.planItemId
                ? {
                    ...item,
                    completed: true,
                    recordedSummary: {
                      trials: rec.trials,
                      independent: rec.independentCorrect,
                      prompted: rec.prompted,
                      incorrect: rec.incorrect,
                      assistanceLevel: rec.assistanceLevel,
                    },
                  }
                : item
            ),
            updatedAt: new Date().toISOString(),
          }
        : s.activePlan,
      stickersEarned: rec.taskCompleted && !s.stickersEarned.includes(rec.activityTitle)
        ? [...s.stickersEarned, rec.activityTitle].slice(-16)
        : s.stickersEarned,
    }));
    return rec;
  };

  const updateRecordedSession = (id: string, patch: Partial<RecordedTrialSession>) => {
    setState((s) => ({
      ...s,
      recordedSessions: s.recordedSessions.map((r) => {
        if (r.id !== id) return r;
        const merged = { ...r, ...patch };
        if (!patch.soapDraft) {
          merged.soapDraft = buildSoapNoteDraft(merged);
        }
        return merged;
      }),
    }));
  };

  const recordRecentActivity = (id: string) => {
    setState((s) => ({
      ...s,
      recentActivityIds: [id, ...(s.recentActivityIds ?? []).filter((x) => x !== id)].slice(0, 10),
    }));
  };

  const saveWorksheetConfig = (cfg: Omit<SavedWorksheetConfig, 'id' | 'savedAt'>) => {
    const entry: SavedWorksheetConfig = {
      ...cfg,
      id: `sw-${Date.now().toString(36)}`,
      savedAt: new Date().toISOString(),
    };
    setState((s) => ({
      ...s,
      savedWorksheets: [entry, ...(s.savedWorksheets ?? [])].slice(0, 30),
    }));
  };

  const resetDemoData = () => {
    const fresh = createInitialState();
    setState(fresh);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <StudioContext.Provider
      value={{
        patients: state.patients,
        activePatient,
        activePatientId: activePatient.id,
        setActivePatientId,
        addPatient,
        addGoal,
        activePlan: state.activePlan,
        setActivePlan,
        addActivityToPlan,
        removePlanItem,
        movePlanItem,
        updatePlanItem,
        togglePlanItemComplete,
        approveActivePlan,
        templates: state.templates,
        saveCurrentAsTemplate,
        loadTemplate,
        deleteTemplate,
        favoriteIds: state.favoriteIds,
        toggleFavorite,
        recentActivityIds: state.recentActivityIds ?? [],
        recordRecentActivity,
        savedWorksheets: state.savedWorksheets ?? [],
        saveWorksheetConfig,
        recentPlans: state.recentPlans,
        recordedSessions: state.recordedSessions,
        logTrialSession,
        updateRecordedSession,
        stickersEarned: state.stickersEarned,
        awardSticker,
        mode,
        setMode,
        launchingGame,
        launchGame: (target) => {
          recordRecentActivity(target.config.gameId);
          setLaunchingGame(target);
        },
        closeGame: () => setLaunchingGame(null),
        resetDemoData,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used within StudioProvider');
  return ctx;
}
