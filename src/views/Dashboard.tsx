import { Play, Sparkles, Plus, CalendarClock, Target, ArrowRight } from 'lucide-react';
import { useCaseload, useSessions } from '@/lib/hooks';
import { DISCIPLINE_STYLES, accuracy, sinceLabel, type Discipline } from '@/lib/types';

interface Props {
  launchSession: (patientId: string) => void;
  goView: (v: 'patients' | 'library' | 'progress' | 'printables') => void;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard({ launchSession, goView }: Props) {
  const { patients, loading, error } = useCaseload();
  const { sessions } = useSessions();

  const active = patients.filter((p) => p.active);
  const activeGoals = patients.flatMap((p) => p.goals).filter((g) => g.active);
  const nearMastery = activeGoals.filter((g) => g.avg_accuracy >= g.mastery_threshold - 15);
  const notSeen = activeGoals.filter((g) => !g.last_worked_at || new Date(g.last_worked_at).getTime() < Date.now() - 6 * 86_400_000);
  const todaySessions = sessions.filter((s) => new Date(s.started_at).toDateString() === new Date().toDateString());

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 bg-stone-200 rounded-xl animate-pulse" />
        <div className="h-40 bg-stone-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6 border-coral-300 bg-coral-100/50 text-coral-700 font-semibold">
        Could not reach the clinic database. {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-extrabold text-stone-900">{greeting()}</h1>
        <p className="text-stone-500 mt-1">
          Ready for calm, goal-directed sessions. {active.length} kids on the caseload,{' '}
          {todaySessions.length} sessions documented today.
        </p>
      </section>

      {active.length === 0 ? (
        <section className="card p-8 text-center">
          <Sparkles className="w-10 h-10 text-sun-400 mx-auto" />
          <h2 className="mt-3 text-xl font-extrabold text-stone-900">Welcome aboard</h2>
          <p className="text-stone-500 mt-1 max-w-md mx-auto">
            Add your first patient, drop in a goal or two, and DoodleRaft will start tracking
            trials, accuracy, and mastery for you.
          </p>
          <button onClick={() => goView('patients')} className="btn-primary mt-5 mx-auto">
            <Plus className="w-4 h-4" /> Add your first patient
          </button>
        </section>
      ) : (
        <section>
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-500 mb-3">
            Start a session
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((p) => {
              const goals = p.goals.filter((g) => g.active);
              return (
                <button
                  key={p.id}
                  onClick={() => launchSession(p.id)}
                  className="card p-4 text-left group hover:border-river-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-extrabold text-stone-900">
                      {p.first_name} {p.last_initial}.
                      <span className="text-stone-400 font-bold text-sm"> · {p.age_years}y</span>
                    </div>
                    <span className="p-1.5 rounded-lg bg-river-50 text-river-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.disciplines.map((d: Discipline) => (
                      <span key={d} className={`badge ${DISCIPLINE_STYLES[d].chip}`}>{d}</span>
                    ))}
                  </div>
                  <p className="text-xs text-stone-400 mt-2.5 font-semibold">
                    {goals.length} active {goals.length === 1 ? 'goal' : 'goals'} · last seen {sinceLabel(p.updated_at)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-extrabold text-stone-900">
            <Sparkles className="w-4 h-4 text-sun-500" /> Recommended today
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {nearMastery.slice(0, 3).map((g) => {
              const p = patients.find((x) => x.goals.some((xg) => xg.id === g.id));
              return (
                <li key={g.id} className="flex items-center gap-2 text-stone-600">
                  <Target className="w-3.5 h-3.5 text-river-500 shrink-0" />
                  <span className="truncate">
                    <b className="text-stone-800">{p?.first_name}</b> · {g.title}
                  </span>
                  <span className="badge bg-river-100 text-river-700 ml-auto shrink-0">
                    {g.avg_accuracy}% / {g.mastery_threshold}%
                  </span>
                </li>
              );
            })}
            {notSeen.slice(0, 2).map((g) => {
              const p = patients.find((x) => x.goals.some((xg) => xg.id === g.id));
              return (
                <li key={g.id} className="flex items-center gap-2 text-stone-600">
                  <CalendarClock className="w-3.5 h-3.5 text-coral-500 shrink-0" />
                  <span className="truncate">
                    <b className="text-stone-800">{p?.first_name}</b> · {g.title}
                  </span>
                  <span className="badge bg-coral-100 text-coral-700 ml-auto shrink-0">
                    idle {sinceLabel(g.last_worked_at)}
                  </span>
                </li>
              );
            })}
            {nearMastery.length === 0 && notSeen.length === 0 && (
              <li className="text-stone-400">Nothing needs attention right now.</li>
            )}
          </ul>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-stone-900">Recent sessions</h3>
            <button onClick={() => goView('progress')} className="text-xs font-bold text-river-600 hover:text-river-700 flex items-center gap-1">
              All progress <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {sessions.slice(0, 4).map((s) => {
              const p = patients.find((x) => x.id === s.patient_id);
              const acc = accuracy(s.attempts, s.correct);
              return (
                <li key={s.id} className="flex items-center gap-2 text-stone-600">
                  <span className={`badge ${DISCIPLINE_STYLES[s.discipline as Discipline]?.chip ?? 'bg-stone-100'}`}>
                    {s.discipline}
                  </span>
                  <span className="truncate">
                    <b className="text-stone-800">{p?.first_name ?? 'Unknown'}</b> ·{' '}
                    {s.correct}/{s.attempts} trials
                  </span>
                  <span className={`ml-auto font-bold shrink-0 ${acc >= 80 ? 'text-river-600' : acc >= 50 ? 'text-sun-600' : 'text-stone-400'}`}>
                    {acc}%
                  </span>
                </li>
              );
            })}
            {sessions.length === 0 && <li className="text-stone-400">No sessions yet — start one above.</li>}
          </ul>
        </div>
      </section>
    </div>
  );
}
