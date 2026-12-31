import { useState } from 'react';
import { Plus, UserRound, Target, X, Archive } from 'lucide-react';
import { useCaseload } from '@/lib/hooks';
import { addPatient, addGoal, archiveGoal } from '@/lib/mutations';
import { DISCIPLINE_STYLES, sinceLabel, type Discipline } from '@/lib/types';
import { Play } from 'lucide-react';

interface Props {
  launchSession: (patientId: string) => void;
}

const DISCIPLINES: Discipline[] = ['OT', 'SLP', 'PT', 'ABA'];

export default function Patients({ launchSession }: Props) {
  const { patients, loading, error, reload } = useCaseload();
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    first_name: '',
    last_initial: '',
    age_years: 6,
    disciplines: [] as Discipline[],
    visit_type: 'clinic',
    weekly_visits: 2,
    focus_note: '',
  });
  const [goalForm, setGoalForm] = useState<{ patientId: string; title: string; discipline: Discipline; threshold: number } | null>(null);

  const submit = async () => {
    if (!form.first_name.trim()) {
      setFormError('First name is required');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await addPatient({ ...form, first_name: form.first_name.trim(), last_initial: form.last_initial.trim().slice(0, 1) });
      setShowAdd(false);
      setForm({ first_name: '', last_initial: '', age_years: 6, disciplines: [], visit_type: 'clinic', weekly_visits: 2, focus_note: '' });
      reload();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const submitGoal = async () => {
    if (!goalForm || !goalForm.title.trim()) return;
    setSaving(true);
    try {
      await addGoal(goalForm.patientId, goalForm.title.trim(), goalForm.discipline, goalForm.threshold);
      setGoalForm(null);
      reload();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save goal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900">Caseload</h1>
          <p className="text-stone-500 mt-1">Every kid, every goal, one calm view.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add patient
        </button>
      </div>

      {loading && <div className="card h-48 animate-pulse" />}
      {error && <div className="card p-5 text-coral-700 font-bold border-coral-300">Could not load: {error}</div>}

      {!loading && !error && patients.length === 0 && (
        <div className="card p-8 text-center text-stone-500">
          <UserRound className="w-8 h-8 mx-auto text-stone-300" />
          <p className="mt-2 font-semibold">No patients yet. Add one to get started.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {patients.map((p) => {
          const open = expanded === p.id;
          const activeGoals = p.goals.filter((g) => g.active);
          return (
            <div key={p.id} className={`card p-5 transition-all ${open ? 'sm:col-span-2 ring-1 ring-river-300' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-river-100 text-river-700 grid place-items-center font-extrabold text-lg">
                    {p.first_name[0]}
                    {p.last_initial}
                  </span>
                  <div>
                    <h3 className="font-extrabold text-stone-900">
                      {p.first_name} {p.last_initial}.
                      <span className="text-stone-400 font-bold text-sm ml-1">{p.age_years}y</span>
                    </h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {p.disciplines.map((d) => (
                        <span key={d} className={`badge ${DISCIPLINE_STYLES[d].chip}`}>{d}</span>
                      ))}
                      <span className="badge bg-stone-100 text-stone-500">{p.visit_type}</span>
                      <span className="badge bg-stone-100 text-stone-500">{p.weekly_visits}x/week</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => launchSession(p.id)}
                    aria-label={`Start session with ${p.first_name}`}
                    className="w-9 h-9 rounded-lg bg-river-600 text-white grid place-items-center hover:bg-river-700 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setExpanded(open ? null : p.id)}
                    aria-label={open ? 'Collapse' : 'Manage goals'}
                    className="w-9 h-9 rounded-lg bg-stone-100 text-stone-500 grid place-items-center hover:bg-stone-200 transition-colors"
                  >
                    {open ? <X className="w-4 h-4" /> : <Target className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {p.focus_note && <p className="text-sm text-stone-500 mt-3">{p.focus_note}</p>}

              {open && (
                <div className="mt-5 border-t border-stone-100 pt-4 space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wide text-stone-500">Goals</h4>
                  <ul className="space-y-2">
                    {activeGoals.map((g) => (
                      <li key={g.id} className="flex items-center gap-2 rounded-xl bg-stone-50 border border-stone-100 px-3.5 py-2.5">
                        <span className={`badge ${DISCIPLINE_STYLES[g.discipline].chip}`}>{g.discipline}</span>
                        <span className="text-sm font-semibold text-stone-700 truncate">{g.title}</span>
                        <span className="ml-auto text-xs font-bold text-stone-400 shrink-0">
                          {g.avg_accuracy}% / {g.mastery_threshold}% · {sinceLabel(g.last_worked_at)}
                        </span>
                        <button
                          onClick={async () => { await archiveGoal(g.id); reload(); }}
                          aria-label={`Archive goal ${g.title}`}
                          className="text-stone-300 hover:text-coral-600 transition-colors shrink-0"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                    {activeGoals.length === 0 && <li className="text-sm text-stone-400">No active goals.</li>}
                  </ul>
                  <button
                    onClick={() => setGoalForm({ patientId: p.id, title: '', discipline: p.disciplines[0] ?? 'OT', threshold: 80 })}
                    className="btn-secondary"
                  >
                    <Plus className="w-4 h-4" /> Add goal
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAdd && (
        <Modal title="Add patient" onClose={() => setShowAdd(false)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-first">First name</label>
              <input id="p-first" className="input" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="p-last">Last initial</label>
              <input id="p-last" className="input" maxLength={1} value={form.last_initial} onChange={(e) => setForm({ ...form, last_initial: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="p-age">Age (years)</label>
              <input id="p-age" type="number" min={0} max={22} className="input" value={form.age_years} onChange={(e) => setForm({ ...form, age_years: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label" htmlFor="p-visits">Visits per week</label>
              <input id="p-visits" type="number" min={1} max={7} className="input" value={form.weekly_visits} onChange={(e) => setForm({ ...form, weekly_visits: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label" htmlFor="p-type">Visit type</label>
              <select id="p-type" className="input" value={form.visit_type} onChange={(e) => setForm({ ...form, visit_type: e.target.value })}>
                <option value="clinic">Clinic</option>
                <option value="school">School-based</option>
                <option value="telehealth">Telehealth</option>
                <option value="home">Home health</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <span className="label">Disciplines</span>
              <div className="flex flex-wrap gap-2">
                {DISCIPLINES.map((d) => {
                  const on = form.disciplines.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          disciplines: on ? form.disciplines.filter((x) => x !== d) : [...form.disciplines, d],
                        })
                      }
                      className={`badge !px-3 !py-1.5 border transition-all ${on ? DISCIPLINE_STYLES[d].chip + ' border-transparent' : 'bg-white text-stone-400 border-stone-200'}`}
                    >
                      {DISCIPLINE_STYLES[d].label} ({d})
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="p-note">Focus note</label>
              <textarea id="p-note" rows={2} className="input resize-none" value={form.focus_note} onChange={(e) => setForm({ ...form, focus_note: e.target.value })} placeholder="Sensory needs, reinforcers, anything the team should know…" />
            </div>
          </div>
          {formError && <p className="mt-3 text-sm font-bold text-coral-700">{formError}</p>}
          <div className="flex justify-end gap-2 mt-5">
            <button onClick={() => setShowAdd(false)} className="btn-ghost">Cancel</button>
            <button onClick={submit} disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Save patient'}
            </button>
          </div>
        </Modal>
      )}

      {goalForm && (
        <Modal title="Add goal" onClose={() => setGoalForm(null)}>
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="g-title">Goal</label>
              <input id="g-title" className="input" value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="e.g. Requests help with a phrase, 4 of 5 opportunities" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="g-disc">Discipline</label>
                <select id="g-disc" className="input" value={goalForm.discipline} onChange={(e) => setGoalForm({ ...goalForm, discipline: e.target.value as Discipline })}>
                  {DISCIPLINES.map((d) => <option key={d} value={d}>{DISCIPLINE_STYLES[d].label}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="g-thresh">Mastery %</label>
                <input id="g-thresh" type="number" min={50} max={100} className="input" value={goalForm.threshold} onChange={(e) => setGoalForm({ ...goalForm, threshold: Number(e.target.value) })} />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-5">
            <button onClick={() => setGoalForm(null)} className="btn-ghost">Cancel</button>
            <button onClick={submitGoal} disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Save goal'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-stone-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-lg p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-extrabold text-stone-900">{title}</h2>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600"><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
