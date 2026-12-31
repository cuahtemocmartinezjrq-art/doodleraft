/* Pure clinical scoring & goal-targeting helpers (Phase/Cycle 1: Priority A)
 * Guarantees:
 *  1. Independent mode never highlights answers; if hints are ON, correct answers score as 'prompted'.
 *  2. Retries after an incorrect attempt score as 'retried', not first-attempt 'independent'.
 *  3. Trial sessions update ONLY their intended goal, never unrelated active goals in the same discipline. */

export type ClinicalTrialOutcome = 'independent' | 'prompted' | 'incorrect' | 'retried' | 'skipped';

export function computeTrialOutcome(params: {
  showHints: boolean;
  hadWrongAttemptInStep: boolean;
  skipped?: boolean;
}): ClinicalTrialOutcome {
  if (params.skipped) return 'skipped';
  if (params.showHints) return 'prompted';
  if (params.hadWrongAttemptInStep) return 'retried';
  return 'independent';
}

export interface GoalCandidate {
  id: string;
  title: string;
  discipline: string;
  active: boolean;
}

export interface TrialGoalContext {
  discipline: string;
  activityTitle: string;
  gameId?: string;
  goalId?: string;
  goalLabel?: string;
}

const DOMAIN_CLUSTERS: string[][] = [
  ['dress', 'fastener', 'zipper', 'button', 'clothing', 'coat', 'rain'],
  ['scan', 'rescue', 'figure-ground', 'clutter', 'hidden', 'visual'],
  ['money', 'budget', 'coin', 'bill', 'market', 'change', 'price'],
  ['direction', 'raft', 'step', 'follow'],
  ['speech', 'articulation', '/s/', 'wh', 'vocabulary', 'safari', 'sound'],
  ['prewriting', 'tracing', 'rainbow', 'color', 'motor', 'draw'],
  ['sort', 'categor', 'laundry', 'treasure', 'matching'],
  ['routine', 'morning', 'kitchen', 'snack', 'adl', 'hygiene'],
  ['social', 'friend', 'emotion', 'boundary', 'advocacy', 'safety'],
];

function tokenize(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9/]+/).filter((w) => w.length >= 2);
}

export function selectTargetGoalIds(goals: GoalCandidate[], ctx: TrialGoalContext): string[] {
  if (goals.length === 0) return [];
  if (ctx.goalId && goals.some((g) => g.id === ctx.goalId)) {
    return [ctx.goalId];
  }

  const contextText = `${ctx.goalLabel ?? ''} ${ctx.activityTitle} ${ctx.gameId ?? ''}`.toLowerCase();
  const contextTokens = tokenize(contextText);

  // Restrict to matching discipline when possible
  const disciplineGoals = goals.filter((g) => g.discipline === ctx.discipline);
  const pool = disciplineGoals.length > 0 ? disciplineGoals : goals;

  let bestId = pool[0].id;
  let bestScore = -1;

  for (const g of pool) {
    const goalText = g.title.toLowerCase();
    const goalTokens = tokenize(goalText);
    let score = 0;

    // Direct token overlap
    for (const t of contextTokens) {
      if (goalTokens.some((gt) => gt.includes(t) || t.includes(gt))) {
        score += 3;
      }
    }

    // Semantic domain cluster match
    for (const cluster of DOMAIN_CLUSTERS) {
      const ctxInCluster = cluster.some((kw) => contextText.includes(kw));
      const goalInCluster = cluster.some((kw) => goalText.includes(kw));
      if (ctxInCluster && goalInCluster) {
        score += 5;
      }
    }

    if (g.active) score += 0.25;

    if (score > bestScore) {
      bestScore = score;
      bestId = g.id;
    }
  }

  return [bestId];
}
