/* Goal-to-Play Engine
 * Converts structured therapeutic goals, support preferences, and conversational
 * edits into validated, reusable SessionPlan and AdventureGameConfig payloads.
 * Never executes arbitrary generated code — strictly schema-driven. */

import type { Discipline } from '@/lib/types';
import type { Language } from '@/lib/settings';
import { getCatalogGame, type GameCatalogEntry, type ThemeId } from '@/lib/gameCatalog';

export type DifficultyLevel = 'easy' | 'standard' | 'challenge';
export type AssistanceLevel = 'independent' | 'minimal' | 'moderate' | 'maximal' | 'visual-only';
export type DeliveryMode = 'hybrid' | 'digital' | 'physical';
export type ActivityType = 'game' | 'worksheet' | 'physical' | 'caregiver';

export interface AdventureGameConfig {
  id: string;
  gameId: string;
  title: string;
  titleEs: string;
  theme: ThemeId;
  difficulty: DifficultyLevel;
  rounds: number;
  choices: 2 | 3 | 4;
  visualClutter: 'low' | 'medium' | 'high';
  targetSize: 'standard' | 'large';
  language: Language;
  showHints: boolean;
  soundEnabled: boolean;
  reduceMotion: boolean;
  showTimer: boolean;
  speechMode?: 'sound-hunt' | 'sentence-builder' | 'following-directions' | 'wh-questions';
  targetSound?: string;
  customWords?: string[];
  goalLabel?: string;
  assistanceLevel?: AssistanceLevel;
}

export interface SessionActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  titleEs: string;
  discipline: Discipline;
  goalLabel: string;
  minutes: number;
  materials: string[];
  instructions: string[];
  cueingOptions: string[];
  simplifyTip: string;
  challengeTip: string;
  measurableCriteria: string;
  gameConfig?: AdventureGameConfig;
  worksheetId?: string;
  completed?: boolean;
  recordedSummary?: {
    trials: number;
    independent: number;
    prompted: number;
    incorrect: number;
    assistanceLevel: AssistanceLevel;
  };
}

