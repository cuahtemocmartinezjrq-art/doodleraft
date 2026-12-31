/* Section 2: AI Therapy Copilot (Highest-Priority Differentiator)
 * Combines:
 *   1. Guided Session Builder (structured clinical profile & goal inputs)
 *   2. Conversational Editor powered by the Goal-to-Play Engine + server-side AI endpoint
 *   3. Direct live links into Playable Games, Printable Library, Session Planner, and Child Mode
 * Honest AI status: never simulates AI responses; labels local engine clearly and supports retry. */

import { useEffect, useState } from 'react';
import {
  Sparkles, Send, Play, Printer, Compass, CalendarCheck, SlidersHorizontal,
  Cloud, Cpu, AlertTriangle, RefreshCw, Loader2, CheckCircle2, RotateCcw,
} from 'lucide-react';
import { checkRemoteStatus, requestPlan, type AssistantMode, type RemoteHealthStatus } from '@/lib/assistant';
import {
  DEFAULT_GUIDED_INPUT,
  buildPlanFromGuided,
  modifySessionPlan,
  type AssistanceLevel,
  type DeliveryMode,
  type DifficultyLevel,
  type GuidedSessionInput,
} from '@/lib/goalToPlay';
import { useStudio } from '@/lib/store';
import { useSettings } from '@/lib/settings';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { WORKSHEETS } from '@/lib/worksheets';
import type { Discipline } from '@/lib/types';
import type { StudioView } from '@/views/Studio';

interface ChatNote {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  badge?: string;
  fallback?: string;
  retryPrompt?: string;
}

const REFINEMENT_CHIPS = [
  'Make this easier',
  'Increase the difficulty',
  'Change the theme to dinosaurs',
  'Make this activity Spanish',
  'Add a dressing activity',
  'Create a money management game',
  'Replace the worksheet with an interactive game',
  'Give me an activity requiring no supplies',
  'Turn this into a 15-minute session',
  'Make the instructions more visually accessible',
];

