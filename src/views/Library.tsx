import { useState } from 'react';
import { Clock, Home, Wrench, Search } from 'lucide-react';
import { useActivities } from '@/lib/hooks';
import { DISCIPLINE_STYLES, type Discipline } from '@/lib/types';

const FILTERS: Array<Discipline | 'All' | 'Home'> = ['All', 'OT', 'SLP', 'PT', 'ABA', 'Home'];

export default function Library() {
  const { activities, loading } = useActivities();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [query, setQuery] = useState('');

  const visible = activities.filter((a) => {
    if (filter === 'Home' && !a.is_home_program) return false;
    if (filter !== 'All' && filter !== 'Home' && a.discipline !== filter) return false;
    if (query && !(a.title + a.target_skill + a.description).toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-stone-900">Activity Library</h1>
        <p className="text-stone-500 mt-1">Goal-directed games and calm home-program resources.</p>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex gap-1 bg-stone-100 rounded-xl p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-bold transition-all ${
                filter === f ? 'bg-white text-river-700 shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {f === 'Home' ? 'Home program' : f}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input !pl-9"
            placeholder="Search skills or materials…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search activities"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-44 animate-pulse" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="card p-8 text-center text-stone-500 font-semibold">
          No activities match that filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((a) => (
            <article key={a.id} className="card p-5 flex flex-col hover:shadow-md hover:border-river-200 transition-all">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`badge ${DISCIPLINE_STYLES[a.discipline].chip}`}>{a.discipline}</span>
                {a.is_home_program && (
                  <span className="badge bg-sun-100 text-sun-600"><Home className="w-3 h-3" /> home</span>
                )}
                <span className="badge bg-stone-100 text-stone-500 ml-auto">
                  <Clock className="w-3 h-3" /> {a.minutes} min
                </span>
              </div>
              <h3 className="font-extrabold text-stone-900 mt-3">{a.title}</h3>
              <p className="text-xs font-bold text-river-600 mt-0.5">{a.target_skill}</p>
              <p className="text-sm text-stone-500 mt-2 leading-relaxed flex-1">{a.description}</p>
              <p className="flex items-center gap-1.5 text-xs text-stone-400 font-semibold mt-3 pt-3 border-t border-stone-100">
                <Wrench className="w-3.5 h-3.5" /> {a.materials}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
