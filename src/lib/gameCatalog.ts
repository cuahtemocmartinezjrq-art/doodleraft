/* Complete 15-game therapeutic catalog backed by reusable, validated game engines.
 * Zero empty buttons or mockups — every entry launches a genuinely playable game. */

import type { Discipline } from '@/lib/types';
import type { CharacterId } from '@/lib/characters';

export type EngineId =
  | 'dress-up'
  | 'market'
  | 'routine'
  | 'coloring'
  | 'river-rescue'
  | 'sorting'
  | 'social'
  | 'patterns'
  | 'speech'
  | 'memory';

export type WorldLocationId =
  | 'village'
  | 'market'
  | 'turtle-town'
  | 'rainbow-cove'
  | 'forest-trail'
  | 'treasure-lagoon'
  | 'friendship-island'
  | 'safety-town';

export type ThemeId = 'river' | 'dinosaurs' | 'ocean' | 'space' | 'garden';

export type MascotId = CharacterId;

export interface GameCatalogEntry {
  id: string;
  engine: EngineId;
  /** Optional variant hint passed to the reusable engine */
  variant?: string;
  title: string;
  titleEs: string;
  tagline: string;
  taglineEs: string;
  disciplines: Discipline[];
  skills: string[];
  ageRange: [number, number];
  location: WorldLocationId;
  mascot: MascotId;
  flagship?: boolean;
  accent: 'mint' | 'honey' | 'coral' | 'forest' | 'sky';
  measurableCriteria: string;
  clinicalNote?: string;
}

export interface WorldLocation {
  id: WorldLocationId;
  name: string;
  nameEs: string;
  mascot: MascotId;
  color: string;
  x: number;
  y: number;
  gameIds: string[];
}

export const WORLD_LOCATIONS: WorldLocation[] = [
  { id: 'village', name: 'DoodleRaft Village', nameEs: 'Villa DoodleRaft', mascot: 'daisy', color: '#91C9B5', x: 19, y: 54, gameIds: ['dress-up'] },
  { id: 'turtle-town', name: 'Turtle Town', nameEs: 'Pueblo Tortuga', mascot: 'toby', color: '#64B197', x: 35, y: 31, gameIds: ['morning-routine', 'kitchen', 'laundry'] },
  { id: 'rainbow-cove', name: 'Rainbow Cove', nameEs: 'Cala Arcoíris', mascot: 'finn', color: '#ECA99B', x: 54, y: 21, gameIds: ['rainbow-cove'] },
  { id: 'market', name: 'Little River Market', nameEs: 'Mercado del Río', mascot: 'willow', color: '#F6CE75', x: 75, y: 33, gameIds: ['little-river-market'] },
  { id: 'forest-trail', name: 'Forest Trail', nameEs: 'Sendero del Bosque', mascot: 'pip', color: '#42957A', x: 80, y: 60, gameIds: ['river-rescue', 'trail-builder', 'raft-route'] },
  { id: 'treasure-lagoon', name: 'Treasure Lagoon', nameEs: 'Laguna del Tesoro', mascot: 'willow', color: '#5AAFD6', x: 60, y: 74, gameIds: ['treasure-sort', 'memory-lagoon', 'builder'] },
  { id: 'friendship-island', name: 'Friendship Island', nameEs: 'Isla Amistad', mascot: 'benny', color: '#ECA99B', x: 38, y: 75, gameIds: ['friendship-island', 'speech-safari'] },
  { id: 'safety-town', name: 'Safety Town', nameEs: 'Ciudad Segura', mascot: 'toby', color: '#F6CE75', x: 17, y: 78, gameIds: ['safety-town'] },
];

