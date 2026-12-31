/* Public Landing Page — Separate from Therapist Studio
 * Value proposition: "From therapy goal to ready-to-use session in minutes."
 * Zero fake testimonials, zero inflated usage numbers, zero paywalls. */

import { useState } from 'react';
import {
  Play, ArrowRight, ShieldCheck, Accessibility, CheckCircle2,
  Sparkles, BookOpen, Gamepad2, ClipboardCheck, Send,
} from 'lucide-react';
import { useStudio } from '@/lib/store';
import { BrandMark } from '@/components/Mascots';
import { StorybookCharacter, WorldScene } from '@/components/StorybookArt';

interface LandingProps {
  onEnterStudio: () => void;
  onStartDemo: () => void;
}

const JOURNEYS = [
  {
    discipline: 'OT · Dressing & Bilateral Coordination',
    goal: 'Child (6y) needs moderate cues for dressing sequence and bilateral fasteners.',
    plan: 'Dress-Up Adventure (weather + sequencing) → Hands-On Button/Zipper Station → Dressing Sequence Sheet.',
    outcome: 'Logs independent vs. prompted trials and exports a clinician-reviewed SOAP draft.',
  },
  {
    discipline: 'SLP · Functional Requesting & WH Questions',
    goal: 'Child (5y) practices 2-word requesting and answering Who/What/Where questions.',
    plan: 'Speech Safari / AAC Choice Board → WH Questions River Story → Caregiver Carryover Prompt.',
    outcome: 'Clinician scores production live; screen never claims automated speech accuracy.',
  },
  {
    discipline: 'OT / ABA · Money Management & Visual Scanning',
    goal: 'Learner (8y) budgets $7.00 at a grocery store and counts coins accurately.',
    plan: 'Little River Market Checkout → Shopping & Coin Counting Sheet → Community Carryover.',
    outcome: 'Differentiated stimuli scale automatically by Beginner, Standard, or Challenge.',
  },
];

