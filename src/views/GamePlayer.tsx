import { useEffect, useRef, useState } from 'react';
import { X, Check, HandHeart, PartyPopper } from 'lucide-react';
import { buildGame, emptyScore, type GameScore, type GameDefinition } from '@/lib/gameEngine';
import type { GameConfig } from '@/lib/assistant';
import { useSettings } from '@/lib/settings';

interface Props {
  config: GameConfig;
  onExit: (score: GameScore) => void;
}

export default function GamePlayer({ config, onExit }: Props) {
  const { settings, t } = useSettings();
  const es = settings.language === 'es';
  const [def] = useState<GameDefinition>(() => buildGame(config));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState<GameScore>(emptyScore);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [chosen, setChosen] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const round = def.rounds[roundIdx];
  const done = roundIdx >= def.rounds.length;

  const scheduleAdvance = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setFeedback('none');
      setChosen(null);
      setRoundIdx((i) => i + 1);
    }, settings.a11y.reduceMotion ? 350 : 850);
  };

  const record = (kind: 'correct' | 'prompted' | 'wrong') => {
    const next: GameScore = {
      roundsPlayed: score.roundsPlayed + 1,
      independentCorrect: score.independentCorrect + (kind === 'correct' ? 1 : 0),
      prompted: score.prompted + (kind === 'prompted' ? 1 : 0),
      incorrect: score.incorrect + (kind === 'wrong' ? 1 : 0),
    };
    setScore(next);
    return next;
  };

  const answer = (idx: number) => {
    if (feedback === 'correct' || !round) return;
    setChosen(idx);
    if (idx === round.correctIndex) {
      record('correct');
      setFeedback('correct');
      scheduleAdvance();
    } else {
      setFeedback('wrong');
    }
  };

  const markPrompted = () => {
    if (feedback === 'correct') return;
    record('prompted');
    setFeedback('correct');
    scheduleAdvance();
  };

  const bigBtn = settings.a11y.touchTargets ? 'min-h-[8rem] text-6xl' : 'min-h-[6.5rem] text-5xl';

  if (done) {
    return (
      <div className="min-h-screen grid place-items-center bg-river-50 p-6">
        <div className="card p-10 text-center max-w-sm w-full">
          <PartyPopper className="w-14 h-14 text-sun-500 mx-auto" />
          <h2 className="text-2xl font-extrabold text-river-900 mt-4">{t('game.done')}</h2>
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400 mt-1">{es ? def.titleEs : def.title}</p>
          <div className="mt-6 space-y-2 text-left">
            <ScoreRow label={t('game.correct')} value={score.independentCorrect} color="text-river-600" />
            <ScoreRow label={t('game.prompted')} value={score.prompted} color="text-sun-600" />
            <ScoreRow label={t('game.wrong')} value={score.incorrect} color="text-stone-400" />
            <div className="border-t border-stone-100 pt-2 mt-3 text-sm font-bold text-stone-500">
              {score.roundsPlayed} {t('game.rounds').toLowerCase()} · {score.roundsPlayed ? Math.round((100 * score.independentCorrect) / score.roundsPlayed) : 0}% independent
            </div>
          </div>
          <button onClick={() => onExit(score)} className="btn-primary w-full mt-6">
            {t('game.exit')}
          </button>
        </div>
      </div>
    );
  }

  const gridClass = round.options.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2';

  return (
    <div className="min-h-screen bg-gradient-to-b from-river-50 to-stone-50 flex flex-col">
      <header className="bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button onClick={() => onExit(score)} className="btn-ghost !px-2.5 text-sm">
            <X className="w-4 h-4" /> {t('game.exit')}
          </button>
          <div className="font-extrabold text-stone-700 text-sm truncate px-2">
            {es ? def.titleEs : def.title}
          </div>
          <div className="text-sm font-bold text-stone-400 tabular-nums">
            {roundIdx + 1}/{def.rounds.length}
          </div>
        </div>
        <div className="h-1 bg-stone-100">
          <div className="h-full bg-river-500 transition-all" style={{ width: `${(roundIdx / def.rounds.length) * 100}%` }} />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 flex flex-col items-center">
        <div className={`text-center ${settings.a11y.largerText ? 'text-3xl' : 'text-2xl'} font-extrabold text-stone-800 ${settings.a11y.highContrast ? 'text-stone-900' : ''}`}>
          {es ? round.promptEs : round.prompt}
        </div>

        {(round.cue || round.cueEs) && (
          <div className="mt-5 px-6 py-4 rounded-2xl bg-white border-2 border-river-200 shadow-sm text-center text-2xl sm:text-3xl font-extrabold text-stone-800 tracking-wide">
            {es ? round.cueEs ?? round.cue : round.cue}
          </div>
        )}

        <div className={`grid ${gridClass} gap-4 mt-8 w-full ${settings.a11y.highContrast ? 'gap-5' : ''}`}>
          {round.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => answer(idx)}
              aria-label={opt.label || opt.emoji}
              className={`rounded-3xl border-4 transition-all duration-150 flex flex-col items-center justify-center gap-2 py-7 px-3 ${bigBtn} ${
                feedback !== 'none' && idx === round.correctIndex
                  ? 'border-river-500 bg-river-50 scale-[1.03]'
                  : chosen === idx && feedback === 'wrong'
                    ? 'border-coral-400 bg-coral-100/60'
                    : 'border-stone-200 bg-white hover:border-river-300 hover:scale-[1.02] active:scale-95'
              }`}
            >
              <span>{opt.emoji}</span>
              {round.showLabels && opt.label && (
                <span className="text-base font-extrabold text-stone-700 leading-tight">{opt.label}</span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-8 min-h-14">
          {feedback === 'correct' && (
            <div className="flex items-center gap-2 rounded-full bg-river-100 text-river-700 font-extrabold px-5 py-3">
              <Check className="w-5 h-5" /> {t('game.correct')}!
            </div>
          )}
          {feedback === 'wrong' && (
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <div className="rounded-full bg-coral-100 text-coral-700 font-extrabold px-5 py-3">
                {t('game.wrong')}
              </div>
              <button onClick={markPrompted} className="btn-secondary text-sm">
                <HandHeart className="w-4 h-4" /> {t('game.prompted')}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function ScoreRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center justify-between text-sm font-bold">
      <span className="text-stone-500">{label}</span>
      <span className={`tabular-nums ${color}`}>{value}</span>
    </div>
  );
}