export const GAME_CATALOG: GameCatalogEntry[] = [
  {
    id: 'dress-up',
    engine: 'dress-up',
    title: 'Dress-Up Adventure',
    titleEs: 'Aventura de Vestirse',
    tagline: 'Weather-smart outfits, dressing sequence, and simulated zippers & buttons.',
    taglineEs: 'Ropa según el clima, secuencia al vestirse y cierres/botones simulados.',
    disciplines: ['OT', 'ABA'],
    skills: ['Dressing Knowledge', 'Sequencing', 'Visual Perception', 'Motor Planning'],
    ageRange: [3, 9],
    location: 'village',
    mascot: 'daisy',
    flagship: true,
    accent: 'mint',
    measurableCriteria: 'Selects weather-appropriate clothing and completes dressing/fastener sequence accurately.',
    clinicalNote: 'Simulated dressing builds cognitive sequencing and vocabulary; it does not replace hands-on physical dressing practice.',
  },
  {
    id: 'little-river-market',
    engine: 'market',
    title: 'Little River Market',
    titleEs: 'Mercado del Río',
    tagline: 'Shop from a list, count coins & bills, stay on budget, and make change.',
    taglineEs: 'Compra con lista, cuenta monedas y billetes, cuida tu presupuesto y da cambio.',
    disciplines: ['OT', 'ABA', 'SLP'],
    skills: ['Money Management', 'IADLs', 'Executive Functioning', 'Visual Scanning'],
    ageRange: [5, 13],
    location: 'market',
    mascot: 'willow',
    flagship: true,
    accent: 'honey',
    measurableCriteria: 'Locates target items, stays within budget, and tenders accurate payment or change.',
  },
  {
    id: 'morning-routine',
    engine: 'routine',
    variant: 'morning',
    title: 'Morning Routine Adventure',
    titleEs: 'Aventura de la Mañana',
    tagline: 'Help Toby brush teeth, wash hands, get dressed, and pack for the day.',
    taglineEs: 'Ayuda a Toby a cepillarse, lavarse, vestirse y preparar su mochila.',
    disciplines: ['OT', 'ABA', 'SLP'],
    skills: ['ADL Sequencing', 'Planning', 'Initiation', 'Following Directions'],
    ageRange: [3, 10],
    location: 'turtle-town',
    mascot: 'toby',
    flagship: true,
    accent: 'forest',
    measurableCriteria: 'Orders daily routine steps logically and completes interactive self-care checks.',
  },
  {
    id: 'rainbow-cove',
    engine: 'coloring',
    title: 'Rainbow Cove Art Studio',
    titleEs: 'Estudio Cala Arcoíris',
    tagline: 'Tap-to-fill coloring, color-by-number, free drawing, and tracing paths.',
    taglineEs: 'Colorear con toque, color por número, dibujo libre y caminos de trazado.',
    disciplines: ['OT'],
    skills: ['Visual Motor', 'Prewriting', 'Visual Discrimination', 'Attention'],
    ageRange: [3, 10],
    location: 'rainbow-cove',
    mascot: 'finn',
    flagship: true,
    accent: 'coral',
    measurableCriteria: 'Completes color-by-number regions, tracing strokes, or creative visual-motor canvas tasks.',
    clinicalNote: 'Touchscreen drawing complements therapy; never infer physical pencil grasp or handwriting ability from tablet strokes alone.',
  },
  {
    id: 'river-rescue',
    engine: 'river-rescue',
    title: 'River Rescue',
    titleEs: 'Rescate en el Río',
    tagline: 'Spot hidden objects, shapes, and symbols with adjustable visual clutter.',
    taglineEs: 'Encuentra objetos, formas y símbolos ocultos con desorden visual ajustable.',
    disciplines: ['OT', 'ABA'],
    skills: ['Visual Scanning', 'Figure-Ground', 'Sustained Attention', 'Discrimination'],
    ageRange: [3, 11],
    location: 'forest-trail',
    mascot: 'pip',
    flagship: true,
    accent: 'sky',
    measurableCriteria: 'Locates target symbols among distractors across configured clutter and size levels.',
  },
  {
    id: 'kitchen',
    engine: 'routine',
    variant: 'kitchen',
    title: 'DoodleRaft Kitchen',
    titleEs: 'Cocina DoodleRaft',
    tagline: 'Gather ingredients, sequence recipe steps, and spot kitchen safety cues.',
    taglineEs: 'Reúne ingredientes, ordena pasos de receta y cuida la seguridad en cocina.',
    disciplines: ['OT', 'SLP', 'ABA'],
    skills: ['IADL Knowledge', 'Sequencing', 'Problem Solving', 'Safety'],
    ageRange: [4, 12],
    location: 'turtle-town',
    mascot: 'willow',
    accent: 'honey',
    measurableCriteria: 'Sequences snack-prep steps and identifies safe vs. unsafe kitchen choices.',
  },
  {
    id: 'treasure-sort',
    engine: 'sorting',
    variant: 'categories',
    title: 'Treasure Sort',
    titleEs: 'Clasificar Tesoros',
    tagline: 'Sort items into bins by category, color, size, or everyday function.',
    taglineEs: 'Clasifica objetos por categoría, color, tamaño o función.',
    disciplines: ['ABA', 'SLP', 'OT'],
    skills: ['Categorization', 'Matching', 'Receptive Language', 'Discrimination'],
    ageRange: [2, 9],
    location: 'treasure-lagoon',
    mascot: 'willow',
    accent: 'sky',
    measurableCriteria: 'Sorts presented items into matching functional or semantic categories.',
  },
  {
    id: 'friendship-island',
    engine: 'social',
    variant: 'friendship',
    title: 'Friendship Island',
    titleEs: 'Isla Amistad',
    tagline: 'Assent-aware social scenarios with multiple respectful choices.',
    taglineEs: 'Escenas sociales respetuosas con varias respuestas válidas.',
    disciplines: ['SLP', 'OT', 'ABA'],
    skills: ['Self-Advocacy', 'Boundaries', 'Emotion Recognition', 'Turn-Taking'],
    ageRange: [4, 12],
    location: 'friendship-island',
    mascot: 'benny',
    accent: 'coral',
    measurableCriteria: 'Identifies feelings and selects a respectful, self-advocating response.',
    clinicalNote: 'Multiple neurodiversity-affirming choices are accepted — never a single rigid neurotypical script.',
  },
  {
    id: 'trail-builder',
    engine: 'patterns',
    variant: 'patterns',
    title: 'Trail Builder',
    titleEs: 'Constructor de Senderos',
    tagline: 'Complete stepping-stone patterns and build river trail sequences.',
    taglineEs: 'Completa patrones de piedras y construye secuencias del sendero.',
    disciplines: ['OT', 'ABA', 'PT'],
    skills: ['Spatial Reasoning', 'Patterns', 'Planning', 'Sequencing'],
    ageRange: [3, 10],
    location: 'forest-trail',
    mascot: 'pip',
    accent: 'mint',
    measurableCriteria: 'Extends AB, AAB, ABB, or ABC visual sequences accurately.',
  },
  {
    id: 'safety-town',
    engine: 'social',
    variant: 'safety',
    title: 'Safety Town',
    titleEs: 'Ciudad Segura',
    tagline: 'Practice street signs, crosswalk safety, and everyday home decisions.',
    taglineEs: 'Practica señales viales, cruces y decisiones seguras en casa.',
    disciplines: ['OT', 'ABA', 'SLP'],
    skills: ['Safety Awareness', 'Problem Solving', 'Functional Judgment'],
    ageRange: [4, 12],
    location: 'safety-town',
    mascot: 'toby',
    accent: 'honey',
    measurableCriteria: 'Selects safe responses to pedestrian, home, and community scenarios.',
  },
  {
    id: 'speech-safari',
    engine: 'speech',
    variant: 'sound-hunt',
    title: 'Speech Safari',
    titleEs: 'Safari del Habla',
    tagline: 'Custom word lists, sound hunts, WH questions, and sentence builders.',
    taglineEs: 'Listas personalizadas, caza de sonidos, preguntas QUÉ/DÓNDE y oraciones.',
    disciplines: ['SLP'],
    skills: ['Articulation', 'WH Questions', 'Sentence Formulation', 'Vocabulary'],
    ageRange: [3, 11],
    location: 'friendship-island',
    mascot: 'luna',
    accent: 'mint',
    measurableCriteria: 'Clinician logs target word/language responses across custom or preset prompts.',
    clinicalNote: 'No automated speech accuracy scoring is claimed; clinicians judge and record speech productions.',
  },
  {
    id: 'memory-lagoon',
    engine: 'memory',
    title: 'Memory Lagoon',
    titleEs: 'Laguna de Memoria',
    tagline: 'Flip-and-match pairs with adjustable card counts and visual supports.',
    taglineEs: 'Voltea y empareja tarjetas con dificultad y apoyos ajustables.',
    disciplines: ['OT', 'ABA', 'SLP'],
    skills: ['Working Memory', 'Visual Matching', 'Attention', 'Turn-Taking'],
    ageRange: [3, 12],
    location: 'treasure-lagoon',
    mascot: 'willow',
    accent: 'sky',
    measurableCriteria: 'Matches identical visual pairs across configurable grid sizes.',
  },
  {
    id: 'builder',
    engine: 'patterns',
    variant: 'build',
    title: 'DoodleRaft Builder',
    titleEs: 'Taller DoodleRaft',
    tagline: 'Match and assemble river shapes and raft blueprints step by step.',
    taglineEs: 'Arma diseños y planos de balsas paso a paso.',
    disciplines: ['OT', 'ABA'],
    skills: ['Visual Construction', 'Spatial Relations', 'Executive Function'],
    ageRange: [4, 11],
    location: 'treasure-lagoon',
    mascot: 'finn',
    accent: 'forest',
    measurableCriteria: 'Identifies matching structural pieces to complete visual blueprints.',
  },
  {
    id: 'laundry',
    engine: 'routine',
    variant: 'laundry',
    title: 'Laundry Lagoon',
    titleEs: 'Laguna de Lavandería',
    tagline: 'Sort light/dark clothes, match socks, and sequence wash-dry-fold steps.',
    taglineEs: 'Separa ropa, empareja calcetines y ordena lavar-secar-doblar.',
    disciplines: ['OT', 'ABA'],
    skills: ['IADL Knowledge', 'Categorization', 'Sequencing', 'Matching'],
    ageRange: [4, 12],
    location: 'turtle-town',
    mascot: 'toby',
    accent: 'mint',
    measurableCriteria: 'Sequences laundry steps and discriminates clothing sort groups.',
  },
  {
    id: 'raft-route',
    engine: 'speech',
    variant: 'following-directions',
    title: 'Raft Route',
    titleEs: 'Ruta en Balsa',
    tagline: 'Follow 1-step, 2-step, and spatial directions along the river adventure.',
    taglineEs: 'Sigue instrucciones de 1, 2 o más pasos y conceptos espaciales.',
    disciplines: ['SLP', 'OT', 'ABA', 'PT'],
    skills: ['Following Directions', 'Spatial Concepts', 'Receptive Language'],
    ageRange: [3, 10],
    location: 'forest-trail',
    mascot: 'ollie',
    accent: 'sky',
    measurableCriteria: 'Follows spoken or visual directions across configured step complexity.',
  },
];

