/* Pluggable assistant provider architecture.
   - RemoteAssistantProvider calls a server-side endpoint (Supabase Edge Function
     by default) where free-tier LLM API keys (Gemini, Groq, OpenRouter) stay
     strictly server-side.
   - LocalRuleProvider is a transparent, deterministic on-device rule engine that
     supports full plan generation AND conversational modifications when offline
     or when no server-side API key is configured.
   Neither provider simulates AI or fabricates responses. All outputs are drafts
   for licensed clinician review. */

import { GOAL_CATEGORIES, MODIFICATIONS, kbByDiscipline, type KBGoalCategory } from '@/lib/knowledge';
import { WORKSHEETS } from '@/lib/worksheets';
import { getCopilotEndpoint, isSupabaseEdgeEndpoint, supabaseAnonKey } from '@/lib/supabase';
import type { Discipline } from '@/lib/types';
import type { Language } from '@/lib/settings';

export type GameKind =
  | 'sorting'
  | 'following-directions'
  | 'sentence-builder'
  | 'matching'
  | 'sound-hunt'
  | 'patterns';

export interface PlanActivity {
  title: string;
  titleEs?: string;
  goalCategoryId: string;
  minutes: number;
  materials: string[];
  steps: string[];
  stepsEs: string[];
  modificationIds: string[];
}

export interface GameConfig {
  id?: string;
  kind: GameKind;
  title: string;
  titleEs: string;
  goalCategoryId: string;
  rounds: number;
  difficulty: 1 | 2 | 3;
  /** Declarative payload — validated by the game engine, never executed. */
  payload: Record<string, unknown>;
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface PlanRequest {
  freeText: string;
  language: Language;
  difficulty: 'easy' | 'standard' | 'challenge';
  patientId?: string;
  currentPlan?: PlanResult | null;
  history?: ConversationTurn[];
}

export interface PlanResult {
  reply?: string;
  patientSummary: string;
  goalCategoryIds: string[];
  activities: PlanActivity[];
  gameConfigs: GameConfig[];
  worksheetIds: string[];
  modifications: string[];
  soapDraft: string;
  notes: string[];
}

export type AssistantMode = 'auto' | 'local';

export type AssistantErrorCode =
  | 'NO_ENDPOINT'
  | 'NO_PROVIDER_CONFIGURED'
  | 'RATE_LIMITED'
  | 'AUTH_ERROR'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'INVALID_RESPONSE'
  | 'SERVER_ERROR';

export class AssistantError extends Error {
  code: AssistantErrorCode;
  status?: number;
  retryable: boolean;