export default function Landing({ onEnterStudio, onStartDemo }: LandingProps) {
  const { activePatient } = useStudio();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Occupational Therapist (OT/OTA)');
  const [feedback, setFeedback] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submitBeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !consent) return;
    try {
      const existing = JSON.parse(localStorage.getItem('doodleraft.beta.feedback') ?? '[]');
      localStorage.setItem(
        'doodleraft.beta.feedback',
        JSON.stringify([...existing, { name, email, role, feedback, date: new Date().toISOString() }])
      );
    } catch {
      /* ignore */
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-ivory text-forest-800">
      <header className="border-b border-cream-300 bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <span className="font-display font-bold text-xl text-forest-700">DoodleRaft</span>
            <span className="badge bg-sage text-forest-700 text-[11px]">Fictional-Data Demo</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onStartDemo} className="btn-honey !py-2 !px-4 min-h-[44px] text-xs sm:text-sm">
              <Play className="w-4 h-4 fill-forest-700" /> 90-Sec Demo
            </button>
            <button onClick={onEnterStudio} className="btn-primary !py-2 !px-4 min-h-[44px] text-xs sm:text-sm">
              Open Studio <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
        {/* Hero */}
        <section className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="badge bg-sage text-forest-700 text-xs">
              Pediatric OT · SLP · ABA · PT Workspace
            </span>
            <h1 className="font-display font-bold text-4xl sm:text-5xl text-forest-700 leading-tight">
              From therapy goal to ready-to-use session in minutes.
            </h1>
            <p className="text-base sm:text-lg text-forest-500 font-medium leading-relaxed">
              Plan goal-linked sessions, launch adaptive interactive games or 30 differentiated printable templates,
              record real trial outcomes, and draft clinician-reviewed SOAP notes in one calm workspace.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button onClick={onStartDemo} className="btn-primary px-6 py-3.5 min-h-[48px] text-sm sm:text-base">
                <Play className="w-4 h-4 fill-ivory" /> Launch 90-Second Demo ({activePatient.firstName} L.)
              </button>
              <button onClick={onEnterStudio} className="btn-secondary px-6 py-3.5 min-h-[48px] text-sm sm:text-base">
                Explore Therapist Studio
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-cream-300 shadow-card bg-white">
              <div className="relative h-60 sm:h-64 flex items-center justify-center gap-4 overflow-hidden">
                <WorldScene theme="river" className="absolute inset-0" />
                <div className="relative z-10 flex items-end gap-3">
                  <StorybookCharacter id="ollie" size={108} mood="happy" />
                  <StorybookCharacter id="daisy" size={108} mood="cheering" />
                </div>
              </div>
              <div className="p-4 bg-white border-t border-cream-200 grid grid-cols-3 gap-2 text-center text-xs font-bold text-forest-700">
                <div className="p-2 rounded-xl bg-cream-50">
                  <Sparkles className="w-4 h-4 mx-auto mb-1 text-forest-600" /> Goal-First Planner
                </div>
                <div className="p-2 rounded-xl bg-cream-50">
                  <Gamepad2 className="w-4 h-4 mx-auto mb-1 text-forest-600" /> 15+ Playable Games
                </div>
                <div className="p-2 rounded-xl bg-cream-50">
                  <BookOpen className="w-4 h-4 mx-auto mb-1 text-forest-600" /> 30 Print Templates
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Goal-to-Session Journeys */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-800">
            Three Goal-to-Session Journeys
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {JOURNEYS.map((j) => (
              <div key={j.discipline} className="card p-5 space-y-2.5">
                <span className="badge bg-sage text-forest-800 text-[11px]">{j.discipline}</span>
                <p className="text-sm font-bold text-forest-800">{j.goal}</p>
                <p className="text-xs text-forest-600 font-semibold">{j.plan}</p>
                <div className="pt-2 border-t border-cream-200 text-xs font-bold text-forest-700 flex items-start gap-1.5">
                  <ClipboardCheck className="w-4 h-4 shrink-0 text-forest-600 mt-0.5" />
                  <span>{j.outcome}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Demo vs Production Privacy & Accessibility */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="card p-6 space-y-3">
            <div className="flex items-center gap-2 font-display font-bold text-xl text-forest-800">
              <ShieldCheck className="w-5 h-5 text-forest-600" /> Demo vs. Clinical Production
            </div>
            <p className="text-sm text-forest-600 font-semibold">
              This public website is a <b>no-login fictional-data sandbox</b>. All learner profiles (such as Maya L.)
              are fictional and stored only in your browser’s local storage.
            </p>
            <ul className="text-xs text-forest-700 space-y-1.5 font-semibold list-disc pl-4">
              <li>Do not enter real patient names, dates of birth, or protected health information.</li>
              <li>Not HIPAA compliant in public sandbox mode; production requires BAA hosting, auth, and tenant isolation.</li>
              <li>Screens never claim to measure physical pencil grasp, scissor skill, or speech production accuracy.</li>
            </ul>
          </div>

          <div className="card p-6 space-y-3">
            <div className="flex items-center gap-2 font-display font-bold text-xl text-forest-800">
              <Accessibility className="w-5 h-5 text-forest-600" /> Accessibility &amp; Sensory Controls
            </div>
            <p className="text-sm text-forest-600 font-semibold">
              Designed for iPad, iPhone, desktop, and keyboard-only navigation targeting WCAG 2.2 AA contrast and 44px touch targets.
            </p>
            <ul className="text-xs text-forest-700 space-y-1.5 font-semibold list-disc pl-4">
              <li>Older-child neutral visual theme (calm, non-babyish layout).</li>
              <li>Low-stimulation mode, reduced motion, untimed activities, and quiet mode.</li>
              <li>English &amp; Spanish support reviewed for clinical meaning.</li>
            </ul>
          </div>
        </section>

        {/* No-Payment Beta Feedback Form */}
        <section className="card p-6 sm:p-8 max-w-2xl mx-auto space-y-4">
          <h2 className="font-display font-bold text-2xl text-forest-800">
            Clinician Beta Feedback (No Payment Required)
          </h2>
          <p className="text-xs font-semibold text-forest-600">
            Share workflow feedback as a clinician or educator. Do not enter any patient or client information.
          </p>
          {submitted ? (
            <div className="rounded-2xl bg-sage p-4 text-sm font-bold text-forest-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" /> Thank you! Your feedback was saved locally in this sandbox demo.
            </div>
          ) : (
            <form onSubmit={submitBeta} className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="beta-name">Your Name</label>
                  <input id="beta-name" required value={name} onChange={(e) => setName(e.target.value)} className="input min-h-[44px]" placeholder="Dr. Jordan Patel" />
                </div>
                <div>
                  <label className="label" htmlFor="beta-email">Work Email</label>
                  <input id="beta-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input min-h-[44px]" placeholder="jordan@clinic.org" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="beta-role">Discipline / Role</label>
                <select id="beta-role" value={role} onChange={(e) => setRole(e.target.value)} className="input min-h-[44px]">
                  <option>Occupational Therapist (OT/OTA)</option>
                  <option>Speech-Language Pathologist (SLP/SLPA)</option>
                  <option>Behavior Analyst / ABA Practitioner</option>
                  <option>Physical Therapist (PT/PTA)</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="beta-notes">Workflow Feedback (No PHI)</label>
                <textarea id="beta-notes" rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="input" placeholder="Which goal workflow would save you the most prep time?" />
              </div>
              <label className="flex items-start gap-2.5 text-xs font-semibold text-forest-700 cursor-pointer min-h-[44px]">
                <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="w-4 h-4 mt-0.5 accent-forest-700" />
                <span>I confirm this form contains only my professional contact info and zero patient data.</span>
              </label>
              <button type="submit" className="btn-primary min-h-[44px] px-6">
                <Send className="w-4 h-4" /> Submit Feedback
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