export function getCatalogGame(id: string): GameCatalogEntry | undefined {
  return GAME_CATALOG.find((g) => g.id === id);
}

export const THEME_META: Record<ThemeId, { label: string; labelEs: string; accent: string; badge: string; items: string[] }> = {
  river: { label: 'River Adventure', labelEs: 'Aventura en el Río', accent: '#91C9B5', badge: '🌊', items: ['boat', 'paddle', 'fish', 'shell', 'lily'] },
  dinosaurs: { label: 'Dinosaurs', labelEs: 'Dinosaurios', accent: '#64B197', badge: '🦕', items: ['dino', 'egg', 'leaf', 'fossil', 'volcano'] },
  ocean: { label: 'Ocean Friends', labelEs: 'Amigos del Mar', accent: '#5AAFD6', badge: '🐙', items: ['whale', 'shell', 'starfish', 'crab', 'turtle'] },
  space: { label: 'Space Explorers', labelEs: 'Exploradores Espaciales', accent: '#183F3B', badge: '🚀', items: ['rocket', 'star', 'moon', 'planet', 'comet'] },
  garden: { label: 'Garden Patch', labelEs: 'Jardín Mágico', accent: '#ECA99B', badge: '🌻', items: ['flower', 'butterfly', 'ladybug', 'carrot', 'watering can'] },
};