  constructor(code: AssistantErrorCode, message: string, options?: { status?: number; retryable?: boolean }) {
    super(message);
    this.name = 'AssistantError';
    this.code = code;
    this.status = options?.status;
    this.retryable = options?.retryable ?? true;
  }
}

export interface PlanMeta {
  source: 'remote-ai' | 'local-rules';
  providerId: string;
  providerLabel: string;
  model?: string;
  latencyMs: number;
  fallbackReason?: string;
  errorCode?: AssistantErrorCode;
  retryable?: boolean;
  wasModification?: boolean;
}

export interface PlanResponse {
  plan: PlanResult;
  meta: PlanMeta;
}

export interface RemoteHealthStatus {
  endpoint: string | null;
  state: 'unconfigured' | 'ready' | 'missing-key' | 'unreachable';
  activeProvider?: string | null;
  configuredProviders?: string[];
  message?: string;
}

export interface AssistantProvider {
  id: string;
  label: string;
  plan(req: PlanRequest): Promise<PlanResult>;
}

const REQUEST_TIMEOUT_MS = 25_000;

const ALLOWED_GAME_KINDS: GameKind[] = [
  'sorting',
  'following-directions',
  'sentence-builder',
  'matching',
  'sound-hunt',
  'patterns',
];

const ALLOWED_CATEGORIES = ['animals', 'food', 'vehicles', 'nature', 'feelings'] as const;
const ALLOWED_SOUNDS = ['s', 'r', 'l', 'k', 'f', 't', 'p', 'b', 'm', 'g'] as const;

/* ---------- parsing helpers (rule-based, local) ---------- */

const AGE_RE = /(?:(\d{1,2})[\s-]*(?:years?|yrs?|yo|y\.?o\.?|a[ñn]os?)|(?:age|edad)\s*:?\s*(\d{1,2}))/i;
const DURATION_RE = /(\d{1,3})[\s-]*(?:min(?:ute)?s?|minutos?|m\b)/i;
const ROUNDS_RE = /(\d{1,2})[\s-]*(?:rounds?|rondas?|trials?|intentos?|items?|preguntas?)/i;
const SOUND_RE = /\/([srlkftpbmg]|sh|ch|th)\//i;

const DISC_WORDS: Record<Discipline, string[]> = {
  OT: [
    'fine motor', 'sensory', 'handwriting', 'scissor', 'cut', 'cutting', 'grasp', 'pinch',
    'self-care', 'regulation', 'calm', 'visual motor', 'maze', 'tracing', 'trace', 'button',
    'zipper', 'dressing', 'midline', 'bilateral', 'putty', 'bead', 'pencil', 'crayon', 'ot',
    'motricidad fina', 'escritura', 'tijeras', 'recortar', 'autocuidado', 'autorregulación', 'regulación',
  ],
  SLP: [
    'articulation', 'artic', 'speech', 'language', 'phonolog', 'sentence', 'syntax', 'vocabulary',
    'fluency', 'pragmatic', 'social', 'blend', 'cluster', 'lisp', 'stutter', 'sound', 'word',
    'direction', 'receptive', 'expressive', 'wh-question', 'talk', 'speak', 'slp', 'feeling',
    'habla', 'lenguaje', 'articulación', 'vocabulario', 'oración', 'oraciones', 'instrucciones', 'sonido',
  ],
  PT: [
    'balance', 'gross motor', 'walking', 'walk', 'stair', 'strength', 'jump', 'hop', 'obstacle',
    'coordination', 'animal walk', 'posture', 'core', 'pt',
    'equilibrio', 'marcha', 'fuerza', 'motricidad gruesa', 'saltar', 'obstáculos',
  ],
  ABA: [
    'mand', 'request', 'behavior', 'token', 'reinforc', 'matching', 'match', 'sort', 'sorting',
    'pattern', 'schedule', 'first/then', 'first then', 'transition', 'aba',
    'solicitud', 'conducta', 'fichas', 'horario', 'transición', 'patrón', 'patrones', 'igualar',
  ],
};

function inferDisciplines(text: string): Discipline[] {
  const lower = text.toLowerCase();
  const hits: Discipline[] = [];
  for (const d of Object.keys(DISC_WORDS) as Discipline[]) {
    const matched = DISC_WORDS[d].some((w) => {
      if (w.length <= 3) {
        return new RegExp(`\\b${w}\\b`, 'i').test(lower);
      }
      return lower.includes(w);
    });
    if (matched) hits.push(d);
  }
  if (SOUND_RE.test(text) && !hits.includes('SLP')) hits.unshift('SLP');
  return hits.length ? hits : ['OT'];
}

function inferAge(text: string): number | null {
  const m = text.match(AGE_RE);
  if (m) {
    const n = parseInt(m[1] ?? m[2], 10);
    if (!Number.isNaN(n)) return Math.max(1, Math.min(21, n));
  }
  return null;
}

function inferMinutes(text: string): number | null {
  const m = text.match(DURATION_RE);
  if (m) {
    const n = parseInt(m[1], 10);
    if (!Number.isNaN(n)) return Math.max(10, Math.min(60, n));
  }
  return null;
}

function inferRounds(text: string): number | null {
  const m = text.match(ROUNDS_RE);
  if (m) {
    const n = parseInt(m[1], 10);
    if (!Number.isNaN(n)) return Math.max(3, Math.min(20, n));
  }
  return null;
}

function inferSound(text: string): string | null {
  const m = text.match(SOUND_RE);
  if (m) {
    const raw = m[1].toLowerCase();
    const mapped = raw === 'sh' || raw === 'ch' ? 's' : raw === 'th' ? 't' : raw;
    if ((ALLOWED_SOUNDS as readonly string[]).includes(mapped)) return mapped;
  }
  const blend = text.toLowerCase().match(/\b([srlkft])\s*(?:blends?|sounds?|words?|sonidos?)\b/);
  if (blend) return blend[1];
  return null;
}

function inferCategory(text: string): string | null {
  const lower = text.toLowerCase();
  if (/animal|dog|cat|bear|frog|animal|perro|gato|oso|rana/.test(lower)) return 'animals';
  if (/food|snack|fruit|eat|pizza|apple|comida|fruta|manzana/.test(lower)) return 'food';
  if (/vehicle|car|truck|bus|train|plane|veh[ií]culo|coche|cami[oó]n|tren|avi[oó]n/.test(lower)) return 'vehicles';
  if (/nature|star|sun|moon|flower|tree|rainbow|naturaleza|estrella|sol|luna|flor/.test(lower)) return 'nature';
  if (/feeling|emotion|happy|sad|angry|calm|emoci[oó]n|sentimiento|feliz|triste|calma/.test(lower)) return 'feelings';
  return null;
}

function inferGameKind(text: string): GameKind | null {
  const lower = text.toLowerCase();
  if (/sound[\s-]*hunt|phoneme|articulation game|caza de sonidos/.test(lower)) return 'sound-hunt';
  if (/pattern|sequence|patr[oó]n|secuencia/.test(lower)) return 'patterns';
  if (/sort|categor|clasific|ordenar/.test(lower)) return 'sorting';
  if (/sentence|syntax|build a sentence|oraci[oó]n|oraciones/.test(lower)) return 'sentence-builder';
  if (/follow(?:ing)?[\s-]*dir|listen|instrucciones|escucha/.test(lower)) return 'following-directions';
  if (/match|memory|emparej|igualar/.test(lower)) return 'matching';
  return null;
}

function inferSupplies(text: string): string[] {
  const lower = text.toLowerCase();
  const supplies: string[] = [];
  const table: [string, string][] = [
    ['crayon', 'crayons'], ['marker', 'markers'], ['paper', 'paper'], ['scissor', 'scissors'],
    ['putty', 'therapy putty'], ['bead', 'beads'], ['ball', 'ball'], ['bubble', 'bubbles'],
    ['book', 'picture books'], ['card', 'cards'], ['blocks', 'blocks'], ['play-doh', 'play dough'],
    ['dough', 'play dough'], ['tablet', 'tablet'], ['sticker', 'stickers'], ['tape', 'painter’s tape'],
    ['spanish', 'Spanish-language home materials'], ['crayones', 'crayones'], ['papel', 'papel'],
  ];
  for (const [word, supply] of table) {
    if (lower.includes(word) && !supplies.includes(supply)) supplies.push(supply);
  }
  return supplies;
}

function detectLanguageRequest(text: string, fallback: Language): Language {
  const lower = text.toLowerCase();
  if (/\b(in spanish|to spanish|switch to spanish|more spanish|en espa[ñn]ol|al espa[ñn]ol|cambia a espa[ñn]ol)\b/.test(lower)) {
    return 'es';
  }
  if (/\b(in english|to english|switch to english|en ingl[eé]s|cambia a ingl[eé]s)\b/.test(lower)) {
    return 'en';
  }
  return fallback;
}

/* ---------- activity templates keyed by goal category ---------- */

interface ActivityTemplate {
  title: string;
  titleEs: string;
  minutes: number;
  materials: string[];
  steps: string[];
  stepsEs: string[];
  worksheets: string[];
  defaultGame: GameKind;
  defaultCategory: string;
}

const ACTIVITY_TEMPLATES: Record<string, ActivityTemplate> = {
  'ot-fine-motor': {
    title: 'Putty Dig & Bead Hide',
    titleEs: 'Plastilina con Cuentas Escondidas',
    minutes: 8,
    materials: ['therapy putty', 'small beads'],
    steps: [
      'Hide 5 beads inside the putty before the child sees.',
      'Child digs out beads using fingertips only, one at a time.',
      'Child names each bead color or counts aloud on retrieval.',
      'Increase putty resistance once all beads are found easily.',
    ],
    stepsEs: [
      'Esconde 5 cuentas dentro de la plastilina sin que el niño vea.',
      'El niño saca las cuentas usando solo las puntas de los dedos.',
      'Nombra el color de cada cuenta o cuenta en voz alta.',
      'Aumenta la resistencia cuando las cuentas salgan fácil.',
    ],
    worksheets: ['scis', 'trace', 'letter'],
    defaultGame: 'matching',
    defaultCategory: 'animals',
  },
  'ot-visual-motor': {
    title: 'Shape Copy Ladder',
    titleEs: 'Escalera de Copiar Formas',
    minutes: 8,
    materials: ['paper', 'crayons'],
    steps: [
      'Draw a target shape (circle, cross, square, X, triangle).',
      'Child copies the shape in 3 empty boxes below.',
      'Fade the model: show it briefly, then hide it.',
      'Progress to two-shape combinations.',
    ],
    stepsEs: [
      'Dibuja una forma objetivo (círculo, cruz, cuadrado, X, triángulo).',
      'El niño copia la forma en 3 cuadros vacíos.',
      'Borra el modelo: muéstralo breve y luego escóndelo.',
      'Progresa a combinaciones de dos formas.',
    ],
    worksheets: ['copy', 'maze', 'scan', 'lazy'],
    defaultGame: 'patterns',
    defaultCategory: 'nature',
  },
  'ot-self-reg': {
    title: 'Feelings Check-In + Heavy Work',
    titleEs: 'Registro de Emociones + Trabajo Fuerte',
    minutes: 7,
    materials: ['feelings chart (printable)', 'wall space for push-ups'],
    steps: [
      'Child points to how their body feels on the check-in sheet.',
      'Do 5 wall push-ups or 10 frog jumps for heavy input.',
      'Re-check feelings and pick one calming tool together.',
      'Name one moment the tool helped today.',
    ],
    stepsEs: [
      'El niño señala cómo se siente en la hoja de registro.',
      'Haz 5 presiones en pared o 10 saltos de rana.',
      'Vuelve a registrar y elige una herramienta calmante juntos.',
      'Nombra un momento en que la herramienta ayudó.',
    ],
    worksheets: ['zones', 'ft'],
    defaultGame: 'matching',
    defaultCategory: 'feelings',
  },
  'ot-dressing': {
    title: 'Fastener Practice Board',
    titleEs: 'Tablero de Cierres y Botones',
    minutes: 10,
    materials: ['dressing board or clothing with zippers/buttons'],
    steps: [
      'Demonstrate one fastener slowly while narrating steps.',
      'Child practices that fastener 3 times with hand-over-hand fading.',
      'Child attempts a second fastener independently.',
      'Time each attempt to track progress across sessions.',
    ],
    stepsEs: [
      'Demuestra un cierre lentamente mientras narras los pasos.',
      'El niño practica 3 veces con apoyo que se desvanece.',
      'El niño intenta un segundo cierre independientemente.',
      'Cronometra cada intento para medir progreso.',
    ],
    worksheets: ['sched', 'data'],
    defaultGame: 'following-directions',
    defaultCategory: 'food',
  },
  'slp-articulation': {
    title: 'Sound Card Drill & Hop',
    titleEs: 'Tarjetas de Sonido y Salto',
    minutes: 8,
    materials: ['sound practice cards (printable)', 'floor space'],
    steps: [
      'Pick 6 target-word cards for the target sound.',
      'Child says each word 5 times, filling a tally circle per try.',
      'After each correct card, child does one animal hop.',
      'Finish with 3 carrier sentences using target words.',
    ],
    stepsEs: [
      'Elige 6 tarjetas con el sonido objetivo.',
      'El niño dice cada palabra 5 veces, llenando un círculo por intento.',
      'Tras cada tarjeta correcta, el niño da un salto de animal.',
      'Termina con 3 frases usando las palabras objetivo.',
    ],
    worksheets: ['artic', 'sent', 'data'],
    defaultGame: 'sound-hunt',
    defaultCategory: 'animals',
  },
  'slp-expressive-language': {
    title: 'Who / Doing / Where Builder',
    titleEs: 'Constructor Quién / Hace / Dónde',
    minutes: 10,
    materials: ['sentence builder tiles (printable)', 'scissors', 'glue stick'],
    steps: [
      'Cut out the Who, Doing, and Where tiles.',
      'Child builds 3 sentences by combining tiles.',
      'Child says each full sentence aloud before gluing.',
      'Child draws a picture for their favorite sentence.',
    ],
    stepsEs: [
      'Recorta las tarjetas de Quién, Hace y Dónde.',
      'El niño construye 3 oraciones combinando tarjetas.',
      'Dice cada oración completa en voz alta antes de pegar.',
      'Dibuja su oración favorita.',
    ],
    worksheets: ['sent', 'dirs'],
    defaultGame: 'sentence-builder',
    defaultCategory: 'animals',
  },
  'slp-receptive-language': {
    title: 'Listen & Do Direction Ladder',
    titleEs: 'Escucha y Haz',
    minutes: 8,
    materials: ['following-directions sheet (printable)'],
    steps: [
      'Read one direction aloud and wait 5 seconds.',
      'Child points, draws, or marks the answer.',
      'Increase to two-step directions once one-step is solid.',
      'Have the child give YOU a direction at the end.',
    ],
    stepsEs: [
      'Lee una instrucción en voz alta y espera 5 segundos.',
      'El niño señala, dibuja o marca la respuesta.',
      'Aumenta a instrucciones de dos pasos cuando el paso simple sea sólido.',
      'Al final, el niño te da una instrucción a ti.',
    ],
    worksheets: ['dirs', 'pat'],
    defaultGame: 'following-directions',
    defaultCategory: 'vehicles',
  },
  'slp-social': {
    title: 'Feeling Match & Role-Play',
    titleEs: 'Empareja Emociones y Actúa',
    minutes: 10,
    materials: ['feeling matching sheet (printable)'],
    steps: [
      'Match 4 feeling faces to their words.',
      'Pick one feeling and act out a short scene together.',
      'Swap roles so the child plays the "other person".',
      'Name one time today that feeling showed up.',
    ],
    stepsEs: [
      'Empareja 4 caras de emociones con sus palabras.',
      'Elige una emoción y actúa una escena corta.',
      'Intercambien roles para que el niño sea la "otra persona".',
      'Nombra un momento de hoy donde apareció esa emoción.',
    ],
    worksheets: ['feel', 'zones'],
    defaultGame: 'matching',
    defaultCategory: 'feelings',
  },
  'aba-manding': {
    title: 'Request Barter Rounds',
    titleEs: 'Rondas de Solicitudes',
    minutes: 8,
    materials: ['preferred small items or snacks', 'I-want cards (printable)'],
    steps: [
      'Hold preferred items visible but out of reach.',
      'Wait 5 seconds for an independent mand before any prompt.',
      'Deliver item immediately on mand; note prompt level.',
      'Vary items each round to keep motivation high.',
    ],
    stepsEs: [
      'Sostén artículos preferidos visibles pero fuera de alcance.',
      'Espera 5 segundos para una solicitud independiente antes de ayudar.',
      'Entrega el artículo inmediatamente al solicitar; anota el nivel de ayuda.',
      'Varía los artículos en cada ronda.',
    ],
    worksheets: ['mand', 'ft'],
    defaultGame: 'sorting',
    defaultCategory: 'food',
  },
  'aba-matching': {
    title: 'Identical → Similar Match Sort',
    titleEs: 'Igualar Idéntico → Similar',
    minutes: 8,
    materials: ['match-it-up sheet (printable)', 'small household objects in pairs'],
    steps: [
      'Start with identical object matching, 6 items.',
      'Move to picture-to-object matching.',
      'Introduce similar-but-not-identical matching.',
      'Probe retention with a 30-second delay.',
    ],
    stepsEs: [
      'Empieza con objetos idénticos, 6 artículos.',
      'Pasa a emparejar imagen con objeto.',
      'Introduce emparejar parecido pero no idéntico.',
      'Evalúa retención con un retraso de 30 segundos.',
    ],
    worksheets: ['match', 'pat', 'cbn'],
    defaultGame: 'sorting',
    defaultCategory: 'animals',
  },
  'aba-schedules': {
    title: 'First/Then with Token Earn',
    titleEs: 'Primero/Después con Fichas',
    minutes: 10,
    materials: ['first/then board (printable)', 'token board (printable)', 'stars or stickers'],
    steps: [
      'Show the first/then board before starting.',
      'Child completes one task card, earns one token.',
      'Token board fills to the pre-agreed reward.',
      'Fade board use as transitions get smoother.',
    ],
    stepsEs: [
      'Muestra el tablero primero/después antes de empezar.',
      'El niño completa una tarjeta y gana una ficha.',
      'El tablero se llena hasta la recompensa acordada.',
      'Reduce el tablero a medida que las transiciones mejoren.',
    ],
    worksheets: ['ft', 'tok', 'sched'],
    defaultGame: 'patterns',
    defaultCategory: 'nature',
  },
  'pt-gross-motor': {
    title: 'Animal Walk Obstacle Path',
    titleEs: 'Camino de Animales',
    minutes: 10,
    materials: ['floor space', 'painter’s tape or pillows'],
    steps: [
      'Lay a simple path with tape or pillows.',
      'Child crosses doing bear walk, then crab walk, then frog jumps.',
      'Add one carry item (beanbag on head) for challenge.',
      'Time the path and try to beat their own record.',
    ],
    stepsEs: [
      'Crea un camino con cinta o cojines.',
      'El niño cruza en camino de oso, cangrejo y saltos de rana.',
      'Agrega un objeto para cargar (bolsa en la cabeza).',
      'Cronometra el camino y supera su propio récord.',
    ],
    worksheets: ['lazy', 'maze'],
    defaultGame: 'following-directions',
    defaultCategory: 'animals',
  },
};

function gameTitle(kind: GameKind, category: string, sound: string | null, es: boolean): string {
  const catLabels: Record<string, { en: string; es: string }> = {
    animals: { en: 'Animals', es: 'Animales' },
    food: { en: 'Food', es: 'Comida' },
    vehicles: { en: 'Vehicles', es: 'Vehículos' },
    nature: { en: 'Nature', es: 'Naturaleza' },
    feelings: { en: 'Feelings', es: 'Emociones' },
  };
  const label = catLabels[category]?.[es ? 'es' : 'en'] ?? category;
  switch (kind) {
    case 'sound-hunt':
      return es ? `Caza de /${sound ?? 's'}/` : `/${sound ?? 's'}/ Sound Hunt`;
    case 'sorting':
      return es ? `Clasificar: ${label}` : `Category Sort: ${label}`;
    case 'sentence-builder':
      return es ? `Armar Oraciones` : `Sentence Builder`;
    case 'following-directions':
      return es ? `Escucha y Toca` : `Listen & Tap`;
    case 'patterns':
      return es ? `Patrones: ${label}` : `Pattern Pals: ${label}`;
    case 'matching':
    default:
      return es ? `Emparejar: ${label}` : `Match It: ${label}`;
  }
}

function buildSoapDraft(
  plan: { activities: PlanActivity[]; gameConfigs: GameConfig[] },
  language: Language,
  sourceNote: string
): string {
  const lines: string[] = [];
  lines.push('DRAFT — requires clinician review and edit before any use.');
  lines.push('S: [Clinician: record caregiver/learner report here.]');
  lines.push('O: Planned activities (not yet completed — record outcomes during session):');
  plan.activities.forEach((a) => lines.push(`  - ${a.title}: ${a.minutes} min (${a.goalCategoryId})`));
  if (plan.gameConfigs.length) {
    lines.push(
      `  - Interactive games: ${plan.gameConfigs.map((g) => `${g.title} (${g.kind}, ${g.rounds} rounds)`).join(', ')}`
    );
  }
  lines.push("A: [Clinician: interpretation relative to the child's own goals. The assistant does not interpret performance.]");
  lines.push('P: [Clinician: decide continuation or modification. Assistant does not change treatment goals.]');
  lines.push(`Note: ${sourceNote} (${language === 'es' ? 'Spanish' : 'English'} interface). Fictional demo data only.`);
  return lines.join('\n');
}

function scoreCategoryMatch(cat: KBGoalCategory, text: string, age: number): number {
  const lower = text.toLowerCase();
  let score = 0;
  if (age >= cat.typicalAge[0] && age <= cat.typicalAge[1]) score += 2;
  if (lower.includes('artic') || SOUND_RE.test(text) || lower.includes('blend') || lower.includes('lisp')) {
    if (cat.id === 'slp-articulation') score += 10;
  }
  if (/scissor|cut|grasp|pinch|putty|bead|hand|tijera|recort/.test(lower) && cat.id === 'ot-fine-motor') score += 8;
  if (/copy|maze|visual|trace|handwriting|letter|letra|laberinto/.test(lower) && cat.id === 'ot-visual-motor') score += 8;
  if (/calm|regulat|feeling|emotion|sensory|heavy work|emoci[oó]n|calma/.test(lower) && cat.id === 'ot-self-reg') score += 8;
  if (/dress|button|zipper|shoe|self-care|vestir|bot[oó]n/.test(lower) && cat.id === 'ot-dressing') score += 8;
  if (/sentence|express|vocab|story|oraci[oó]n|contar/.test(lower) && cat.id === 'slp-expressive-language') score += 8;
  if (/direction|listen|receptive|wh-question|comprehen|instrucci/.test(lower) && cat.id === 'slp-receptive-language') score += 8;
  if (/social|pragmatic|turn|peer|feeling|emotion|turno/.test(lower) && cat.id === 'slp-social') score += 7;
  if (/mand|request|i want|ask|solicitud|pedir/.test(lower) && cat.id === 'aba-manding') score += 8;
  if (/match|sort|pattern|visual|igualar|clasificar|patr[oó]n/.test(lower) && cat.id === 'aba-matching') score += 8;
  if (/schedule|token|first.?then|transition|horario|ficha|transici/.test(lower) && cat.id === 'aba-schedules') score += 8;
  if (/balance|gross|walk|stair|jump|obstacle|animal walk|equilibrio|saltar/.test(lower) && cat.id === 'pt-gross-motor') score += 8;
  return score;
}

function isModificationRequest(text: string, hasCurrentPlan: boolean): boolean {
  if (!hasCurrentPlan) return false;
  const lower = text.toLowerCase();
  if (/\b(new plan|start over|fresh plan|reset|from scratch|nuevo plan|empezar de nuevo)\b/.test(lower)) {
    return false;
  }
  const modPatterns = [
    /\b(make it|change|switch|swap|replace|update|modify|adjust|shorten|lengthen|extend|add|remove|drop|delete|more|less|fewer|easier|harder|simpler|tougher|challeng)\b/i,
    /\b(only|instead|also include|include a|without|skip|use|theme|target|sound|round|level|spanish|english)\b/i,
    /\b(hazlo|cambia|cambi|agrega|añade|quita|elimina|más fácil|más difícil|más corto|más largo|en español|en inglés|solo)\b/i,
  ];
  return modPatterns.some((re) => re.test(lower));
}

function applyModifications(current: PlanResult, req: PlanRequest): PlanResult {
  const text = req.freeText;
  const lower = text.toLowerCase();
  const changes: string[] = [];
  const nextLang = detectLanguageRequest(text, req.language);
  const es = nextLang === 'es';

  let activities = current.activities.map((a) => ({ ...a, steps: [...a.steps], stepsEs: [...a.stepsEs], materials: [...a.materials], modificationIds: [...a.modificationIds] }));
  let gameConfigs = current.gameConfigs.map((g, idx) => ({ ...g, id: g.id ?? `game-${idx + 1}`, payload: { ...g.payload } }));
  let worksheetIds = [...current.worksheetIds];
  let modifications = [...current.modifications];

  // Language switch
  if (nextLang !== req.language || /\b(in spanish|to spanish|switch to spanish|en espa[ñn]ol|in english|to english|switch to english|en ingl[eé]s)\b/i.test(lower)) {
    activities = activities.map((a) => {
      const tpl = ACTIVITY_TEMPLATES[a.goalCategoryId];
      if (!tpl) return a;
      return {
        ...a,
        title: es ? tpl.titleEs : tpl.title,
        steps: es ? tpl.stepsEs : tpl.steps,
      };
    });
    gameConfigs = gameConfigs.map((g) => ({
      ...g,
      payload: { ...g.payload, language: nextLang },
    }));
    if (es && !modifications.includes('bilingual-input')) {
      modifications = [...modifications, 'bilingual-input'].slice(0, 4);
    }
    changes.push(es ? 'cambiado a español' : 'switched to English');
  }

  // Difficulty / rounds changes
  const explicitRounds = inferRounds(text);
  let targetDiff: (1 | 2 | 3) | null = null;
  if (/\b(easier|simpler|lower difficulty|drop difficulty|gentle|fewer options|m[aá]s f[aá]cil|simple)\b/i.test(lower)) {
    targetDiff = 1;
  } else if (/\b(harder|challenge|challenging|tougher|increase difficulty|more options|m[aá]s dif[ií]cil|reto)\b/i.test(lower)) {
    targetDiff = 3;
  } else if (/\b(standard|medium|normal|est[aá]ndar)\b/i.test(lower)) {
    targetDiff = 2;
  }

  if (targetDiff !== null || explicitRounds !== null) {
    gameConfigs = gameConfigs.map((g) => {
      const difficulty = targetDiff ?? g.difficulty;
      const rounds = explicitRounds ?? (targetDiff === 1 ? 5 : targetDiff === 3 ? 15 : targetDiff === 2 ? 10 : g.rounds);
      return { ...g, difficulty, rounds };
    });
    if (targetDiff !== null) {
      const dLabel = targetDiff === 1 ? (es ? 'Fácil' : 'Easy') : targetDiff === 3 ? (es ? 'Reto' : 'Challenge') : (es ? 'Estándar' : 'Standard');
      changes.push(es ? `dificultad de juegos ajustada a ${dLabel}` : `set game difficulty to ${dLabel}`);
    }
    if (explicitRounds !== null) {
      changes.push(es ? `${explicitRounds} rondas por juego` : `set games to ${explicitRounds} rounds`);
    }
  }

  // Theme / category & sound changes
  const newCategory = inferCategory(text);
  const newSound = inferSound(text);
  const newKind = inferGameKind(text);

  if (newKind || newCategory || newSound) {
    if (!gameConfigs.length) {
      const gid = activities[0]?.goalCategoryId ?? 'ot-fine-motor';
      const kind = newKind ?? 'matching';
      const category = newCategory ?? 'animals';
      gameConfigs = [{
        id: 'game-1',
        kind,
        title: gameTitle(kind, category, newSound, false),
        titleEs: gameTitle(kind, category, newSound, true),
        goalCategoryId: gid,
        rounds: explicitRounds ?? 10,
        difficulty: targetDiff ?? 2,
        payload: {
          language: nextLang,
          category,
          ...(newSound ? { sound: newSound } : {}),
        },
      }];
      changes.push(es ? `juego agregado (${kind})` : `added a ${kind} game`);
    } else {
      gameConfigs = gameConfigs.map((g, i) => {
        if (i !== 0 && !/\b(all games|both games|todos los juegos)\b/i.test(lower)) return g;
        const kind = newKind ?? (newSound ? 'sound-hunt' : g.kind);
        const category = newCategory ?? (typeof g.payload.category === 'string' ? g.payload.category : 'animals');
        const sound = newSound ?? (typeof g.payload.sound === 'string' ? g.payload.sound : null);
        return {
          ...g,
          kind,
          title: gameTitle(kind, category, sound, false),
          titleEs: gameTitle(kind, category, sound, true),
          payload: {
            ...g.payload,
            language: nextLang,
            category,
            ...(sound ? { sound } : {}),
          },
        };
      });
      if (newKind) changes.push(es ? `juego cambiado a ${newKind}` : `switched game to ${newKind}`);
      if (newCategory) changes.push(es ? `tema del juego: ${newCategory}` : `set game theme to ${newCategory}`);
      if (newSound) {
        changes.push(es ? `sonido objetivo: /${newSound}/` : `set target sound to /${newSound}/`);
        if (!worksheetIds.includes('artic')) worksheetIds = ['artic', ...worksheetIds].slice(0, 4);
      }
    }
  }

  // Remove game
  if (/\b(remove|delete|no|skip|quita|sin)\s+(the\s+)?games?\b/i.test(lower)) {
    gameConfigs = [];
    changes.push(es ? 'juegos eliminados' : 'removed games');
  }

  // Add activity by category or keyword
  if (/\b(add|include|append|agrega|a[ñn]ade|incluye)\b/i.test(lower)) {
    const candidateGoals = GOAL_CATEGORIES.map((c) => ({ c, s: scoreCategoryMatch(c, text, 5) }))
      .filter((x) => x.s >= 6)
      .sort((a, b) => b.s - a.s);

    if (/\b(sensory break|movement break|heavy work|descanso|movimiento)\b/i.test(lower)) {
      const gid = 'ot-self-reg';
      const tpl = ACTIVITY_TEMPLATES[gid];
      if (!activities.some((a) => a.goalCategoryId === gid)) {
        activities.push({
          title: es ? tpl.titleEs : tpl.title,
          titleEs: tpl.titleEs,
          goalCategoryId: gid,
          minutes: 5,
          materials: tpl.materials,
          steps: es ? tpl.stepsEs : tpl.steps,
          stepsEs: tpl.stepsEs,
          modificationIds: ['brief-attention'],
        });
        worksheetIds = [...new Set([...worksheetIds, 'zones'])].slice(0, 4);
        changes.push(es ? 'agregado descanso sensorial / autorregulación' : 'added a sensory break / self-regulation activity');
      }
    } else if (/\b(token|first.?then|reward|ficha|primero.?despu[eé]s)\b/i.test(lower)) {
      worksheetIds = [...new Set([...worksheetIds, 'tok', 'ft'])].slice(0, 4);
      if (!activities.some((a) => a.goalCategoryId === 'aba-schedules')) {
        const tpl = ACTIVITY_TEMPLATES['aba-schedules'];
        activities.push({
          title: es ? tpl.titleEs : tpl.title,
          titleEs: tpl.titleEs,
          goalCategoryId: 'aba-schedules',
          minutes: 5,
          materials: tpl.materials,
          steps: es ? tpl.stepsEs : tpl.steps,
          stepsEs: tpl.stepsEs,
          modificationIds: ['transition-difficulty'],
        });
      }
      changes.push(es ? 'agregado tablero de fichas / primero-después' : 'added a token board / first-then support');
    } else if (candidateGoals.length) {
      const pick = candidateGoals[0].c;
      const tpl = ACTIVITY_TEMPLATES[pick.id];
      if (tpl && !activities.some((a) => a.goalCategoryId === pick.id)) {
        activities.push({
          title: es ? tpl.titleEs : tpl.title,
          titleEs: tpl.titleEs,
          goalCategoryId: pick.id,
          minutes: tpl.minutes,
          materials: tpl.materials,
          steps: es ? tpl.stepsEs : tpl.steps,
          stepsEs: tpl.stepsEs,
          modificationIds: MODIFICATIONS.slice(0, 2).map((m) => m.id),
        });
        worksheetIds = [...new Set([...worksheetIds, ...tpl.worksheets.slice(0, 1)])].slice(0, 4);
        changes.push(es ? `agregada actividad: ${tpl.titleEs}` : `added activity: ${tpl.title}`);
      }
    }

    // Add specific modification hints
    if (/frustrat|avoid|meltdown|frustr/i.test(lower) && !modifications.includes('frustration')) {
      modifications = ['frustration', ...modifications].slice(0, 4);
      changes.push(es ? 'agregado apoyo para frustración' : 'added frustration support');
    }
    if (/attention|focus|distract|atenci[oó]n/i.test(lower) && !modifications.includes('brief-attention')) {
      modifications = ['brief-attention', ...modifications].slice(0, 4);
      changes.push(es ? 'agregado apoyo de atención' : 'added attention support');
    }
    if (/fatigue|tired|hand|fatiga|cansad/i.test(lower) && !modifications.includes('motor-fatigue')) {
      modifications = ['motor-fatigue', ...modifications].slice(0, 4);
      changes.push(es ? 'agregado apoyo por fatiga motora' : 'added motor-fatigue support');
    }
    if (/transition|protest|transici/i.test(lower) && !modifications.includes('transition-difficulty')) {
      modifications = ['transition-difficulty', ...modifications].slice(0, 4);
      changes.push(es ? 'agregado apoyo de transiciones' : 'added transition support');
    }
  }

  // Remove activity
  if (/\b(remove|drop|delete|skip|quita|elimina)\b/i.test(lower) && activities.length > 1 && !/\bgames?\b/i.test(lower)) {
    if (/\blast|últim/i.test(lower)) {
      const removed = activities.pop()!;
      changes.push(es ? `eliminada: ${removed.title}` : `removed activity: ${removed.title}`);
    } else if (/\bfirst|primer/i.test(lower)) {
      const removed = activities.shift()!;
      changes.push(es ? `eliminada: ${removed.title}` : `removed activity: ${removed.title}`);
    }
  }

  // Duration adjustments
  const explicitMin = inferMinutes(text);
  const shorter = /\b(shorter|less time|trim|quicker|m[aá]s corto|menos tiempo)\b/i.test(lower);
  const longer = /\b(longer|more time|extend|m[aá]s largo|m[aá]s tiempo)\b/i.test(lower);

  if (explicitMin !== null || shorter || longer) {
    const currentTotal = activities.reduce((s, a) => s + a.minutes, 0) || 10;
    const targetTotal = explicitMin ?? (shorter ? Math.max(10, currentTotal - 10) : Math.min(60, currentTotal + 10));
    const ratio = targetTotal / currentTotal;
    activities = activities.map((a) => ({
      ...a,
      minutes: Math.max(3, Math.round(a.minutes * ratio)),
    }));
    const actualTotal = activities.reduce((s, a) => s + a.minutes, 0);
    const diff = targetTotal - actualTotal;
    if (activities.length && diff !== 0) {
      activities[activities.length - 1].minutes = Math.max(3, activities[activities.length - 1].minutes + diff);
    }
    changes.push(es ? `duración ajustada a ~${targetTotal} min` : `adjusted total duration to ~${targetTotal} min`);
  }

  const totalMin = activities.reduce((s, a) => s + a.minutes, 0);
  const goalCategoryIds = [...new Set(activities.map((a) => a.goalCategoryId))];

  const summary = changes.length
    ? (es
        ? `Actualicé tu plan: ${changes.join(', ')}. (${activities.length} actividades · ${totalMin} min · ${gameConfigs.length} juegos)`
        : `Updated your plan: ${changes.join(', ')}. (${activities.length} ${activities.length === 1 ? 'activity' : 'activities'} · ${totalMin} min · ${gameConfigs.length} ${gameConfigs.length === 1 ? 'game' : 'games'})`)
    : (es
        ? 'No detecté un cambio específico para aplicar. Prueba con: "más fácil", "15 minutos", "cambia el juego a clasificación", "tema animales", o "agrega descanso sensorial".'
        : 'I did not recognize a specific edit to apply. Try: "make it easier", "15 minutes", "switch game to sorting", "animals theme", "target /r/", or "add a sensory break".');

  const updated: PlanResult = {
    reply: summary,
    patientSummary: `${current.patientSummary.replace(/·\s*Duración:\s*\d+\s*min/i, `· Duración: ${totalMin} min`).replace(/·\s*Duration:\s*\d+\s*min/i, `· Duration: ${totalMin} min`)}`,
    goalCategoryIds,
    activities,
    gameConfigs,
    worksheetIds: worksheetIds.filter((id) => WORKSHEETS.some((w) => w.id === id)),
    modifications,
    soapDraft: buildSoapDraft({ activities, gameConfigs }, nextLang, 'Draft updated on-device by local rule engine'),
    notes: [
      es
        ? 'Plan actualizado localmente (motor de reglas sin conexión). Revisa antes de usar.'
        : 'Plan updated locally by on-device rule engine (no external API call). Review before use.',
    ],
  };
  return updated;
}

/* ---------- rule-based planner ---------- */

export class LocalRuleProvider implements AssistantProvider {
  id = 'local-rules';
  label = 'On-device rule engine (free, no network)';

