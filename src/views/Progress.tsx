/* Section 6: Progress Tracking & Documentation
 * Displays visual charts, fictional learner & goal management, editable trial logs,
 * and strictly grounded SOAP note drafts requiring clinician review & approval. */

import { useState } from 'react';
import {
  FileText, Check, Copy, Printer, Plus, Edit3, RotateCcw,
} from 'lucide-react';
import { useStudio, type RecordedTrialSession, buildSoapNoteDraft } from '@/lib/store';
import type { AssistanceLevel } from '@/lib/goalToPlay';
import type { Discipline } from '@/lib/types';

export default function Progress() {
  const {
    patients, activePatient, setActivePatientId, addPatient, addGoal,
    recordedSessions, updateRecordedSession, resetDemoData,
  } = useStudio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [soapOpenId, setSoapOpenId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState(6);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDisc, setNewGoalDisc] = useState<Discipline>('OT');

  const patientSessions = recordedSessions.filter((r) => r.patientId === activePatient.id);
  const totalTrials = patientSessions.reduce((s, r) => s + r.trials, 0);
  const totalIndep = patientSessions.reduce((s, r) => s + r.independentCorrect, 0);
  const totalPrompted = patientSessions.reduce((s, r) => s + r.prompted, 0);

  const copySoap = async (rec: RecordedTrialSession) => {
    const text = rec.soapDraft ?? buildSoapNoteDraft(rec);
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(rec.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-black text-3xl text-forest-800">Progress & Notes</h1>
          <p className="text-forest-500 text-sm mt-1">
            Trial-level performance from games and sessions. SOAP drafts use recorded data only — never invented facts.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowNewPatient((v) => !v)} className="btn-primary text-xs">
            <Plus className="w-3.5 h-3.5" /> Add Demo Learner
          </button>
          <button onClick={resetDemoData} className="btn-ghost text-xs" title="Reset fictional demo data">
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
          </button>
        </div>
      </div>

      {showNewPatient && (
        <div className="card p-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="label">First Name (fictional)</label>
            <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., Noah" />
          </div>
          <div className="w-24">
            <label className="label">Age</label>
            <input type="number" min={1} max={18} className="input" value={newAge} onChange={(e) => setNewAge(Number(e.target.value))} />
          </div>
          <button
            onClick={() => {
              if (!newName.trim()) return;
              addPatient({
                firstName: newName.trim(),
                lastInitial: 'D',
                ageYears: newAge,
                disciplines: ['OT', 'SLP'],
                visitType: 'clinic',
                weeklyVisits: 1,
                supportNote: 'Fictional demo profile created during testing.',
                preferredTheme: 'river',
              });
              setNewName('');
              setShowNewPatient(false);
            }}
            className="btn-mint"
          >
            Create
          </button>
        </div>
      )}

      {/* Learner switcher */}
      <div className="flex gap-2 flex-wrap">
        {patients.map((p) => (
          <button
            key={p.id}
            onClick={() => setActivePatientId(p.id)}
            className={`chip ${p.id === activePatient.id ? 'chip-active' : ''}`}
          >
            {p.firstName} {p.lastInitial}. ({p.ageYears}y)
          </button>
        ))}
      </div>

      {/* Charts + Goal Mastery */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-lg text-forest-800">Independent vs. Assisted Trials</h2>
            <span className="badge bg-mint-100 text-forest-800 tabular-nums">{totalTrials} total</span>
          </div>
          <div className="space-y-3">
            {patientSessions.slice(0, 6).map((r) => {
              const indPct = r.trials ? (r.independentCorrect / r.trials) * 100 : 0;
              const prmPct = r.trials ? (r.prompted / r.trials) * 100 : 0;
              return (
                <div key={r.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-forest-700">
                    <span>{r.activityTitle}</span>
                    <span className="tabular-nums">{r.independentCorrect} indep · {r.prompted} assisted / {r.trials}</span>
                  </div>
                  <div className="h-3 rounded-full bg-cream-200 overflow-hidden flex">
                    <div className="bg-forest-700 h-full" style={{ width: `${indPct}%` }} />
                    <div className="bg-honey-300 h-full" style={{ width: `${prmPct}%` }} />
                  </div>
                </div>
              );
            })}
            {patientSessions.length === 0 && (
              <p className="text-xs text-forest-400">No recorded sessions yet for this learner.</p>
            )}
          </div>
          <div className="flex gap-4 text-[11px] font-semibold text-forest-500 pt-1">
            <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-forest-700 inline-block" /> Independent ({totalIndep})</span>
            <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-honey-300 inline-block" /> Prompted/Assisted ({totalPrompted})</span>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-display font-extrabold text-lg text-forest-800">Goal Progress</h2>
          <div className="space-y-3">
            {activePatient.goals.map((g) => (
              <div key={g.id} className="space-y-1">
                <div className="flex justify-between gap-2 text-xs font-bold">
                  <span className="text-forest-800">{g.title} <span className="text-forest-400">({g.discipline})</span></span>
                  <span className="tabular-nums text-forest-700">{g.avgAccuracy}% / {g.masteryThreshold}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-cream-200 relative overflow-hidden">
                  <div className="h-full bg-mint-400 rounded-full" style={{ width: `${Math.min(100, g.avgAccuracy)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            <input
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Add measurable goal…"
              className="input !py-1.5 text-xs flex-1"
            />
            <select value={newGoalDisc} onChange={(e) => setNewGoalDisc(e.target.value as Discipline)} className="input !w-20 !py-1.5 text-xs">
              <option value="OT">OT</option><option value="SLP">SLP</option><option value="ABA">ABA</option><option value="PT">PT</option>
            </select>
            <button
              onClick={() => {
                if (!newGoalTitle.trim()) return;
                addGoal(activePatient.id, newGoalTitle.trim(), newGoalDisc, 80);
                setNewGoalTitle('');
              }}
              className="btn-secondary !py-1.5 text-xs"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Editable Session Log & SOAP Drafts */}
      <div className="space-y-3">
        <h2 className="font-display font-extrabold text-xl text-forest-800">Recorded Sessions & SOAP Drafts</h2>
        {patientSessions.map((r) => {
          const isEditing = editingId === r.id;
          const soapOpen = soapOpenId === r.id;
          const soapText = r.soapDraft ?? buildSoapNoteDraft(r);
          return (
            <div key={r.id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="badge bg-forest-700 text-cream-50">{r.discipline}</span>
                    <h3 className="font-display font-extrabold text-forest-800">{r.activityTitle}</h3>
                    {r.soapApproved && <span className="badge bg-mint-200 text-forest-900"><Check className="w-3 h-3" /> Clinician Approved</span>}
                  </div>
                  <p className="text-xs text-forest-500 mt-0.5">
                    {new Date(r.dateIso).toLocaleString()} · Assistance: <b>{r.assistanceLevel}</b> · {r.independentCorrect} indep / {r.prompted} prompted / {r.incorrect} incorrect
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditingId(isEditing ? null : r.id)} className="btn-secondary !py-1.5 text-xs">
                    <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Close' : 'Edit Trials'}
                  </button>
                  <button onClick={() => setSoapOpenId(soapOpen ? null : r.id)} className="btn-mint !py-1.5 text-xs">
                    <FileText className="w-3.5 h-3.5" /> SOAP Draft
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="grid sm:grid-cols-4 gap-3 bg-cream-50 p-4 rounded-2xl border border-cream-200 text-xs">
                  <div>
                    <label className="label">Independent</label>
                    <input type="number" min={0} className="input !py-1.5" value={r.independentCorrect} onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value) || 0);
                      updateRecordedSession(r.id, { independentCorrect: v, trials: v + r.prompted + r.incorrect });
                    }} />
                  </div>
                  <div>
                    <label className="label">Prompted</label>
                    <input type="number" min={0} className="input !py-1.5" value={r.prompted} onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value) || 0);
                      updateRecordedSession(r.id, { prompted: v, trials: r.independentCorrect + v + r.incorrect });
                    }} />
                  </div>
                  <div>
                    <label className="label">Incorrect</label>
                    <input type="number" min={0} className="input !py-1.5" value={r.incorrect} onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value) || 0);
                      updateRecordedSession(r.id, { incorrect: v, trials: r.independentCorrect + r.prompted + v });
                    }} />
                  </div>
                  <div>
                    <label className="label">Assistance Level</label>
                    <select className="input !py-1.5" value={r.assistanceLevel} onChange={(e) => updateRecordedSession(r.id, { assistanceLevel: e.target.value as AssistanceLevel })}>
                      <option value="independent">Independent</option>
                      <option value="visual-only">Visual Only</option>
                      <option value="minimal">Minimal</option>
                      <option value="moderate">Moderate</option>
                      <option value="maximal">Maximal</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Cues Provided</label>
                    <div className="flex flex-wrap gap-1.5">
                      {['Verbal cue', 'Visual cue', 'Tactile cue'].map((cue) => {
                        const active = r.cuesUsed.includes(cue);
                        return (
                          <button
                            key={cue}
                            type="button"
                            onClick={() => {
                              const next = active ? r.cuesUsed.filter((c) => c !== cue) : [...r.cuesUsed, cue];
                              updateRecordedSession(r.id, { cuesUsed: next });
                            }}
                            className={`chip !py-1 !px-2.5 text-[11px] ${active ? 'chip-active' : ''}`}
                          >
                            {cue}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Therapist Observation</label>
                    <input className="input !py-1.5" value={r.observations} onChange={(e) => updateRecordedSession(r.id, { observations: e.target.value })} />
                  </div>
                </div>
              )}

              {soapOpen && (
                <div className="space-y-2.5">
                  <textarea
                    rows={7}
                    className="input font-mono text-xs leading-relaxed"
                    value={soapText}
                    onChange={(e) => updateRecordedSession(r.id, { soapDraft: e.target.value })}
                  />
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => copySoap(r)} className="btn-secondary !py-1.5 text-xs">
                      {copiedId === r.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === r.id ? 'Copied!' : 'Copy SOAP'}
                    </button>
                    <button
                      onClick={() => {
                        const caregiverText = `Caregiver Home Summary (Demo):\nToday ${r.patientName} practiced "${r.activityTitle}" (${r.independentCorrect}/${r.trials} independent).\nCarryover tip: Practice one step at home with a calm 3–5 second pause before offering a ${r.cuesUsed[0]?.toLowerCase() ?? 'helpful cue'}.`;
                        navigator.clipboard.writeText(caregiverText).catch(() => {});
                        setCopiedId(r.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="btn-secondary !py-1.5 text-xs"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Caregiver Summary
                    </button>
                    <button
                      onClick={() => {
                        const win = window.open('', '_blank');
                        if (!win) return;
                        win.document.write(`<pre style="font-family:Arial,sans-serif;white-space:pre-wrap;padding:28px">${soapText.replace(/</g, '&lt;')}</pre>`);
                        win.document.close();
                        win.print();
                      }}
                      className="btn-secondary !py-1.5 text-xs"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                    <button
                      onClick={() => updateRecordedSession(r.id, { soapApproved: true })}
                      className="btn-primary !py-1.5 text-xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Mark Clinician Reviewed
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
