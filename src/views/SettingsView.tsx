/* Dedicated Settings View (WCAG 2.2 AA & Sensory Customization)
 * Accessible directly in the 6-section navigation: Today, Session Builder,
 * Activity Library, Games, Progress, and Settings. */

import { RotateCcw, ShieldAlert } from 'lucide-react';
import { useSettings, type Difficulty, type Language } from '@/lib/settings';
import { useStudio } from '@/lib/store';

export default function SettingsView() {
  const { settings, setLanguage, setDifficulty, setA11y } = useSettings();
  const { resetDemoData } = useStudio();

  const toggles: { key: keyof typeof settings.a11y; label: string; desc: string }[] = [
    { key: 'ageNeutralTheme', label: 'Older-child visual theme', desc: 'Calm, modern studio layout without babyish styling.' },
    { key: 'lowStimulation', label: 'Low-stimulation mode', desc: 'Softens color saturation for sensory-sensitive learners.' },
    { key: 'reduceMotion', label: 'Reduce motion', desc: 'Disables floating, bouncing, and celebratory animations.' },
    { key: 'soundEnabled', label: 'Audio & voice prompts', desc: 'Spoken prompts and gentle chimes during activities.' },
    { key: 'largerText', label: 'Larger interface text', desc: 'Increases base reading size across Studio and Library.' },
    { key: 'highContrast', label: 'High contrast mode', desc: 'Boosts border and text contrast for visual clarity.' },
    { key: 'touchTargets', label: 'Larger game touch targets', desc: 'Expands buttons and cards inside interactive games.' },
    { key: 'untimedMode', label: 'Untimed activities (no countdown)', desc: 'Removes countdown pressure from all games.' },
    { key: 'simplifiedInstructions', label: 'Simplified instructions', desc: 'Shows concise 1-line prompts during play.' },
  ];

  return (
    <div className="space-y-6 max-w-3xl pb-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-3xl text-forest-800">Settings &amp; Accessibility</h1>
          <p className="text-sm font-semibold text-forest-600 mt-1">
            Configure language, default difficulty, sensory accommodations, and older-child theme.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-sage px-3 py-1.5 text-xs font-extrabold text-forest-800 border border-white shadow-sm">
          Version: v4.0 · Storybook River
        </span>
      </div>

      <section className="card p-5 sm:p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="set-lang">Interface &amp; Activity Language</label>
            <select
              id="set-lang"
              value={settings.language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="input min-h-[44px]"
            >
              <option value="en">English (EN)</option>
              <option value="es">Español (ES)</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="set-diff">Default Difficulty</label>
            <select
              id="set-diff"
              value={settings.difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="input min-h-[44px]"
            >
              <option value="easy">Beginner / Easy</option>
              <option value="standard">Standard</option>
              <option value="challenge">Challenge</option>
            </select>
          </div>
        </div>

        <div className="border-t border-cream-200 pt-4 space-y-2.5">
          <div className="label">Sensory, Theme &amp; Accessibility Controls</div>
          {toggles.map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-4 p-3 rounded-2xl border border-cream-200 bg-cream-50/70 hover:bg-cream-100 cursor-pointer min-h-[52px]"
            >
              <div>
                <div className="font-bold text-sm text-forest-800">{item.label}</div>
                <div className="text-xs text-forest-600">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={settings.a11y[item.key]}
                onChange={(e) => setA11y({ [item.key]: e.target.checked })}
                className="w-5 h-5 accent-forest-700 shrink-0"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-coral-200 bg-cream-50">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display font-bold text-base text-forest-800">Fictional Demo Sandbox</h2>
            <p className="text-xs font-semibold text-forest-600">
              All profiles, plans, and trial logs live in your browser only. Reset anytime to restore default demo data.
            </p>
          </div>
        </div>
        <button onClick={resetDemoData} className="btn-secondary min-h-[44px] text-xs shrink-0">
          <RotateCcw className="w-4 h-4" /> Reset Demo Data
        </button>
      </section>

      {/* Phase 11: Membership Tiers & Account Architecture Preview (Demo Only) */}
      <section className="card p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <span className="badge bg-honey-200 text-forest-800 mb-1.5">Commercial Architecture Preview · Not Active</span>
            <h2 className="font-display font-bold text-xl text-forest-800">Membership Tiers (Configurable)</h2>
            <p className="text-xs font-semibold text-forest-600 mt-0.5">
              This public GitHub Pages site remains a free, no-login fictional-data demo. Production accounts, server-side gated bundles, and Stripe Test Mode require backend hosting (zero upfront spend).
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { name: 'Free Demo', price: '$0', desc: 'Sample games, worksheets & demo session' },
            { name: 'Individual', price: '$9.99/mo', desc: 'Expanded game library, worksheets & planner' },
            { name: 'Professional', price: '$14.99/mo', desc: 'Full 15 games, Draw on Page, SOAP drafts & progress' },
            { name: 'Clinic', price: '$39.99+/mo', desc: 'Multi-therapist accounts, shared library & admin controls' },
          ].map((tier) => (
            <div key={tier.name} className="rounded-2xl bg-cream-50 border border-cream-300 p-3.5 space-y-1">
              <div className="font-display font-bold text-sm text-forest-800">{tier.name}</div>
              <div className="text-base font-extrabold text-teal-600">{tier.price}</div>
              <p className="text-[11px] font-semibold text-forest-600">{tier.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