  async plan(req: PlanRequest): Promise<PlanResult> {
    if (req.currentPlan && isModificationRequest(req.freeText, true)) {
      return applyModifications(req.currentPlan, req);
    }

    const { freeText, difficulty } = req;
    const language = detectLanguageRequest(freeText, req.language);
    const es = language === 'es';
    const age = inferAge(freeText) ?? 5;
    const minutes = inferMinutes(freeText) ?? 30;
    const supplies = inferSupplies(freeText);
    const disciplines = inferDisciplines(freeText);
    const targetSound = inferSound(freeText);
    const explicitCategory = inferCategory(freeText);
    const explicitGameKind = inferGameKind(freeText);
    const explicitRounds = inferRounds(freeText);

    const categories: KBGoalCategory[] = disciplines.flatMap((d) => kbByDiscipline(d));
    const scored = categories
      .map((c) => ({ c, score: scoreCategoryMatch(c, freeText, age) }))
      .sort((a, b) => b.score - a.score);

    const chosen = scored.slice(0, minutes <= 15 ? 2 : 3).map((x) => x.c);

    // Scale minutes nicely to match requested session duration
    let activities: PlanActivity[] = chosen.map((c) => {
      const tpl = ACTIVITY_TEMPLATES[c.id];
      return {
        title: es ? tpl.titleEs : tpl.title,
        titleEs: tpl.titleEs,
        goalCategoryId: c.id,
        minutes: tpl.minutes,
        materials: tpl.materials,
        steps: es ? tpl.stepsEs : tpl.steps,
        stepsEs: tpl.stepsEs,
        modificationIds: MODIFICATIONS.slice(0, 2).map((m) => m.id),
      };
    });

    const baseSum = activities.reduce((s, a) => s + a.minutes, 0) || 1;
    if (Math.abs(baseSum - minutes) >= 5) {
      const ratio = minutes / baseSum;
      activities = activities.map((a) => ({ ...a, minutes: Math.max(4, Math.round(a.minutes * ratio)) }));
      const newSum = activities.reduce((s, a) => s + a.minutes, 0);
      const rem = minutes - newSum;
      if (activities.length && rem !== 0) {
        activities[activities.length - 1].minutes = Math.max(4, activities[activities.length - 1].minutes + rem);
      }
    }

    const wsSet = new Set<string>();
    for (const c of chosen) {
      const tpl = ACTIVITY_TEMPLATES[c.id];
      for (const id of tpl?.worksheets ?? []) {
        if (WORKSHEETS.some((w) => w.id === id)) wsSet.add(id);
        if (wsSet.size >= 3) break;
      }
      if (wsSet.size >= 3) break;
    }

    const diffNum: 1 | 2 | 3 = difficulty === 'easy' ? 1 : difficulty === 'challenge' ? 3 : 2;
    const rounds = explicitRounds ?? (difficulty === 'easy' ? 5 : difficulty === 'challenge' ? 15 : 10);

    const gameConfigs: GameConfig[] = chosen.slice(0, 2).map((c, idx) => {
      const tpl = ACTIVITY_TEMPLATES[c.id];
      const kind: GameKind = idx === 0 && explicitGameKind
        ? explicitGameKind
        : (idx === 0 && targetSound ? 'sound-hunt' : tpl?.defaultGame ?? 'matching');
      const category = explicitCategory ?? tpl?.defaultCategory ?? 'animals';
      const sound = kind === 'sound-hunt' ? (targetSound ?? 's') : targetSound;
      return {
        id: `game-${idx + 1}`,
        kind,
        title: gameTitle(kind, category, sound, false),
        titleEs: gameTitle(kind, category, sound, true),
        goalCategoryId: c.id,
        rounds,
        difficulty: diffNum,
        payload: {
          goalCategoryId: c.id,
          discipline: c.discipline,
          language,
          category,
          ...(sound ? { sound } : {}),
        },
      };
    });

    const mods = new Set<string>();
    if (/frustrat|avoid/i.test(freeText)) mods.add('frustration');
    if (/attention|short/i.test(freeText)) mods.add('brief-attention');
    if (/fatigue|tired/i.test(freeText)) mods.add('motor-fatigue');
    if (/transition/i.test(freeText)) mods.add('transition-difficulty');
    if (es || /spanish|bilingual/i.test(freeText)) mods.add('bilingual-input');
    for (const m of MODIFICATIONS) {
      if (mods.size >= 3) break;
      mods.add(m.id);
    }

    const totalMin = activities.reduce((s, a) => s + a.minutes, 0);
    const reply = es
      ? `Preparé un borrador de ${totalMin} min para ${disciplines.join('/')} (${age} años) con ${activities.length} actividades y ${gameConfigs.length} juegos${targetSound ? ` enfocado en /${targetSound}/` : ''}. Pídeme cambios cuando quieras.`
      : `Drafted a ${totalMin}-min ${disciplines.join('/')} session plan (${age}y) with ${activities.length} activities and ${gameConfigs.length} playable games${targetSound ? ` targeting /${targetSound}/` : ''}. Ask me to adjust timing, difficulty, games, or themes anytime.`;

    return {
      reply,
      patientSummary: es
        ? `Edad: ${age} años · Disciplinas: ${disciplines.join(', ')} · Duración: ${totalMin} min · Materiales: ${supplies.join(', ') || 'estándar'}`
        : `Age: ${age}y · Disciplines: ${disciplines.join(', ')} · Duration: ${totalMin} min · Supplies: ${supplies.join(', ') || 'standard set'}`,
      goalCategoryIds: chosen.map((c) => c.id),
      activities,
      gameConfigs,
      worksheetIds: [...wsSet],
      modifications: [...mods],
      soapDraft: buildSoapDraft({ activities, gameConfigs }, language, 'Draft generated on-device by local rule engine'),
      notes: [
        es
          ? 'Borrador generado localmente (motor de reglas sin red). Revisa y ajusta antes de usar.'
          : 'Draft generated locally by the on-device rule engine (no external API call). Review and adjust before use.',
      ],
    };
  }
}

/* ---------- client-side validation of remote AI output ---------- */

function validatePlanResult(raw: unknown, language: Language, difficulty: 'easy' | 'standard' | 'challenge'): PlanResult {
  if (!raw || typeof raw !== 'object') {
    throw new AssistantError('INVALID_RESPONSE', 'Server returned an invalid plan payload.', { retryable: true });
  }
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.activities) || obj.activities.length === 0) {
    throw new AssistantError('INVALID_RESPONSE', 'Server plan did not include any activities.', { retryable: true });
  }

  const validGoalIds = new Set(GOAL_CATEGORIES.map((c) => c.id));
  const validWsIds = new Set(WORKSHEETS.map((w) => w.id));
  const validModIds = new Set(MODIFICATIONS.map((m) => m.id));
  const defaultDiff: 1 | 2 | 3 = difficulty === 'easy' ? 1 : difficulty === 'challenge' ? 3 : 2;
  const defaultRounds = difficulty === 'easy' ? 5 : difficulty === 'challenge' ? 15 : 10;

  const activities: PlanActivity[] = obj.activities.slice(0, 6).map((item) => {
    const a = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const gid = typeof a.goalCategoryId === 'string' && validGoalIds.has(a.goalCategoryId) ? a.goalCategoryId : 'ot-fine-motor';
    const steps = Array.isArray(a.steps) ? a.steps.filter((s): s is string => typeof s === 'string').slice(0, 6) : [];
    const stepsEs = Array.isArray(a.stepsEs) ? a.stepsEs.filter((s): s is string => typeof s === 'string').slice(0, 6) : steps;
    return {
      title: typeof a.title === 'string' && a.title.trim() ? a.title.trim() : 'Therapy Activity',
      titleEs: typeof a.titleEs === 'string' ? a.titleEs.trim() : undefined,
      goalCategoryId: gid,
      minutes: Math.max(2, Math.min(45, Number(a.minutes) || 8)),
      materials: Array.isArray(a.materials) ? a.materials.filter((m): m is string => typeof m === 'string') : [],
      steps: steps.length ? steps : ['Guide the learner through the activity at their own pace.'],
      stepsEs: stepsEs.length ? stepsEs : ['Guía al estudiante a su propio ritmo.'],
      modificationIds: Array.isArray(a.modificationIds)
        ? a.modificationIds.filter((m): m is string => typeof m === 'string' && validModIds.has(m))
        : [],
    };
  });

  const gameConfigs: GameConfig[] = Array.isArray(obj.gameConfigs)
    ? obj.gameConfigs.slice(0, 4).map((item, idx) => {
        const g = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        const kind: GameKind = typeof g.kind === 'string' && (ALLOWED_GAME_KINDS as string[]).includes(g.kind)
          ? (g.kind as GameKind)
          : 'matching';
        const gid = typeof g.goalCategoryId === 'string' && validGoalIds.has(g.goalCategoryId)
          ? g.goalCategoryId
          : activities[0].goalCategoryId;
        const p = (g.payload && typeof g.payload === 'object' ? g.payload : {}) as Record<string, unknown>;
        const cat = typeof p.category === 'string' && (ALLOWED_CATEGORIES as readonly string[]).includes(p.category)
          ? p.category
          : 'animals';
        const d = Number(g.difficulty);
        const safeDiff: 1 | 2 | 3 = d === 1 || d === 2 || d === 3 ? d : defaultDiff;
        return {
          id: typeof g.id === 'string' && g.id.trim() ? g.id.trim() : `game-${idx + 1}`,
          kind,
          title: typeof g.title === 'string' && g.title.trim() ? g.title.trim() : gameTitle(kind, cat, null, false),
          titleEs: typeof g.titleEs === 'string' && g.titleEs.trim() ? g.titleEs.trim() : gameTitle(kind, cat, null, true),
          goalCategoryId: gid,
          rounds: Math.max(3, Math.min(20, Number(g.rounds) || defaultRounds)),
          difficulty: safeDiff,
          payload: {
            ...p,
            category: cat,
            language: p.language === 'es' || language === 'es' ? 'es' : 'en',
          },
        };
      })
    : [];

  return {
    reply: typeof obj.reply === 'string' ? obj.reply.trim() : '',
    patientSummary: typeof obj.patientSummary === 'string' && obj.patientSummary.trim() ? obj.patientSummary.trim() : 'Custom draft plan',
    goalCategoryIds: Array.isArray(obj.goalCategoryIds)
      ? [...new Set(obj.goalCategoryIds.filter((id): id is string => typeof id === 'string' && validGoalIds.has(id)))]
      : [...new Set(activities.map((a) => a.goalCategoryId))],
    activities,
    gameConfigs,
    worksheetIds: Array.isArray(obj.worksheetIds)
      ? [...new Set(obj.worksheetIds.filter((id): id is string => typeof id === 'string' && validWsIds.has(id)))]
      : [],
    modifications: Array.isArray(obj.modifications)
      ? [...new Set(obj.modifications.filter((id): id is string => typeof id === 'string' && validModIds.has(id)))]
      : [],
    soapDraft: typeof obj.soapDraft === 'string' && obj.soapDraft.trim()
      ? obj.soapDraft.trim()
      : buildSoapDraft({ activities, gameConfigs }, language, 'Draft generated by server-side AI'),
    notes: Array.isArray(obj.notes) ? obj.notes.filter((n): n is string => typeof n === 'string') : [],
  };
}