export default function Copilot({ goView }: { goView: (v: StudioView) => void }) {
  const { activePatient, activePlan, setActivePlan, approveActivePlan, launchGame, setMode } = useStudio();
  const { settings } = useSettings();
  const [guided, setGuided] = useState<GuidedSessionInput>({
    ...DEFAULT_GUIDED_INPUT,
    ageYears: activePatient.ageYears,
    language: settings.language,
    interests: activePatient.preferredTheme,
    discipline: activePatient.disciplines[0] ?? 'OT',
  });
  const [showGuided, setShowGuided] = useState(true);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setAiMode] = useState<AssistantMode>('auto');
  const [health, setHealth] = useState<RemoteHealthStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [log, setLog] = useState<ChatNote[]>([
    {
      id: 'init',
      role: 'assistant',
      text: 'Describe your learner using the Guided Builder or type a request below. Every edit directly updates your Session Plan and Game configurations.',
      badge: 'Goal-to-Play Engine',
    },
  ]);

  const refreshHealth = async () => {
    setChecking(true);
    try {
      setHealth(await checkRemoteStatus());
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  const generateFromGuided = async () => {
    setBusy(true);
    try {
      const localPlan = buildPlanFromGuided(guided);
      let fallbackReason: string | undefined;
      let badge = 'Local Goal-to-Play Engine';

      if (mode === 'auto' && health?.state === 'ready') {
        try {
          const resp = await requestPlan(
            {
              freeText: `${guided.discipline}, ${guided.ageYears}-year-old, ${guided.goalsText}, ${guided.durationMinutes} minutes, materials: ${guided.materials}, interests: ${guided.interests}`,
              language: guided.language,
              difficulty: guided.difficulty,
            },
            { mode: 'auto', allowFallback: true }
          );
          if (resp.meta.source === 'remote-ai') {
            localPlan.source = 'remote-ai';
            localPlan.sourceNote = `Server AI (${resp.meta.providerId}${resp.meta.model ? ` · ${resp.meta.model}` : ''})`;
            badge = `Live AI · ${resp.meta.providerId}`;
          } else {
            fallbackReason = resp.meta.fallbackReason;
          }
        } catch {
          fallbackReason = 'Server AI unavailable; used local Goal-to-Play engine.';
        }
      } else if (mode === 'auto') {
        fallbackReason = health?.message ?? 'No server-side AI key configured; used the local Goal-to-Play engine.';
      }

      setActivePlan(localPlan);
      setShowGuided(false);
      setLog((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: `Generated "${localPlan.title}" with ${localPlan.items.length} connected activities (${localPlan.durationMinutes} min). Ready to edit, launch, or send to Child Mode.`,
          badge,
          fallback: fallbackReason,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const sendEdit = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || busy) return;
    setInput('');
    setBusy(true);
    setLog((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: trimmed }]);

    try {
      const { plan, changes } = modifySessionPlan(activePlan, trimmed);
      let badge = 'Local Goal-to-Play Engine';
      let fallback: string | undefined;

      if (mode === 'auto' && health?.state === 'ready') {
        try {
          const resp = await requestPlan(
            {
              freeText: trimmed,
              language: plan.language,
              difficulty: plan.difficulty,
            },
            { mode: 'auto', allowFallback: true }
          );
          if (resp.meta.source === 'remote-ai') {
            plan.source = 'remote-ai';
            badge = `Live AI · ${resp.meta.providerId}`;
          } else {
            fallback = resp.meta.fallbackReason;
          }
        } catch {
          fallback = 'Server AI timed out; applied deterministic edit locally.';
        }
      }

      setActivePlan(plan);
      const reply = changes.length
        ? `Updated your active session & games: ${changes.join('; ')}.`
        : 'Try specific edits like "Make this easier", "Change theme to dinosaurs", "Add a dressing activity", "Create a money management game", or "Turn this into a 15-minute session".';

      setLog((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply,
          badge,
          fallback,
          retryPrompt: fallback ? trimmed : undefined,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const launchAllAdventure = () => {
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
      {/* Header + Honest Provider Status */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <AnimatedCharacter id="ollie" size="lg" mood={busy ? 'thinking' : 'happy'} reduceMotion={settings.a11y.reduceMotion} />
          <div>
            <h1 className="font-display font-black text-3xl text-forest-800">AI Therapy Copilot</h1>
            <p className="text-forest-500 text-sm">Goal-to-Play Engine · Builds sessions, configures real games, edits live.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className={`badge py-1.5 px-3 border ${health?.state === 'ready' && mode === 'auto' ? 'bg-mint-100 text-forest-900 border-mint-300' : 'bg-cream-200 text-forest-700 border-cream-300'}`}>
            {health?.state === 'ready' && mode === 'auto' ? <Cloud className="w-3.5 h-3.5" /> : <Cpu className="w-3.5 h-3.5" />}
            {mode === 'local'
              ? 'Local engine only'
              : health?.state === 'ready'
                ? `Server AI: ${health.activeProvider}`
                : 'Local fallback active'}
          </span>
          <select
            value={mode}
            onChange={(e) => setAiMode(e.target.value as AssistantMode)}
            aria-label="AI provider mode"
            className="input !w-auto !py-1.5 text-xs font-bold"
          >
            <option value="auto">Auto (AI + Local)</option>
            <option value="local">Local Engine Only</option>
          </select>
          <button onClick={refreshHealth} disabled={checking} className="btn-secondary !p-2" title="Check server AI status">
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={() => setShowGuided((v) => !v)} className="btn-secondary !py-1.5 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5" /> {showGuided ? 'Hide Builder' : 'Guided Builder'}
          </button>
        </div>
      </div>

      {/* Guided Session Builder */}
      {showGuided && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-display font-extrabold text-lg text-forest-800">Guided Session Builder</h2>
            <span className="text-[11px] text-forest-400">Fictional learner data only — never assume diagnosis determines ability.</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="label">Discipline</label>
              <select className="input" value={guided.discipline} onChange={(e) => setGuided({ ...guided, discipline: e.target.value as Discipline | 'Multidisciplinary' })}>
                <option value="OT">OT</option>
                <option value="SLP">SLP</option>
                <option value="ABA">ABA</option>
                <option value="PT">PT</option>
                <option value="Multidisciplinary">Multidisciplinary</option>
              </select>
            </div>
            <div>
              <label className="label">Child’s Age (yrs)</label>
              <input type="number" min={1} max={18} className="input" value={guided.ageYears} onChange={(e) => setGuided({ ...guided, ageYears: Number(e.target.value) || 6 })} />
            </div>
            <div>
              <label className="label">Duration (min)</label>
              <input type="number" min={10} max={90} className="input" value={guided.durationMinutes} onChange={(e) => setGuided({ ...guided, durationMinutes: Number(e.target.value) || 30 })} />
            </div>
            <div>
              <label className="label">Assistance / Cueing</label>
              <select className="input" value={guided.assistanceLevel} onChange={(e) => setGuided({ ...guided, assistanceLevel: e.target.value as AssistanceLevel })}>
                <option value="independent">Independent</option>
                <option value="visual-only">Visual Only</option>
                <option value="minimal">Minimal</option>
                <option value="moderate">Moderate</option>
                <option value="maximal">Maximal</option>
              </select>
            </div>
            <div>
              <label className="label">Difficulty</label>
              <select className="input" value={guided.difficulty} onChange={(e) => setGuided({ ...guided, difficulty: e.target.value as DifficultyLevel })}>
                <option value="easy">Easy (2 choices, hints on)</option>
                <option value="standard">Standard (3 choices)</option>
                <option value="challenge">Challenge (4 choices)</option>
              </select>
            </div>
            <div>
              <label className="label">Delivery Mode</label>
              <select className="input" value={guided.deliveryMode} onChange={(e) => setGuided({ ...guided, deliveryMode: e.target.value as DeliveryMode })}>
                <option value="hybrid">Hybrid (Digital + Physical)</option>
                <option value="digital">Digital Games Only</option>
                <option value="physical">Physical + Printables</option>
              </select>
            </div>
            <div>
              <label className="label">Interests / Theme</label>
              <input className="input" value={guided.interests} onChange={(e) => setGuided({ ...guided, interests: e.target.value })} placeholder="Dinosaurs, Ocean, Space…" />
            </div>
            <div>
              <label className="label">Available Materials</label>
              <input className="input" value={guided.materials} onChange={(e) => setGuided({ ...guided, materials: e.target.value })} placeholder="Crayons, paper, iPad" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Therapeutic Goals (paste or describe)</label>
              <textarea rows={2} className="input" value={guided.goalsText} onChange={(e) => setGuided({ ...guided, goalsText: e.target.value })} />
            </div>
            <div>
              <label className="label">Support Needs & Sensory Prefs</label>
              <textarea rows={2} className="input" value={guided.sensoryPrefs} onChange={(e) => setGuided({ ...guided, sensoryPrefs: e.target.value })} />
            </div>
            <div>
              <label className="label">Language</label>
              <select className="input" value={guided.language} onChange={(e) => setGuided({ ...guided, language: e.target.value as 'en' | 'es' })}>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button onClick={generateFromGuided} disabled={busy} className="btn-primary px-6 py-3">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate Connected Session Plan
            </button>
          </div>
        </div>
      )}

      {/* Main Split: Live Conversational Editor + Connected Session Output */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left: Chat Editor */}
        <div className="lg:col-span-2 card p-4 flex flex-col gap-3 max-h-[640px]">
          <div className="label !mb-0">Conversational Editor</div>
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {log.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl p-3 text-xs leading-relaxed ${
                  m.role === 'user' ? 'bg-forest-700 text-cream-50 ml-6' : 'bg-cream-50 border border-cream-200 text-forest-800 mr-2'
                }`}
              >
                {m.badge && <div className="badge bg-mint-200 text-forest-900 mb-1.5 text-[10px]">{m.badge}</div>}
                <p className="font-medium">{m.text}</p>
                {m.fallback && (
                  <p className="text-[10px] text-honey-600 mt-1.5 flex items-start gap-1">
                    <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" /> {m.fallback}
                  </p>
                )}
                {m.retryPrompt && (
                  <button onClick={() => sendEdit(m.retryPrompt!)} className="mt-1.5 text-[10px] font-bold text-forest-700 inline-flex items-center gap-1 underline">
                    <RotateCcw className="w-3 h-3" /> Retry
                  </button>
                )}
              </div>
            ))}
            {busy && (
              <div className="rounded-2xl p-3 bg-cream-50 text-xs font-bold text-forest-600 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Updating session & games…
              </div>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {REFINEMENT_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => sendEdit(chip)}
                disabled={busy}
                className="chip shrink-0 !py-1 !px-2.5 text-[11px]"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendEdit(input);
              }}
              placeholder="Ask to edit plan or game…"
              className="input !py-2 text-xs flex-1"
            />
            <button onClick={() => sendEdit(input)} disabled={busy || !input.trim()} className="btn-primary !p-2.5">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Active Connected Session Output */}
        <div className="lg:col-span-3 card p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="badge bg-mint-200 text-forest-900">
                  {activePlan.source === 'remote-ai' ? 'Live AI Draft' : 'Local Engine Draft'}
                </span>
                <span className="badge bg-honey-100 text-forest-800 capitalize">{activePlan.theme}</span>
                <span className="badge bg-cream-200 text-forest-700 capitalize">{activePlan.difficulty}</span>
                <span className="badge bg-cream-200 text-forest-700 uppercase">{activePlan.language}</span>
              </div>
              <h2 className="font-display font-black text-xl text-forest-800">{activePlan.title}</h2>
              <p className="text-xs text-forest-500">{activePlan.summary}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => goView('planner')} className="btn-secondary !py-1.5 text-xs">
                <CalendarCheck className="w-3.5 h-3.5" /> Open Planner
              </button>
              <button onClick={launchAllAdventure} className="btn-mint !py-1.5 text-xs">
                <Compass className="w-3.5 h-3.5" /> Start Adventure
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {activePlan.items.map((item) => (
              <div key={item.id} className="rounded-2xl bg-cream-50 border border-cream-200 p-4 space-y-2">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <span className="badge bg-forest-700 text-cream-50 text-[10px] mr-1.5">{item.discipline}</span>
                    <span className="font-display font-extrabold text-sm text-forest-800">{item.title}</span>
                    <span className="text-xs text-forest-500 ml-2">· {item.minutes} min</span>
                  </div>
                  <div className="flex gap-1.5">
                    {item.gameConfig && (
                      <button
                        onClick={() => launchGame({ config: item.gameConfig!, planItemId: item.id, returnTo: 'therapist' })}
                        className="btn-honey !py-1 !px-3 text-xs"
                      >
                        <Play className="w-3 h-3" /> Launch Game
                      </button>
                    )}
                    {item.worksheetId && WORKSHEETS.some((w) => w.id === item.worksheetId) && (
                      <button onClick={() => goView('printables')} className="btn-secondary !py-1 !px-2.5 text-xs">
                        <Printer className="w-3 h-3" /> Sheet
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-forest-600">{item.instructions[0]}</p>
                <div className="flex gap-2 flex-wrap text-[10px] font-semibold text-forest-500">
                  <span>🎯 {item.measurableCriteria}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-cream-200 flex-wrap gap-2">
            <span className="text-[11px] text-forest-400">
              API keys remain server-side. Review & approve before clinical use.
            </span>
            <button onClick={approveActivePlan} className="btn-primary !py-1.5 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" /> {activePlan.approved ? 'Plan Approved' : 'Approve & Sync to Planner'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
