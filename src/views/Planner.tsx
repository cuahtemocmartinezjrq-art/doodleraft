/* Section 5: Session Planner
 * Shares the exact same SessionPlan structure as AI Copilot, Game Library,
 * Worksheet Library, Child Mode, and Progress Tracking. */

import { useState } from 'react';
import {
  ArrowUp, ArrowDown, Trash2, Play, Printer, Compass, Save,
  CheckCircle2, Plus, Sparkles, Clock, BookmarkCheck,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { GAME_CATALOG } from '@/lib/gameCatalog';
import { createDefaultGameConfig } from '@/lib/goalToPlay';
import { WORKSHEETS } from '@/lib/worksheets';
import type { StudioView } from '@/views/Studio';

export default function Planner({ goView }: { goView: (v: StudioView) => void }) {
  const {
    activePlan, activePatient, addActivityToPlan, removePlanItem,
    movePlanItem, updatePlanItem, togglePlanItemComplete, approveActivePlan,
    templates, saveCurrentAsTemplate, loadTemplate, deleteTemplate,
    launchGame, setMode,
  } = useStudio();

  const [tplName, setTplName] = useState('');
  const [addingKind, setAddingKind] = useState<'none' | 'game' | 'physical'>('none');
  const [physTitle, setPhysTitle] = useState('');
  const [physMinutes, setPhysMinutes] = useState(6);

  const printPack = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const rows = activePlan.items
      .map(
        (it, idx) =>
          `<tr><td>${idx + 1}. ${esc(it.title)}</td><td>${it.type}</td><td>${it.discipline}</td><td>${it.minutes} min</td><td>${esc(it.measurableCriteria)}</td></tr>`
      )
      .join('');
    win.document.write(
      `<!doctype html><html><head><title>${esc(activePlan.title)}</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#183F3B}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5d1;padding:8px;text-align:left;font-size:13px}th{background:#F8F6EF}.muted{color:#5a706c;font-size:12px}</style></head><body><h1>${esc(activePlan.title)}</h1><p class="muted">${esc(activePlan.summary)} · Fictional learner: ${esc(activePatient.firstName)} ${esc(activePatient.lastInitial)}.</p><h3>Objectives</h3><ul>${activePlan.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul><table><tr><th>Activity</th><th>Type</th><th>Discipline</th><th>Time</th><th>Measurable Criteria</th></tr>${rows}</table><h3>Caregiver Carryover</h3><ul>${activePlan.caregiverCarryover.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><p class="muted">Draft for licensed clinician review — demo data only, not HIPAA compliant.</p></body></html>`
    );
    win.document.close();
    win.print();
  };

  const launchAdventure = () => {
    const games = activePlan.items.filter((i) => i.type === 'game' && i.gameConfig);
    if (!games.length) {
      setMode('child');
      return;
    }
    launchGame({
      config: games[0].gameConfig!,
      planItemId: games[0].id,
      returnTo: 'child',
      adventureQueue: games,
      adventureIndex: 0,
    });
  };

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <span className="badge bg-mint-100 text-forest-800 mb-1">
            {activePlan.approved ? 'Clinician Approved' : 'Draft — ready for review'}
          </span>
          <h1 className="font-display font-black text-3xl text-forest-800">{activePlan.title}</h1>
          <p className="text-forest-500 text-sm mt-1">{activePlan.summary}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => goView('copilot')} className="btn-secondary text-sm">
            <Sparkles className="w-4 h-4" /> Edit with AI
          </button>
          <button onClick={printPack} className="btn-secondary text-sm">
            <Printer className="w-4 h-4" /> Print Plan
          </button>
          <button onClick={launchAdventure} className="btn-mint text-sm">
            <Compass className="w-4 h-4" /> Launch Adventure
          </button>
        </div>
      </div>

      {/* Add activity quick bar */}
      <div className="card p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setAddingKind(addingKind === 'game' ? 'none' : 'game')} className="chip">
            <Plus className="w-3.5 h-3.5" /> Add Game
          </button>
          <button onClick={() => setAddingKind(addingKind === 'physical' ? 'none' : 'physical')} className="chip">
            <Plus className="w-3.5 h-3.5" /> Add Physical Activity
          </button>
          <button onClick={() => goView('printables')} className="chip">
            <Plus className="w-3.5 h-3.5" /> Add Printable
          </button>
        </div>
        <div className="flex items-center gap-2">
          {!activePlan.approved && (
            <button onClick={approveActivePlan} className="btn-primary !py-1.5 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" /> Approve Plan
            </button>
          )}
          <span className="badge bg-cream-200 text-forest-700 py-1.5 px-3">
            <Clock className="w-3.5 h-3.5" /> {activePlan.durationMinutes} min total
          </span>
        </div>
      </div>

      {addingKind === 'game' && (
        <div className="card p-4 flex flex-wrap gap-2">
          {GAME_CATALOG.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                addActivityToPlan({
                  id: `act-${Date.now().toString(36)}`,
                  type: 'game',
                  title: g.title,
                  titleEs: g.titleEs,
                  discipline: g.disciplines[0],
                  goalLabel: g.skills[0],
                  minutes: 8,
                  materials: ['iPad / touchscreen'],
                  instructions: [`Launch ${g.title}.`],
                  cueingOptions: ['Visual hint', 'Verbal prompt'],
                  simplifyTip: 'Switch to Easy.',
                  challengeTip: 'Switch to Challenge.',
                  measurableCriteria: g.measurableCriteria,
                  gameConfig: createDefaultGameConfig(g, { theme: activePlan.theme, difficulty: activePlan.difficulty, language: activePlan.language }),
                });
                setAddingKind('none');
              }}
              className="chip"
            >
              🎮 {g.title}
            </button>
          ))}
        </div>
      )}

      {addingKind === 'physical' && (
        <div className="card p-4 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="label">Physical Activity Title</label>
            <input className="input" placeholder="e.g., Hands-on shoelace tying" value={physTitle} onChange={(e) => setPhysTitle(e.target.value)} />
          </div>
          <div className="w-28">
            <label className="label">Minutes</label>
            <input type="number" min={2} max={45} className="input" value={physMinutes} onChange={(e) => setPhysMinutes(Number(e.target.value))} />
          </div>
          <button
            onClick={() => {
              if (!physTitle.trim()) return;
              addActivityToPlan({
                id: `act-${Date.now().toString(36)}`,
                type: 'physical',
                title: physTitle.trim(),
                titleEs: physTitle.trim(),
                discipline: 'OT',
                goalLabel: 'Hands-On Practice',
                minutes: physMinutes,
                materials: ['Physical materials'],
                instructions: ['Facilitate hands-on practice with clinician-selected cueing.'],
                cueingOptions: ['Demonstration', 'Verbal cue'],
                simplifyTip: 'Reduce step count.',
                challengeTip: 'Fade cues.',
                measurableCriteria: 'Clinician documents independent vs. assisted trials.',
              });
              setPhysTitle('');
              setAddingKind('none');
            }}
            className="btn-primary"
          >
            Add
          </button>
        </div>
      )}

      {/* Activity list */}
      <div className="space-y-3">
        {activePlan.items.map((item, idx) => (
          <div key={item.id} className={`card p-5 transition ${item.completed ? 'border-mint-400 bg-mint-50/40' : ''}`}>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3 flex-1 min-w-[220px]">
                <button
                  onClick={() => togglePlanItemComplete(item.id)}
                  aria-label="Toggle completed"
                  className={`mt-0.5 w-7 h-7 rounded-full border-2 grid place-items-center shrink-0 transition ${
                    item.completed ? 'bg-mint-400 border-forest-700 text-forest-900' : 'border-cream-300 bg-white'
                  }`}
                >
                  {item.completed && <CheckCircle2 className="w-4 h-4" />}
                </button>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="badge bg-cream-200 text-forest-700 text-[10px]">#{idx + 1} · {item.type}</span>
                    <span className="badge bg-forest-700 text-cream-50 text-[10px]">{item.discipline}</span>
                    <h3 className="font-display font-extrabold text-forest-800">{item.title}</h3>
                  </div>
                  <p className="text-xs font-semibold text-forest-500">{item.goalLabel}</p>
                  <p className="text-xs text-forest-600">{item.instructions[0]}</p>
                  {item.recordedSummary && (
                    <span className="badge bg-mint-200 text-forest-900 mt-1">
                      Recorded: {item.recordedSummary.independent}/{item.recordedSummary.trials} independent ({item.recordedSummary.assistanceLevel})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={item.minutes}
                  onChange={(e) => updatePlanItem(item.id, { minutes: Math.max(2, Number(e.target.value) || 5) })}
                  aria-label="Minutes"
                  className="input !w-16 !py-1 text-xs text-center font-bold tabular-nums"
                />
                {item.gameConfig && (
                  <button
                    onClick={() => launchGame({ config: item.gameConfig!, planItemId: item.id, returnTo: 'therapist' })}
                    className="btn-mint !py-1.5 !px-3 text-xs"
                  >
                    <Play className="w-3.5 h-3.5" /> Play
                  </button>
                )}
                {item.worksheetId && WORKSHEETS.some((w) => w.id === item.worksheetId) && (
                  <button
                    onClick={() => {
                      const ws = WORKSHEETS.find((w) => w.id === item.worksheetId)!;
                      const win = window.open('', '_blank');
                      if (!win) return;
                      win.document.write(`<!doctype html><html><body>${ws.generate(ws.variants?.[0]?.value ?? '')}</body></html>`);
                      win.document.close();
                      win.print();
                    }}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                )}
                <button onClick={() => movePlanItem(item.id, -1)} disabled={idx === 0} className="p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 disabled:opacity-30" aria-label="Move up">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => movePlanItem(item.id, 1)} disabled={idx === activePlan.items.length - 1} className="p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 disabled:opacity-30" aria-label="Move down">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => removePlanItem(item.id)} className="p-1.5 rounded-lg text-coral-600 hover:bg-coral-100" aria-label="Remove">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Save Template & Templates Library */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 font-display font-extrabold text-forest-800">
            <BookmarkCheck className="w-4 h-4 text-forest-600" /> Reusable Session Templates
          </div>
          <div className="flex gap-2">
            <input
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Template name…"
              className="input !py-1.5 text-xs !w-52"
            />
            <button
              onClick={() => {
                saveCurrentAsTemplate(tplName);
                setTplName('');
              }}
              className="btn-primary !py-1.5 text-xs"
            >
              <Save className="w-3.5 h-3.5" /> Save Template
            </button>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {templates.map((tpl) => (
            <div key={tpl.id} className="rounded-2xl border border-cream-200 bg-cream-50 p-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-forest-800">{tpl.name}</div>
                <div className="text-[11px] text-forest-500">{tpl.discipline} · {tpl.durationMinutes} min · {tpl.plan.items.length} items</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => loadTemplate(tpl)} className="btn-secondary !py-1 !px-2.5 text-xs">Load</button>
                <button onClick={() => deleteTemplate(tpl.id)} className="p-1.5 text-coral-500 hover:bg-coral-100 rounded-lg" aria-label="Delete template">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