/* ---------- remote server-side AI provider ---------- */

export class RemoteAssistantProvider implements AssistantProvider {
  id = 'remote-ai';
  label = 'Server-side AI (free tier)';
  private endpoint: string;
  lastProvider?: string;
  lastModel?: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  async plan(req: PlanRequest): Promise<PlanResult> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (isSupabaseEdgeEndpoint(this.endpoint) && supabaseAnonKey) {
      headers.Authorization = `Bearer ${supabaseAnonKey}`;
      headers.apikey = supabaseAnonKey;
    }

    let res: Response;
    try {
      res = await fetch(this.endpoint, {
        method: 'POST',
        headers,
        signal: ctrl.signal,
        body: JSON.stringify({
          freeText: req.freeText,
          language: req.language,
          difficulty: req.difficulty,
          history: req.history ?? [],
          currentPlan: req.currentPlan ?? null,
        }),
      });
    } catch (err: unknown) {
      clearTimeout(timer);
      if ((err as { name?: string })?.name === 'AbortError') {
        throw new AssistantError('TIMEOUT', 'The AI request timed out. You can retry or continue with the local planner.', { retryable: true });
      }
      throw new AssistantError(
        'NETWORK_ERROR',
        'Could not reach the server-side AI endpoint. Check your connection or backend deployment.',
        { retryable: true }
      );
    } finally {
      clearTimeout(timer);
    }