export interface SessionPlan {
  id: string;
  title: string;
  summary: string;
  objectives: string[];
  discipline: Discipline | 'Multidisciplinary';
  ageYears: number;
  durationMinutes: number;
  theme: ThemeId;
  language: Language;
  difficulty: DifficultyLevel;
  assistanceLevel: AssistanceLevel;
  deliveryMode: DeliveryMode;
  materials: string[];
  interests: string[];
  caregiverCarryover: string[];
  items: SessionActivityItem[];
  source: 'remote-ai' | 'local-engine';
  sourceNote?: string;
  approved?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GuidedSessionInput {
  discipline: Discipline | 'Multidisciplinary';
  ageYears: number;
  developmentalLevel: 'emerging' | 'developing' | 'expanding';
  supportNeeds: string;
  functionalAbilities: string;
  communicationPref: string;
  goalsText: string;
  assistanceLevel: AssistanceLevel;
  sensoryPrefs: string;
  durationMinutes: number;
  materials: string;
  interests: string;
  language: Language;
  deliveryMode: DeliveryMode;
  difficulty: DifficultyLevel;
}

export const DEFAULT_GUIDED_INPUT: GuidedSessionInput = {
  discipline: 'OT',
  ageYears: 6,
  developmentalLevel: 'developing',
  supportNeeds: 'Moderate assistance with transitions and multi-step routines',
  functionalAbilities: 'Engages well with visual supports and preferred themes',
  communicationPref: 'Spoken words + visual cues',
  goalsText: 'Dressing sequencing, bilateral coordination, and following 3-step directions',
  assistanceLevel: 'moderate',
  sensoryPrefs: 'Calm colors, low clutter, movement break welcome',
  durationMinutes: 30,
  materials: 'Crayons, paper, iPad',
  interests: 'Dinosaurs',
  language: 'en',
  deliveryMode: 'hybrid',
  difficulty: 'standard',
};

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function detectTheme(text: string, fallback: ThemeId = 'river'): ThemeId {
  const l = text.toLowerCase();
  if (/dino|t-?rex|fossil|jurassic|dinosaurio/.test(l)) return 'dinosaurs';
  if (/ocean|sea|whale|fish|beach|mar|oc[eé]ano|ballena/.test(l)) return 'ocean';
  if (/space|rocket|planet|moon|star|espacio|cohete|planeta/.test(l)) return 'space';
  if (/garden|flower|bug|farm|plant|jard[ií]n|flor/.test(l)) return 'garden';
  if (/river|forest|camp|r[ií]o|bosque/.test(l)) return 'river';
  return fallback;
}

export function createDefaultGameConfig(
  entry: GameCatalogEntry,
  overrides?: Partial<AdventureGameConfig>
): AdventureGameConfig {
  const diff = overrides?.difficulty ?? 'standard';
  const baseChoices: 2 | 3 | 4 = diff === 'easy' ? 2 : diff === 'challenge' ? 4 : 3;
  const baseRounds = diff === 'easy' ? 4 : diff === 'challenge' ? 8 : 6;
  return {
    id: overrides?.id ?? uid('gcfg'),
    gameId: entry.id,
    title: entry.title,
    titleEs: entry.titleEs,
    theme: overrides?.theme ?? 'river',
    difficulty: diff,
    rounds: overrides?.rounds ?? baseRounds,
    choices: overrides?.choices ?? baseChoices,
    visualClutter: overrides?.visualClutter ?? (diff === 'easy' ? 'low' : diff === 'challenge' ? 'high' : 'medium'),
    targetSize: overrides?.targetSize ?? (diff === 'easy' ? 'large' : 'standard'),
    language: overrides?.language ?? 'en',
    showHints: overrides?.showHints ?? diff !== 'challenge',
    soundEnabled: overrides?.soundEnabled ?? true,
    reduceMotion: overrides?.reduceMotion ?? false,
    showTimer: overrides?.showTimer ?? false,
    speechMode: overrides?.speechMode ?? (entry.variant === 'following-directions' ? 'following-directions' : 'sound-hunt'),
    targetSound: overrides?.targetSound ?? 's',
    customWords: overrides?.customWords ?? [],
    goalLabel: overrides?.goalLabel ?? entry.skills[0],
    assistanceLevel: overrides?.assistanceLevel ?? 'minimal',
  };
}

function makeGameItem(
  gameId: string,
  opts: {
    theme: ThemeId;
    difficulty: DifficultyLevel;
    language: Language;
    minutes: number;
    assistance: AssistanceLevel;
    goalLabel?: string;
    speechMode?: AdventureGameConfig['speechMode'];
    targetSound?: string;
    visualClutter?: AdventureGameConfig['visualClutter'];
  }
): SessionActivityItem {
  const entry = getCatalogGame(gameId) ?? getCatalogGame('river-rescue')!;
  const es = opts.language === 'es';
  const cfg = createDefaultGameConfig(entry, {
    theme: opts.theme,
    difficulty: opts.difficulty,
    language: opts.language,
    assistanceLevel: opts.assistance,
    goalLabel: opts.goalLabel ?? entry.skills[0],
    speechMode: opts.speechMode,
    targetSound: opts.targetSound,
    visualClutter: opts.visualClutter,
  });
  return {
    id: uid('act'),
    type: 'game',
    title: entry.title,
    titleEs: entry.titleEs,
    discipline: entry.disciplines[0],
    goalLabel: opts.goalLabel ?? entry.skills[0],
    minutes: opts.minutes,
    materials: ['iPad / touchscreen or desktop'],
    instructions: [
      es ? `Abre ${entry.titleEs} con el tema ${opts.theme}.` : `Launch ${entry.title} with the ${opts.theme} theme.`,
      es ? 'Modela el primer paso si el estudiante lo necesita.' : 'Model the first round if helpful; wait 3–5 seconds for independent response.',
      es ? 'Usa el panel adaptable para ajustar pistas o complejidad en vivo.' : 'Use the therapist adaptation panel to adjust choices, clutter, or hints live.',
      ...(entry.clinicalNote ? [entry.clinicalNote] : []),
    ],
    cueingOptions: ['Visual highlight', 'Verbal prompt', 'Gestural cue', '3–5s time delay'],
    simplifyTip: 'Lower difficulty to Easy (2 choices, large targets, low clutter, hints on).',
    challengeTip: 'Raise to Challenge (4 choices, more steps, hints faded).',
    measurableCriteria: entry.measurableCriteria,
    gameConfig: cfg,
  };
}

function makePhysicalItem(
  title: string,
  titleEs: string,
  discipline: Discipline,
  goalLabel: string,
  minutes: number,
  materials: string[],
  instructions: string[],
  criteria: string
): SessionActivityItem {
  return {
    id: uid('act'),
    type: 'physical',
    title,
    titleEs,
    discipline,
    goalLabel,
    minutes,
    materials,
    instructions,
    cueingOptions: ['Hand-under-hand', 'Demonstration', 'Visual step strip', 'Verbal cue'],
    simplifyTip: 'Reduce step count and allow seated support or shorter rounds.',
    challengeTip: 'Fade cues and add a dual-task or carry step.',
    measurableCriteria: criteria,
  };
}

function makeWorksheetItem(
  worksheetId: string,
  title: string,
  titleEs: string,
  discipline: Discipline,
  goalLabel: string,
  minutes: number,
  materials: string[]
): SessionActivityItem {
  return {
    id: uid('act'),
    type: 'worksheet',
    title,
    titleEs,
    discipline,
    goalLabel,
    minutes,
    materials,
    instructions: [
      `Preview and print "${title}" before tabletop practice.`,
      'Fold or mask extra rows if visual load feels busy.',
      'Pair with hands-on materials (crayons, scissors, stickers) for physical motor practice.',
    ],
    cueingOptions: ['Highlight start dot', 'Model 1 item', 'Visual boundary'],
    simplifyTip: 'Cover bottom half of sheet; complete 2–3 items with praise.',
    challengeTip: 'Complete full page with faded verbal cueing.',
    measurableCriteria: `Completes ${goalLabel.toLowerCase()} sheet with recorded assistance level.`,
    worksheetId,
  };
}

function scaleItemMinutes(items: SessionActivityItem[], targetMinutes: number): SessionActivityItem[] {
  if (!items.length) return items;
  const sum = items.reduce((s, a) => s + a.minutes, 0) || 1;
  const ratio = targetMinutes / sum;
  const scaled = items.map((a) => ({ ...a, minutes: Math.max(3, Math.round(a.minutes * ratio)) }));
  const nextSum = scaled.reduce((s, a) => s + a.minutes, 0);
  const diff = targetMinutes - nextSum;
  if (diff !== 0) {
    scaled[scaled.length - 1].minutes = Math.max(3, scaled[scaled.length - 1].minutes + diff);
  }
  return scaled;
}

export function buildPlanFromGuided(input: GuidedSessionInput): SessionPlan {
  const combined = `${input.goalsText} ${input.supportNeeds} ${input.functionalAbilities} ${input.interests}`.toLowerCase();
  const theme = detectTheme(combined, 'river');
  const es = input.language === 'es';
  const lowClutter = /clutter|sensory|calm|low|overwhelm/.test(input.sensoryPrefs.toLowerCase());
  const noSupplies = /no supplies|nothing|sin materiales|none/.test(input.materials.toLowerCase());
  const hasScissors = /scissor|tijera/.test(input.materials.toLowerCase());
  const hasCrayons = /crayon|paper|marker|crayón|papel/.test(input.materials.toLowerCase()) && !noSupplies;

  const items: SessionActivityItem[] = [];
  const objectives: string[] = [];

  // Match requested goals to genuinely playable games + physical + printable items
  if (/dress|button|zipper|cloth|vestir|botón|cierres/.test(combined)) {
    objectives.push('Sequence weather-appropriate clothing and simulate fastener steps.');
    if (input.deliveryMode !== 'physical') {
      items.push(makeGameItem('dress-up', { theme, difficulty: input.difficulty, language: input.language, minutes: 8, assistance: input.assistanceLevel, goalLabel: 'Dressing Knowledge & Sequencing' }));
    }
    if (input.deliveryMode !== 'digital') {
      items.push(makePhysicalItem(
        'Hands-On Fastener Practice',
        'Práctica Real de Cierres y Botones',
        'OT',
        'Physical Dressing & Bilateral Use',
        7,
        noSupplies ? ['child’s own jacket or shoe'] : ['jacket with zipper', 'button shirt'],
        ['Use both hands together: helper hand stabilizes the fabric while the working hand pulls.', 'Practice 2–3 real snaps or zippers after the simulated game.'],
        'Demonstrates bilateral stabilization during real clothing fasteners with recorded assistance level.'
      ));
    }
  }

  if (/money|budget|coin|shop|market|dollar|change|dinero|moneda|compras/.test(combined)) {
    objectives.push('Practice functional budgeting, coin/bill selection, and checkout steps.');
    items.push(makeGameItem('little-river-market', { theme, difficulty: input.difficulty, language: input.language, minutes: 10, assistance: input.assistanceLevel, goalLabel: 'Money Management & IADLs' }));
  }

  if (/morning|routine|brush|teeth|hygiene|rutina|mañana|dientes/.test(combined)) {
    objectives.push('Organize daily routine steps with visual schedule supports.');
    items.push(makeGameItem('morning-routine', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Daily Routine Sequencing' }));
  }

  if (/kitchen|cook|recipe|snack|cocina|receta/.test(combined)) {
    objectives.push('Sequence snack preparation steps and identify safe kitchen choices.');
    items.push(makeGameItem('kitchen', { theme, difficulty: input.difficulty, language: input.language, minutes: 8, assistance: input.assistanceLevel, goalLabel: 'Kitchen IADL Sequencing' }));
  }

  if (/laundry|sock|wash|ropa|lavar/.test(combined)) {
    objectives.push('Sort laundry items and order wash-dry-fold routines.');
    items.push(makeGameItem('laundry', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Laundry Sequencing' }));
  }

  if (/direction|3-step|two-step|multi-step|listen|instrucciones|receptive/.test(combined)) {
    objectives.push('Follow multi-step directions with adjustable visual/verbal cues.');
    items.push(makeGameItem('raft-route', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Following Directions', speechMode: 'following-directions' }));
  }

  if (/\/([srlkftpbmg])\//i.test(combined) || /artic|speech|sound|wh-question|sentence|habla|sonido|oraci/.test(combined)) {
    const soundMatch = combined.match(/\/([srlkftpbmg])\//i);
    objectives.push('Practice targeted speech/language prompts with clinician-recorded accuracy.');
    items.push(makeGameItem('speech-safari', { theme, difficulty: input.difficulty, language: input.language, minutes: 8, assistance: input.assistanceLevel, goalLabel: 'Speech & Language Targets', targetSound: soundMatch?.[1] ?? 's', speechMode: 'sound-hunt' }));
  }

  if (/bilateral|visual motor|handwriting|prewriting|trace|color|scissor|fine motor|motricidad|trazar|recortar/.test(combined)) {
    objectives.push('Build bilateral hand coordination and visual-motor control.');
    if (input.deliveryMode !== 'physical' && items.length < 4) {
      items.push(makeGameItem('rainbow-cove', { theme, difficulty: input.difficulty, language: input.language, minutes: 8, assistance: input.assistanceLevel, goalLabel: 'Visual-Motor & Prewriting' }));
    }
    if (input.deliveryMode !== 'digital' && (hasCrayons || hasScissors)) {
      items.push(makeWorksheetItem(
        hasScissors ? 'scis' : 'lazy',
        hasScissors ? 'Snip and Cut' : 'Lazy Eight Glide',
        hasScissors ? 'Cortar con Tijeras' : 'Trazo del Ocho',
        'OT',
        hasScissors ? 'Scissor Skills & Bilateral Use' : 'Bilateral Coordination',
        6,
        hasScissors ? ['safety scissors', 'paper'] : ['crayons', 'paper']
      ));
    }
  }

  if (/scan|figure-ground|attention|search|buscar|atención/.test(combined)) {
    objectives.push('Strengthen visual scanning and figure-ground discrimination.');
    items.push(makeGameItem('river-rescue', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Visual Scanning', visualClutter: lowClutter ? 'low' : 'medium' }));
  }

  if (/social|friend|boundary|advocacy|emotion|feel|emoción|amistad|turno/.test(combined)) {
    objectives.push('Explore respectful social scenarios and self-advocacy choices.');
    items.push(makeGameItem('friendship-island', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Social Participation & Self-Advocacy' }));
  }

  if (/safety|crosswalk|sign|seguridad/.test(combined)) {
    objectives.push('Identify everyday safety signs and safe decision-making.');
    items.push(makeGameItem('safety-town', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Safety Awareness' }));
  }

  if (/sort|match|categor|clasific|igualar|aba/.test(combined) && items.length < 3) {
    objectives.push('Practice sorting and functional categorization.');
    items.push(makeGameItem('treasure-sort', { theme, difficulty: input.difficulty, language: input.language, minutes: 7, assistance: input.assistanceLevel, goalLabel: 'Categorization & Matching' }));
  }

  if (/memory|memoria/.test(combined)) {
    items.push(makeGameItem('memory-lagoon', { theme, difficulty: input.difficulty, language: input.language, minutes: 6, assistance: input.assistanceLevel, goalLabel: 'Working Memory' }));
  }

  // Ensure a rich, well-rounded session even for brief inputs
  if (items.length === 0) {
    objectives.push('Support engagement, sequencing, and visual-motor participation.');
    items.push(makeGameItem('dress-up', { theme, difficulty: input.difficulty, language: input.language, minutes: 8, assistance: input.assistanceLevel }));
    items.push(makeGameItem('river-rescue', { theme, difficulty: input.difficulty, language: input.language, minutes: 8, assistance: input.assistanceLevel, visualClutter: lowClutter ? 'low' : 'medium' }));
    if (input.deliveryMode !== 'digital') {
      items.push(makePhysicalItem(
        'Animal Walk Warm-Up',
        'Calentamiento de Animales',
        'PT',
        'Bilateral & Core Readiness',
        5,
        ['open floor space'],
        ['Do 3 bear walks, 3 crab steps, and 5 slow breaths before tabletop or screen play.'],
        'Participates in movement transition break prior to tabletop activity.'
      ));
    }
  }

  const trimmedItems = scaleItemMinutes(items.slice(0, 5), Math.max(10, Math.min(90, input.durationMinutes)));
  const totalMin = trimmedItems.reduce((s, a) => s + a.minutes, 0);
  const interestList = input.interests.split(',').map((s) => s.trim()).filter(Boolean);
  const matList = noSupplies ? ['No supplies required'] : input.materials.split(',').map((s) => s.trim()).filter(Boolean);

  return {
    id: uid('plan'),
    title: es
      ? `Sesión ${input.discipline} · ${input.ageYears} años (${theme})`
      : `${input.discipline} Session · ${input.ageYears}y (${theme.charAt(0).toUpperCase() + theme.slice(1)})`,
    summary: es
      ? `${totalMin} min · Nivel ${input.difficulty} · Apoyo ${input.assistanceLevel} · Tema: ${theme}`
      : `${totalMin} min · ${input.difficulty} difficulty · ${input.assistanceLevel} cueing · ${theme} theme`,
    objectives: objectives.length ? objectives : ['Support individualized therapy goals using play-based engagement.'],
    discipline: input.discipline,
    ageYears: input.ageYears,
    durationMinutes: totalMin,
    theme,
    language: input.language,
    difficulty: input.difficulty,
    assistanceLevel: input.assistanceLevel,
    deliveryMode: input.deliveryMode,
    materials: matList,
    interests: interestList,
    caregiverCarryover: [
      es
        ? 'Practica un paso de la rutina diaria en casa dando 3–5 segundos antes de ayudar.'
        : 'Invite your child to try one daily-routine step at home with a calm 3–5 second pause before stepping in.',
      es
        ? 'Ofrece elecciones reales ("¿camiseta azul o verde?") para apoyar la autonomía.'
        : 'Offer meaningful choices ("blue shirt or green shirt?") to reinforce self-advocacy and assent.',
    ],
    items: trimmedItems,
    source: 'local-engine',
    sourceNote: 'Generated by the deterministic local Goal-to-Play engine (no external AI key required).',
    approved: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function modifySessionPlan(current: SessionPlan, instruction: string): { plan: SessionPlan; changes: string[] } {
  const lower = instruction.toLowerCase();
  const changes: string[] = [];
  let items: SessionActivityItem[] = current.items.map((it) => ({
    ...it,
    instructions: [...it.instructions],
    cueingOptions: [...it.cueingOptions],
    materials: [...it.materials],
    gameConfig: it.gameConfig ? { ...it.gameConfig } : undefined,
  }));
  let difficulty = current.difficulty;
  let theme = current.theme;
  let language = current.language;
  let materials = [...current.materials];
  let durationMinutes = current.durationMinutes;

  // Theme change
  if (/dino|ocean|sea|space|garden|river|forest|dinosaurio|oc[eé]ano|espacio|jard[ií]n/.test(lower)) {
    const nextTheme = detectTheme(lower, theme);
    if (nextTheme !== theme || /theme|tema/.test(lower)) {
      theme = nextTheme;
      items = items.map((it) => (it.gameConfig ? { ...it, gameConfig: { ...it.gameConfig, theme } } : it));
      changes.push(`Updated theme to ${theme}`);
    }
  }

  // Difficulty change
  if (/easier|simpler|less hard|lower difficulty|m[aá]s f[aá]cil/.test(lower)) {
    difficulty = 'easy';
    items = items.map((it) =>
      it.gameConfig
        ? { ...it, gameConfig: { ...it.gameConfig, difficulty: 'easy', choices: 2, rounds: 4, visualClutter: 'low', targetSize: 'large', showHints: true } }
        : it
    );
    changes.push('Lowered difficulty to Easy (2 choices, large targets, low clutter, hints on)');
  } else if (/harder|increase.*difficult|challeng|tougher|m[aá]s dif[ií]cil/.test(lower)) {
    difficulty = 'challenge';
    items = items.map((it) =>
      it.gameConfig
        ? { ...it, gameConfig: { ...it.gameConfig, difficulty: 'challenge', choices: 4, rounds: 8, visualClutter: 'high', showHints: false } }
        : it
    );
    changes.push('Increased difficulty to Challenge (4 choices, 8 rounds, hints faded)');
  }

  // Language switch
  if (/spanish|espa[ñn]ol/.test(lower)) {
    language = 'es';
    items = items.map((it) => (it.gameConfig ? { ...it, gameConfig: { ...it.gameConfig, language: 'es' } } : it));
    changes.push('Switched game & session language to Spanish');
  } else if (/english|ingl[eé]s/.test(lower)) {
    language = 'en';
    items = items.map((it) => (it.gameConfig ? { ...it, gameConfig: { ...it.gameConfig, language: 'en' } } : it));
    changes.push('Switched game & session language to English');
  }

  // Visually accessible instructions
  if (/visual|accessible|clutter|larger|big text|bigger|accesib/.test(lower)) {
    items = items.map((it) =>
      it.gameConfig
        ? { ...it, gameConfig: { ...it.gameConfig, visualClutter: 'low', targetSize: 'large', showHints: true, reduceMotion: true } }
        : { ...it, cueingOptions: [...new Set(['Visual step strip', 'High-contrast card', ...it.cueingOptions])] }
    );
    changes.push('Made activities more visually accessible (low clutter, large targets, hints on, reduced motion)');
  }

  // Add dressing activity
  if (/add.*dress|dressing|vestir/.test(lower) && !items.some((i) => i.gameConfig?.gameId === 'dress-up')) {
    items.push(makeGameItem('dress-up', { theme, difficulty, language, minutes: 8, assistance: current.assistanceLevel }));
    changes.push('Added Dress-Up Adventure');
  }

  // Add money management game
  if (/money|market|shop|budget|coin|dinero|mercado/.test(lower) && !items.some((i) => i.gameConfig?.gameId === 'little-river-market')) {
    items.push(makeGameItem('little-river-market', { theme, difficulty, language, minutes: 8, assistance: current.assistanceLevel }));
    changes.push('Added Little River Market (money management game)');
  }

  // Add coloring / Rainbow Cove
  if (/color|draw|art|rainbow|colorear/.test(lower) && !items.some((i) => i.gameConfig?.gameId === 'rainbow-cove')) {
    items.push(makeGameItem('rainbow-cove', { theme, difficulty, language, minutes: 7, assistance: current.assistanceLevel }));
    changes.push('Added Rainbow Cove Art Studio');
  }

  // Add sensory / movement break
  if (/sensory|break|movement|heavy work|descanso|movimiento/.test(lower)) {
    items.push(makePhysicalItem(
      'Calm Movement Break',
      'Descanso de Movimiento Tranquilo',
      'OT',
      'Regulation & Readiness',
      4,
      ['no supplies needed'],
      ['Try 5 wall pushes, 5 shoulder rolls, and 3 slow river breaths together.'],
      'Returns to task in a calm, ready state.'
    ));
    changes.push('Added a no-supplies movement/regulation break');
  }

  // Replace worksheet with interactive game
  if (/replace.*worksheet|swap.*worksheet|instead of.*worksheet|game instead/.test(lower)) {
    const wsIdx = items.findIndex((i) => i.type === 'worksheet');
    if (wsIdx >= 0) {
      const old = items[wsIdx];
      items[wsIdx] = makeGameItem(old.discipline === 'OT' ? 'rainbow-cove' : old.discipline === 'SLP' ? 'speech-safari' : 'treasure-sort', {
        theme,
        difficulty,
        language,
        minutes: old.minutes,
        assistance: current.assistanceLevel,
        goalLabel: old.goalLabel,
      });
      changes.push(`Replaced worksheet "${old.title}" with interactive game "${items[wsIdx].title}"`);
    } else {
      items.push(makeGameItem('rainbow-cove', { theme, difficulty, language, minutes: 6, assistance: current.assistanceLevel }));
      changes.push('Added Rainbow Cove interactive studio game');
    }
  }

  // No-supplies physical activity
  if (/no supplies|without supplies|nothing|zero supplies|sin materiales/.test(lower)) {
    items.push(makePhysicalItem(
      'No-Supplies River Simon Says',
      'Simón Dice del Río (Sin Materiales)',
      'OT',
      'Motor Planning & Following Directions',
      5,
      ['No supplies required'],
      ['Give playful 1–3 step movement prompts ("touch your knees, clap twice, freeze like a turtle!").', 'Let the child lead a round next to build autonomy.'],
      'Follows multi-step movement cues without external props.'
    ));
    materials = ['No supplies required'];
    changes.push('Added a no-supplies physical movement activity');
  }

  // Duration change
  const minMatch = lower.match(/(\d{1,3})[\s-]*(?:min(?:ute)?s?|minutos?)/);
  if (minMatch) {
    const target = Math.max(10, Math.min(90, parseInt(minMatch[1], 10)));
    durationMinutes = target;
    items = scaleItemMinutes(items, target);
    changes.push(`Rescaled session to ${target} minutes`);
  } else if (/shorten|shorter|quick|m[aá]s corto/.test(lower)) {
    durationMinutes = Math.max(10, current.durationMinutes - 10);
    items = scaleItemMinutes(items, durationMinutes);
    changes.push(`Shortened session to ${durationMinutes} minutes`);
  }

  const finalSum = items.reduce((s, a) => s + a.minutes, 0);
  const updated: SessionPlan = {
    ...current,
    summary: `${finalSum} min · ${difficulty} difficulty · ${current.assistanceLevel} cueing · ${theme} theme`,
    theme,
    difficulty,
    language,
    materials,
    durationMinutes: finalSum,
    items,
    updatedAt: new Date().toISOString(),
  };
  return { plan: updated, changes };
}
