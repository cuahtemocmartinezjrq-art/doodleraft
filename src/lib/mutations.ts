import type { Patient, PatientWithGoals, Goal } from '@/lib/types';
import { supabase, supabaseConfigError } from '@/lib/supabase';

function requireClient() {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  }
  return supabase;
}

export async function addPatient(input: {
  first_name: string;
  last_initial: string;
  age_years: number;
  disciplines: Patient['disciplines'];
  visit_type: string;
  weekly_visits: number;
  focus_note: string;
}): Promise<PatientWithGoals> {
  const { data, error } = await requireClient().from('patients').insert(input).select().maybeSingle();
  if (error) throw error;
  return { ...(data as Patient), goals: [] };
}

export async function addGoal(
  patientId: string,
  title: string,
  discipline: Goal['discipline'],
  mastery_threshold: number
): Promise<Goal> {
  const { data, error } = await requireClient()
    .from('goals')
    .insert({ patient_id: patientId, title, discipline, mastery_threshold })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data as Goal;
}

export async function archiveGoal(goalId: string) {
  const { error } = await requireClient().from('goals').update({ active: false }).eq('id', goalId);
  if (error) throw error;
}