    let data: Record<string, unknown> | null = null;
    try {
      data = (await res.json()) as Record<string, unknown>;
    } catch {
      /* non-JSON response */
    }

    if (!res.ok || data?.ok === false) {
      const codeRaw = typeof data?.code === 'string' ? data.code : '';
      const serverMsg = typeof data?.error === 'string' ? data.error : `AI backend returned HTTP ${res.status}.`;
      const retryable = typeof data?.retryable === 'boolean' ? data.retryable : res.status >= 500 || res.status === 429;
      let code: AssistantErrorCode = 'SERVER_ERROR';
      if (codeRaw === 'NO_PROVIDER_CONFIGURED') code = 'NO_PROVIDER_CONFIGURED';
      else if (codeRaw === 'RATE_LIMITED' || res.status === 429) code = 'RATE_LIMITED';
      else if (codeRaw === 'AUTH_ERROR' || res.status === 401 || res.status === 403) code = 'AUTH_ERROR';
      else if (codeRaw === 'TIMEOUT' || res.status === 504) code = 'TIMEOUT';
      throw new AssistantError(code, serverMsg, { status: res.status, retryable });
    }

    this.lastProvider = typeof data?.provider === 'string' ? data.provider : 'remote-ai';
    this.lastModel = typeof data?.model === 'string' ? data.model : undefined;
    return validatePlanResult(data?.plan, req.language, req.difficulty);
  }
}

