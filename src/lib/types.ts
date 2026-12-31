export type Discipline = 'OT' | 'SLP' | 'PT' | 'ABA';

export interface Patient {
  id: string;
  first_name: string;
  last_initial: string;
  age_years: number;
  disciplines: Discipline[];
  visit_type: string;
  weekly_visits: number;
  focus_note: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  patient_id: string;
  title: string;
  discipline: Discipline;
  mastery_threshold: number;
  avg_accuracy: number;
  last_worked_at: string | null;
  active: boolean;
  created_at: string;
}

export interface Activity {
  id: string;
  title: string;
  discipline: Discipline;
  target_skill: string;
  minutes: number;
  materials: string;
  description: string;
  is_home_program: boolean;
  created_at: string;
}

export interface Session {
  id: string;
  patient_id: string;
  discipline: Discipline;
  visit_type: string;
  attempts: number;
  correct: number;
  note: string;
  started_at: string;
  ended_at: string | null;
}

export interface SessionGoal {
  id: string;
  session_id: string;
  goal_id: string;
  attempts: number;
  correct: number;
  created_at: string;
}

export interface PatientWithGoals extends Patient {
  goals: Goal[];
}

export const DISCIPLINE_STYLES: Record<Discipline, { chip: string; dot: string; label: string }> = {
  OT: { chip: 'bg-coral-100 text-coral-700', dot: 'bg-coral-500', label: 'Occupational Therapy' },
  SLP: { chip: 'bg-sky-100 text-sky-600', dot: 'bg-sky-500', label: 'Speech & Language' },
  PT: { chip: 'bg-sun-100 text-sun-600', dot: 'bg-sun-400', label: 'Physical Therapy' },
  ABA: { chip: 'bg-river-100 text-river-700', dot: 'bg-river-500', label: 'Behavior Analysis' },
};

export function accuracy(attempts: number, correct: number): number {
  if (attempts === 0) return 0;
  return Math.round((correct / attempts) * 100);
}

export function sinceLabel(iso: string | null): string {
  if (!iso) return 'never';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return weeks < 5 ? `${weeks}w ago` : `${Math.floor(days / 30)}mo ago`;
}
