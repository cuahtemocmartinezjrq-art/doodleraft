import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, Plus, Save, XCircle, Timer, ChevronLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { accuracy, DISCIPLINE_STYLES, type Goal, type Patient } from '@/lib/types';

interface Props {
  patientId: string;
  onDone: () => void;
}

interface GoalTally {
  goalId: string;
  attempts: number;
  correct: number;
}

export default function SessionRunner({ patientId, onDone }: Props) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [tallies, setTallies] = useState<GoalTally[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startTime = useRef(Date.now());

  useEffect(() => {
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }
    const client = supabase;
    (async () => {
      const [{ data: p }, { data: g }] = await Promise.all([
        client.from('patients').select('*').eq('id', patientId).maybeSingle(),
        client.from('goals').select('*').eq('patient_id', patientId).eq('active', true).order('created_at'),
      ]);
      if (p) setPatient(p as Patient);
      if (g) setGoals(g as Goal[]);
    })();
  }, [patientId]);

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startTime.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const toggle = (goalId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(goalId)) next.delete(goalId);
      else next.add(goalId);
      return next;
    });
    setTallies((prev) =>
      selected.has(goalId)
        ? prev.filter((t) => t.goalId !== goalId)
        : [...prev, { goalId, attempts: 0, correct: 0 }]
    );
  };

  const bump = (goalId: string, field: 'attempts' | 'correct', delta: number) => {
    setTallies((prev) =>
      prev.map((t) => {
        if (t.goalId !== goalId) return t;
        if (field === 'attempts') {
          const attempts = Math.max(0, t.attempts + delta);
          return { ...t, attempts, correct: Math.min(t.correct, attempts) };
        }
        return { ...t, correct: Math.min(Math.max(0, t.correct + delta), t.attempts) };
      })
    );
  };

  const totalAttempts = useMemo(() => tallies.reduce((s, t) => s + t.attempts, 0), [tallies]);
  const totalCorrect = useMemo(() => tallies.reduce((s, t) => s + t.correct, 0), [tallies]);

  const save = async () => {
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { data: session, error: sErr } = await supabase
        .from('sessions')
        .insert({
          patient_id: patientId,
          discipline: goals.find((g) => selected.has(g.id))?.discipline ?? patient?.disciplines[0] ?? 'OT',
          visit_type: patient?.visit_type ?? 'clinic',
          attempts: totalAttempts,
          correct: totalCorrect,
          note,
          ended_at: new Date().toISOString(),
        })
        .select()
        .maybeSingle();
      if (sErr) throw sErr;

      const rows = tallies
        .filter((t) => t.attempts > 0)
        .map((t) => ({ session_id: (session as { id: string }).id, goal_id: t.goalId, attempts: t.attempts, correct: t.correct }));
      if (rows.length > 0) {
        const { error: sgErr } = await supabase.from('session_goals').insert(rows);
        if (sgErr) throw sgErr;

        for (const t of tallies.filter((t) => t.attempts > 0)) {
          const goal = goals.find((g) => g.id === t.goalId)!;
          const existing = goal.avg_accuracy;
          const blended = existing === 0 ? accuracy(t.attempts, t.correct) : Math.round(existing * 0.6 + accuracy(t.attempts, t.correct) * 0.4);
          await supabase
            .from('goals')
            .update({ avg_accuracy: blended, last_worked_at: new Date().toISOString() })
            .eq('id', t.goalId);
        }
      }
      setSaved(true);
      setTimeout(onDone, 1400);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the session');
      setSaving(false);
    }
  };

  if (!patient) {
    return <div className="card p-6 animate-pulse h-40" />;
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  if (saved) {
    return (
      <div className="min-h-screen grid place-items-center bg-river-50">
        <div className="text-center">
          <span className="w-16 h-16 rounded-full bg-river-600 text-white grid place-items-center mx-auto">
            <Check className="w-8 h-8" />
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-river-900">Session saved</h2>
          <p className="text-stone-500 mt-1">Great work today.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-river-50 to-stone-50">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button onClick={onDone} className="btn-ghost !px-2.5">
            <ChevronLeft className="w-4 h-4" /> Exit
          </button>
          <div className="font-extrabold text-stone-900">
            {patient.first_name} {patient.last_initial}.
            <span className="text-stone-400 font-bold"> · session in progress</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-stone-500 tabular-nums">
            <Timer className="w-4 h-4" /> {mm}:{ss}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {goals.length === 0 ? (
          <div className="card p-6 text-center text-stone-500">
            This patient has no active goals yet. Add goals from the Caseload tab, then start a session.
          </div>
        ) : (
          <>
            <section>
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-500 mb-3">
                Pick the goals you are working on
              </h2>
              <div className="flex flex-wrap gap-2">
                {goals.map((g) => {
                  const on = selected.has(g.id);
                  return (
                    <button
                      key={g.id}
                      onClick={() => toggle(g.id)}
                      className={`badge !text-xs !px-3 !py-1.5 border transition-all ${
                        on
                          ? 'bg-river-600 text-white border-river-600 shadow-sm'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-river-300'
                      }`}
                    >
                      {on && <Check className="w-3 h-3" />}
                      {g.title}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-4">
              {tallies.map((t) => {
                const goal = goals.find((g) => g.id === t.goalId)!;
                const acc = accuracy(t.attempts, t.correct);
                return (
                  <div key={t.goalId} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-stone-900">{goal.title}</h3>
                        <p className="text-xs text-stone-400 font-semibold mt-0.5">
                          mastery at {goal.mastery_threshold}%
                        </p>
                      </div>
                      <span className={`badge ${DISCIPLINE_STYLES[goal.discipline].chip}`}>{goal.discipline}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <Counter label="Attempts" value={t.attempts} color="stone" onBump={(d) => bump(t.goalId, 'attempts', d)} />
                      <Counter label="Correct" value={t.correct} color="river" onBump={(d) => bump(t.goalId, 'correct', d)} />
                      <div className="ml-auto text-right">
                        <div className={`text-2xl font-extrabold tabular-nums ${acc >= goal.mastery_threshold ? 'text-river-600' : 'text-stone-400'}`}>
                          {acc}%
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wide text-stone-400">accuracy</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        <section className="card p-5">
          <label className="label" htmlFor="session-note">Session note</label>
          <textarea
            id="session-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="What went well, what needed support, ideas for next time…"
            className="input resize-none"
          />
          <div className="flex items-center justify-between mt-4 gap-3 flex-wrap">
            <div className="text-sm font-bold text-stone-500">
              {totalCorrect}/{totalAttempts} trials correct
              {totalAttempts > 0 && (
                <span className="text-river-600 ml-2">{accuracy(totalAttempts, totalCorrect)}% overall</span>
              )}
            </div>
            <button onClick={save} disabled={saving} className="btn-primary">
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving…' : 'End & save session'}
            </button>
          </div>
          {error && (
            <p className="mt-3 text-sm font-bold text-coral-700 flex items-center gap-1.5">
              <XCircle className="w-4 h-4" /> {error}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

function Counter({ label, value, color, onBump }: { label: string; value: number; color: 'stone' | 'river'; onBump: (d: number) => void }) {
  const bump = (d: number) => onBump(d);
  return (
    <div className="flex items-center gap-2 rounded-xl bg-stone-50 border border-stone-200 pl-3 pr-1.5 py-1.5">
      <div className="text-center w-14">
        <div className="text-lg font-extrabold tabular-nums text-stone-800 leading-none">{value}</div>
        <div className="text-[10px] font-bold uppercase tracking-wide text-stone-400">{label}</div>
      </div>
      <div className="flex flex-col gap-0.5">
        <button
          onClick={() => bump(1)}
          aria-label={`Increase ${label}`}
          className={`w-7 h-7 rounded-lg grid place-items-center text-white transition-transform active:scale-90 ${color === 'river' ? 'bg-river-600 hover:bg-river-700' : 'bg-stone-600 hover:bg-stone-700'}`}
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => bump(-1)}
          aria-label={`Decrease ${label}`}
          className="w-7 h-7 rounded-lg grid place-items-center bg-stone-200 text-stone-600 hover:bg-stone-300 transition-transform active:scale-90"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
