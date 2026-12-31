/* Original, evidence-informed knowledge base for DoodleRaft.
   Summarizes widely-published clinical frameworks at directory level only.
   It is decision support for a licensed clinician, not a source of clinical truth,
   and it never diagnoses, sets goals, or alters treatment decisions. */

import type { Discipline } from '@/lib/types';

export interface KBReference {
  label: string;
  detail: string;
}

export interface KBGoalCategory {
  id: string;
  discipline: Discipline;
  name: string;
  nameEs: string;
  description: string;
  typicalAge: [number, number];
  activityFamilies: string[];
  frameworks: string[];
  references: KBReference[];
}

export interface KBModification {
  id: string;
  situation: string;
  situationEs: string;
  strategy: string;
  strategyEs: string;
  rationale: string;
}

export const GOAL_CATEGORIES: KBGoalCategory[] = [
  {
    id: 'ot-fine-motor',
    discipline: 'OT',
    name: 'Fine Motor & Grasp',
    nameEs: 'Motricidad Fina y Pinza',
    description: 'Hand strength, in-hand manipulation, and tool use such as crayons, scissors, and buttons.',
    typicalAge: [2, 8],
    activityFamilies: ['putty', 'beads', 'paper-folding', 'fasteners', 'tracing', 'cutting'],
    frameworks: ['AOTA OT Practice Framework (occupation-based, domain & process)'],
    references: [
      { label: 'American Occupational Therapy Association', detail: 'Occupational Therapy Practice Framework: Domain and Process (4th ed.), Am J Occup Ther, 2020.' },
      { label: 'Case-Smith & Pehoski', detail: 'Development of hand skills in children. AOTA self-study series; widely cited in pediatric hand-skill literature.' },
    ],
  },
  {
    id: 'ot-visual-motor',
    discipline: 'OT',
    name: 'Visual-Motor Integration',
    nameEs: 'Integración Visomotora',
    description: 'Eye-hand coordination for copying, mazes, and pre-handwriting strokes.',
    typicalAge: [3, 8],
    activityFamilies: ['copying', 'mazes', 'dot-to-dot', 'tracer-paths'],
    frameworks: ['Beery VMI constructs (copying forms in developmental sequence)'],
    references: [
      { label: 'Beery & Beery', detail: 'The Beery-Buktenica Developmental Test of Visual-Motor Integration (manual constructs), Pearson.' },
      { label: 'Sortor & McKay', detail: 'Visual-motor integration and fine motor relations in early readers, Am J Occup Ther, 2006.' },
    ],
  },
  {
    id: 'ot-self-reg',
    discipline: 'OT',
    name: 'Self-Regulation',
    nameEs: 'Autorregulación',
    description: 'Recognizing arousal levels and choosing tools to reach a calm, ready state.',
    typicalAge: [4, 12],
    activityFamilies: ['feelings-checkin', 'breathing', 'heavy-work', 'sensory-breaks'],
    frameworks: ['DirFresh arousal-continuum framing consistent with sensory-integration-informed practice'],
    references: [
      { label: 'Ayres', detail: 'Sensory Integration and the Child, Western Psychological Services.' },
      { label: 'Kuypers', detail: 'The Zones of Regulation — used as a conceptual color/arousal framing; content here is original.' },
    ],
  },
  {
    id: 'ot-dressing',
    discipline: 'OT',
    name: 'Dressing & Self-Care',
    nameEs: 'Vestirse y Autocuidado',
    description: 'Sequenced self-care: fasteners, shoe tying, handwashing and routines.',
    typicalAge: [3, 10],
    activityFamilies: ['fasteners', 'routines', 'sequencing-cards'],
    frameworks: ['AOTA occupation-based ADL framing'],
    references: [
      { label: 'American Occupational Therapy Association', detail: 'OT Practice Framework: Domain and Process (4th ed.), ADL section, 2020.' },
    ],
  },
  {
    id: 'slp-articulation',
    discipline: 'SLP',
    name: 'Articulation & Phonology',
    nameEs: 'Articulación y Fonología',
    description: 'Sound accuracy at word and sentence level, traditional or cycles-based drills.',
    typicalAge: [3, 9],
    activityFamilies: ['sound-cards', 'minimal-pairs', 'sentence-builder', 'sound-hunt'],
    frameworks: ['Traditional articulation drill; complexity and cycles approaches'],
    references: [
      { label: 'Hodson', detail: 'Evaluating and Enhancing Children’s Phonological Systems (cycles approach), Pro-Ed.' },
      { label: 'Gierut', detail: 'Complexity approach to phonological treatment, J Speech Lang Hear Res, 2001.' },
    ],
  },
  {
    id: 'slp-expressive-language',
    discipline: 'SLP',
    name: 'Expressive Language',
    nameEs: 'Lenguaje Expresivo',
    description: 'Expanding utterances, sentence building, vocabulary, and narration.',
    typicalAge: [2, 10],
    activityFamilies: ['sentence-builder', 'story-dice', 'categorize', 'describing'],
    frameworks: ['Developmental sentence-length and MLU-informed expansion strategies'],
    references: [
      { label: 'Lee', detail: 'Developmental sentence analysis as a language assessment procedure, J Speech Hear Disord, 1974.' },
      { label: 'Paul & Norbury', detail: 'Language Disorders from Infancy Through Adolescence (4th ed.), Elsevier.' },
    ],
  },
  {
    id: 'slp-receptive-language',
    discipline: 'SLP',
    name: 'Receptive Language',
    nameEs: 'Lenguaje Receptivo',
    description: 'Following directions, vocabulary comprehension, and wh-question comprehension.',
    typicalAge: [2, 10],
    activityFamilies: ['following-directions', 'categorize', 'wh-questions', 'listen-do'],
    frameworks: ['Directive vs. child-led input; recasts and expansions from language stimulation research'],
    references: [
      { label: ' Justice & Kaderavek', detail: 'Embedded-explicit emergent literacy intervention framework, 2004.' },
      { label: 'Owens', detail: 'Language Development: An Introduction, Pearson.' },
    ],
  },
  {
    id: 'slp-social',
    discipline: 'SLP',
    name: 'Social Communication',
    nameEs: 'Comunicación Social',
    description: 'Turn-taking, topic maintenance, emotion vocabulary, and perspective language.',
    typicalAge: [4, 14],
    activityFamilies: ['feelings-checkin', 'match-feelings', 'role-play', 'conversation-cards'],
    frameworks: ['Pragmatics frameworks consistent with social-communication intervention research'],
    references: [
      { label: 'Adams et al.', detail: 'Social Communication Intervention for school-age children: rationale and description (SCIPS), 2005.' },
      { label: 'Westby & Robinson', detail: 'A framework for pragmatic language intervention, 2005.' },
    ],
  },
  {
    id: 'aba-manding',
    discipline: 'ABA',
    name: 'Requesting (Mands)',
    nameEs: 'Solicitudes (Mands)',
    description: 'Functional communication for requesting items, help, breaks, and attention.',
    typicalAge: [2, 12],
    activityFamilies: ['mand-cards', 'barrier-tasks', 'pause-and-wait', 'choice-making'],
    frameworks: ['Verbal Behavior framing of mands as operant verbal behavior'],
    references: [
      { label: 'Skinner', detail: 'Verbal Behavior, 1957 (functional analysis of verbal operants).' },
      { label: 'Cooper, Heron & Heward', detail: 'Applied Behavior Analysis (3rd ed.), Pearson.' },
    ],
  },
  {
    id: 'aba-matching',
    discipline: 'ABA',
    name: 'Matching & Visual Discrimination',
    nameEs: 'Igualar y Discriminación Visual',
    description: 'Identical and non-identical matching, sorting, and early academics.',
    typicalAge: [2, 7],
    activityFamilies: ['match-identical', 'sorting', 'patterns', 'colors-shapes'],
    frameworks: ['Stimulus-equivalence and visual-performance (VP-MTS) framing'],
    references: [
      { label: 'Sidman & Tailby', detail: 'Conditional discrimination vs. matching to sample: an expansion of the testing paradigm, J Exp Anal Behav, 1982.' },
      { label: 'Leaf et al.', detail: 'The teaching interaction and VP-MTS progressions in contemporary ABA programs.' },
    ],
  },
  {
    id: 'aba-schedules',
    discipline: 'ABA',
    name: 'Schedules & Transitions',
    nameEs: 'Horarios y Transiciones',
    description: 'Following visual schedules, transitioning between activities, waiting.',
    typicalAge: [2, 12],
    activityFamilies: ['routines', 'first-then', 'token-board', 'transition-warnings'],
    frameworks: ['Visual schedule and reinforcement-system framing consistent with positive behavior support'],
    references: [
      { label: 'Cooper, Heron & Heward', detail: 'Applied Behavior Analysis (3rd ed.), chapters on schedules of reinforcement.' },
      { label: 'Sugai et al.', detail: 'Positive behavioral interventions and supports (PBIS) framing.' },
    ],
  },
  {
    id: 'pt-gross-motor',
    discipline: 'PT',
    name: 'Gross Motor & Balance',
    nameEs: 'Motricidad Gruesa y Equilibrio',
    description: 'Animal walks, stair climbing, single-leg balance, obstacle courses.',
    typicalAge: [2, 12],
    activityFamilies: ['animal-walks', 'stepping-stones', 'balance-games', 'obstacle-courses'],
    frameworks: ['GMFM-informed skill progression framing'],
    references: [
      { label: 'Russell et al.', detail: 'Gross Motor Function Measure (GMFM) scoring framework, Mac Keith Press.' },
      { label: 'Shumway-Cook & Woollacott', detail: 'Motor Control: Translating Research into Clinical Practice, Wolters Kluwer.' },
    ],
  },
];

