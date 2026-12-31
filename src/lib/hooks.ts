import { useEffect, useState } from 'react';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import type { Patient, PatientWithGoals, Goal, Session, Activity } from '@/lib/types';

export function useCaseload() {
  const [patients, setPatients] = useState<PatientWithGoals[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    if (!supabase) {
      setError(supabaseConfigError ?? 'Database not configured.');
      setLoading(false);
      return;
    }
    const client = supabase;
    (async () => {
      const [{ data: patientRows, error: pErr }, { data: goalRows, error: gErr }] = await Promise.all([
        client.from('patients').select('*').order('first_name'),
        client.from('goals').select('*').order('created_at'),
      ]);
      if (cancelled) return;
      if (pErr || gErr) {
        setError(pErr?.message ?? gErr?.message ?? 'Could not load caseload');
        setLoading(false);
        return;
      }
      const goals = (goalRows ?? []) as Goal[];
      setPatients(
        ((patientRows ?? []) as Patient[]).map((p) => ({
          ...p,
          goals: goals.filter((g) => g.patient_id === p.id),
        }))
      );
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { patients, loading, error, reload: () => setTick((t) => t + 1) };
}

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!supabase) {
      setLoading(false);
      return;
    }
    const client = supabase;
    (async () => {
      const { data, error } = await client
        .from('sessions')
        .select('*')
        .order('started_at', { ascending: false })
        .limit(200);
      if (!cancelled && !error) setSessions((data ?? []) as Session[]);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { sessions, loading };
}

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!supabase) {
      setLoading(false);
      return;
    }
    const client = supabase;
    (async () => {
      const { data, error } = await client.from('activities').select('*').order('discipline');
      if (!cancelled && !error) setActivities((data ?? []) as Activity[]);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { activities, loading };
}