/* ---------- health check & orchestrator ---------- */

export async function checkRemoteStatus(): Promise<RemoteHealthStatus> {
  const endpoint = getCopilotEndpoint();
  if (!endpoint) {
    return {
      endpoint: null,
      state: 'unconfigured',
      message: 'No backend endpoint configured (missing VITE_SUPABASE_URL / VITE_COPILOT_ENDPOINT).',
    };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5_000);
  try {
    const headers: Record<string, string> = {};
    if (isSupabaseEdgeEndpoint(endpoint) && supabaseAnonKey) {
      headers.Authorization = `Bearer ${supabaseAnonKey}`;
      headers.apikey = supabaseAnonKey;
    }
    const res = await fetch(endpoint, { method: 'GET', headers, signal: ctrl.signal });
    if (!res.ok) {
      return {
        endpoint,
        state: 'unreachable',
        message: `AI endpoint responded with HTTP ${res.status}.`,
      };
    }
    const data = (await res.json()) as { status?: string; activeProvider?: string | null; configuredProviders?: string[] };
    if (data.status === 'ready' && data.activeProvider) {
      return {
        endpoint,
        state: 'ready',
        activeProvider: data.activeProvider,
        configuredProviders: data.configuredProviders ?? [data.activeProvider],
      };
    }
    return {
      endpoint,
      state: 'missing-key',
      configuredProviders: [],
      message: 'Edge Function is live, but no server-side AI API key secret is set.',
    };
  } catch {
    return {
      endpoint,
      state: 'unreachable',
      message: 'Could not reach the server-side AI endpoint.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function requestPlan(
  req: PlanRequest,
  options?: { mode?: AssistantMode; allowFallback?: boolean }
): Promise<PlanResponse> {
  const mode = options?.mode ?? 'auto';
  const allowFallback = options?.allowFallback ?? true;
  const local = new LocalRuleProvider();
  const wasModification = Boolean(req.currentPlan && isModificationRequest(req.freeText, true));
  const started = performance.now();

  if (mode === 'local') {
    const plan = await local.plan(req);
    return {
      plan,
      meta: {
        source: 'local-rules',
        providerId: local.id,
        providerLabel: local.label,
        latencyMs: Math.round(performance.now() - started),
        wasModification,
      },
    };
  }

  const endpoint = getCopilotEndpoint();
  if (!endpoint) {
    if (!allowFallback) {
      throw new AssistantError(
        'NO_ENDPOINT',
        'No server-side AI endpoint is configured (set VITE_SUPABASE_URL or VITE_COPILOT_ENDPOINT).',
        { retryable: false }
      );
    }
    const plan = await local.plan(req);
    return {
      plan,
      meta: {
        source: 'local-rules',
        providerId: local.id,
        providerLabel: local.label,
        latencyMs: Math.round(performance.now() - started),
        fallbackReason: 'No server-side AI endpoint configured; used the on-device rule engine.',
        errorCode: 'NO_ENDPOINT',
        retryable: false,
        wasModification,
      },
    };
  }

  const remote = new RemoteAssistantProvider(endpoint);
  try {
    const plan = await remote.plan(req);
    return {
      plan,
      meta: {
        source: 'remote-ai',
        providerId: remote.lastProvider ?? remote.id,
        providerLabel: `Live AI (${remote.lastProvider ?? 'server'})`,
        model: remote.lastModel,
        latencyMs: Math.round(performance.now() - started),
        wasModification: Boolean(req.currentPlan),
      },
    };
  } catch (err: unknown) {
    if (!allowFallback) throw err;
    const ae = err instanceof AssistantError
      ? err
      : new AssistantError('SERVER_ERROR', err instanceof Error ? err.message : 'Unexpected AI error.', { retryable: true });
    const plan = await local.plan(req);
    return {
      plan,
      meta: {
        source: 'local-rules',
        providerId: local.id,
        providerLabel: local.label,
        latencyMs: Math.round(performance.now() - started),
        fallbackReason: ae.message,
        errorCode: ae.code,
        retryable: ae.retryable,
        wasModification,
      },
    };
  }
}

export function getProvider(preferred?: string): AssistantProvider {
  const endpoint = getCopilotEndpoint();
  if (preferred !== 'local' && endpoint) {
    return new RemoteAssistantProvider(endpoint);
  }
  return new LocalRuleProvider();
}