export const MODIFICATIONS: KBModification[] = [
  { id: 'brief-attention', situation: 'Attention fades after a few minutes', situationEs: 'La atención baja después de unos minutos', strategy: 'Split the activity into shorter rounds and alternate table work with movement breaks.', strategyEs: 'Divide la actividad en rondas más cortas y alterna trabajo de mesa con descansos de movimiento.', rationale: 'Short, varied blocks sustain engagement and reduce off-task behavior.' },
  { id: 'frustration', situation: 'Child frustrates or avoids the task', situationEs: 'El niño se frustra o evita la tarea', strategy: 'Drop difficulty one level and end each round on a success before increasing demands.', strategyEs: 'Baja un nivel de dificultad y termina cada ronda con un éxito antes de aumentar exigencias.', rationale: 'High success rates maintain motivation; errorless-adjacent pacing reduces escape-maintained behavior.' },
  { id: 'motor-fatigue', situation: 'Hands tire quickly during fine-motor work', situationEs: 'Las manos se cansan rápido en trabajo fino', strategy: 'Prep with a quick heavy-work warm-up (putty, wall push-ups) and shorten writing portions.', strategyEs: 'Prepara con un calentamiento de fuerza (plastilina, presiones en pared) y acorta la escritura.', rationale: 'Proximal warm-up improves hand endurance for distal precision tasks.' },
  { id: 'low-verbs', situation: 'Utterances stay at one or two words', situationEs: 'Frases de una o dos palabras', strategy: 'Model two-word expansions and recast; offer carrier phrases like "I want ___".', strategyEs: 'Modela expansiones de dos palabras y frases porta como "Quiero ___".', rationale: 'Recasting and expansions provide input at the next developmental step.' },
  { id: 'sound-generalization', situation: 'Sound is correct in words but not conversation', situationEs: 'El sonido es correcto en palabras pero no en conversación', strategy: 'Shift to structured conversation tasks and self-rating; reduce direct modeling.', strategyEs: 'Pasa a tareas de conversación estructurada y auto-evaluación; reduce el modelado directo.', rationale: 'Generalization requires practice beyond drill with fading supports.' },
  { id: 'prompt-dependence', situation: 'Waits for help before trying', situationEs: 'Espera ayuda antes de intentar', strategy: 'Insert a 3-5 second delay before prompts and reinforce independent attempts most heavily.', strategyEs: 'Espera 3-5 segundos antes de ayudar y refuerza más los intentos independientes.', rationale: 'Time-delay prompting reduces prompt dependency and builds independence.' },
  { id: 'transition-difficulty', situation: 'Transitions trigger protest', situationEs: 'Las transiciones provocan protesta', strategy: 'Give a two-minute warning with a visual timer and end with a preferred role for the child.', strategyEs: 'Avisa 2 minutos antes con temporizador visual y termina con un rol preferido.', rationale: 'Predictability and preemptive cues reduce transition-related distress.' },
  { id: 'visual-overload', situation: 'Busy worksheets overwhelm the child', situationEs: 'Las hojas con mucho contenido abruman', strategy: 'Fold or mask the page to show only 2-3 items and grade up from there.', strategyEs: 'Dobla o tapa la hoja para mostrar solo 2-3 elementos y aumenta gradualmente.', rationale: 'Reducing visual load supports scanning and attention.' },
  { id: 'bilingual-input', situation: 'Family speaks Spanish at home', situationEs: 'La familia habla español en casa', strategy: 'Send home-program wording in Spanish and target the same skill, not translation drills.', strategyEs: 'Envía el programa en español y trabaja la misma habilidad, no traducciones.', rationale: 'Home carryover improves when caregivers get materials in their language.' },
];

export function kbByDiscipline(d: Discipline | 'all'): KBGoalCategory[] {
  return d === 'all' ? GOAL_CATEGORIES : GOAL_CATEGORIES.filter((c) => c.discipline === d);
}
