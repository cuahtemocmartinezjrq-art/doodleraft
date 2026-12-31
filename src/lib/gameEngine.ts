/* Reusable game engine. Games run from declarative GameConfig payloads that are
   validated and interpreted — never eval'd or executed as code. Supports all six
   pediatric game kinds distinctly in English and Spanish. */

import type { GameConfig } from '@/lib/assistant';

export interface GameOption {
  emoji: string;
  label: string;
  sublabel?: string;
}

export interface GameRound {
  prompt: string;
  promptEs: string;
  /** Optional visual cue shown above the options (e.g., pattern sequence or sentence frame). */
  cue?: string;
  cueEs?: string;
  options: GameOption[];
  correctIndex: number;
  emoji: string;
  showLabels?: boolean;
}

export interface GameDefinition {
  title: string;
  titleEs: string;
  kind: GameConfig['kind'];
  rounds: GameRound[];
}

interface PoolItem {
  emoji: string;
  en: string;
  es: string;
  hintEn?: string;
  hintEs?: string;
}

const ITEM_POOLS: Record<string, PoolItem[]> = {
  animals: [
    { emoji: '🐶', en: 'dog', es: 'perro', hintEn: 'barks and plays fetch', hintEs: 'ladra y juega' },
    { emoji: '🐱', en: 'cat', es: 'gato', hintEn: 'purrs and climbs', hintEs: 'ronronea y trepa' },
    { emoji: '🐰', en: 'rabbit', es: 'conejo', hintEn: 'hops with long ears', hintEs: 'salta con orejas largas' },
    { emoji: '🦊', en: 'fox', es: 'zorro', hintEn: 'fluffy orange tail', hintEs: 'cola naranja esponjosa' },
    { emoji: '🐻', en: 'bear', es: 'oso', hintEn: 'big and furry', hintEs: 'grande y peludo' },
    { emoji: '🐼', en: 'panda', es: 'panda', hintEn: 'eats bamboo', hintEs: 'come bambú' },
    { emoji: '🐸', en: 'frog', es: 'rana', hintEn: 'jumps in a pond', hintEs: 'salta en el agua' },
    { emoji: '🐙', en: 'octopus', es: 'pulpo', hintEn: 'swims with 8 arms', hintEs: 'nada con 8 brazos' },
  ],
  food: [
    { emoji: '🍎', en: 'apple', es: 'manzana', hintEn: 'crunchy red fruit', hintEs: 'fruta roja crujiente' },
    { emoji: '🍌', en: 'banana', es: 'plátano', hintEn: 'yellow fruit you peel', hintEs: 'fruta amarilla que se pela' },
    { emoji: '🍇', en: 'grapes', es: 'uvas', hintEn: 'small round bunch', hintEs: 'racimo de bolitas' },
    { emoji: '🍕', en: 'pizza', es: 'pizza', hintEn: 'cheesy slice', hintEs: 'rebanada con queso' },
    { emoji: '🥕', en: 'carrot', es: 'zanahoria', hintEn: 'orange crunchy veggie', hintEs: 'verdura naranja' },
    { emoji: '🍓', en: 'strawberry', es: 'fresa', hintEn: 'sweet red berry', hintEs: 'baya roja dulce' },
    { emoji: '🧀', en: 'cheese', es: 'queso', hintEn: 'yellow dairy snack', hintEs: 'bocadillo amarillo' },
    { emoji: '🍞', en: 'bread', es: 'pan', hintEn: 'used for sandwiches', hintEs: 'para hacer sándwich' },
  ],
  vehicles: [
    { emoji: '🚗', en: 'car', es: 'coche', hintEn: 'drives on roads', hintEs: 'anda por la calle' },
    { emoji: '🚌', en: 'bus', es: 'autobús', hintEn: 'carries many kids', hintEs: 'lleva a muchos niños' },
    { emoji: '🚒', en: 'fire truck', es: 'camión de bomberos', hintEn: 'puts out fires', hintEs: 'apaga incendios' },
    { emoji: '✈️', en: 'plane', es: 'avión', hintEn: 'flies in the sky', hintEs: 'vuela en el cielo' },
    { emoji: '🚂', en: 'train', es: 'tren', hintEn: 'rides on tracks', hintEs: 'anda sobre rieles' },
    { emoji: '🚲', en: 'bike', es: 'bicicleta', hintEn: 'you pedal with feet', hintEs: 'se pedalea con los pies' },
    { emoji: '🚁', en: 'helicopter', es: 'helicóptero', hintEn: 'spins blades overhead', hintEs: 'tiene hélices arriba' },
    { emoji: '🛴', en: 'scooter', es: 'patinete', hintEn: 'push with one foot', hintEs: 'se empuja con un pie' },
  ],
  nature: [
    { emoji: '⭐', en: 'star', es: 'estrella', hintEn: 'twinkles at night', hintEs: 'brilla de noche' },
    { emoji: '🌙', en: 'moon', es: 'luna', hintEn: 'glows when we sleep', hintEs: 'sale al dormir' },
    { emoji: '☀️', en: 'sun', es: 'sol', hintEn: 'warm and bright', hintEs: 'caliente y brillante' },
    { emoji: '🌈', en: 'rainbow', es: 'arcoíris', hintEn: 'colors after rain', hintEs: 'colores tras la lluvia' },
    { emoji: '🌸', en: 'flower', es: 'flor', hintEn: 'grows petals', hintEs: 'tiene pétalos' },
    { emoji: '🌳', en: 'tree', es: 'árbol', hintEn: 'tall with green leaves', hintEs: 'alto con hojas' },
    { emoji: '🌊', en: 'wave', es: 'ola', hintEn: 'splashes in the ocean', hintEs: 'salpica en el mar' },
    { emoji: '❄️', en: 'snowflake', es: 'copo de nieve', hintEn: 'cold winter drop', hintEs: 'frío de invierno' },
  ],
  feelings: [
    { emoji: '😊', en: 'happy', es: 'feliz', hintEn: 'smiling inside', hintEs: 'con una sonrisa' },
    { emoji: '😢', en: 'sad', es: 'triste', hintEn: 'feels like crying', hintEs: 'ganas de llorar' },
    { emoji: '😠', en: 'angry', es: 'enojado', hintEn: 'needs a deep breath', hintEs: 'necesita respirar hondo' },
    { emoji: '😮', en: 'surprised', es: 'sorprendido', hintEn: 'did not expect it', hintEs: 'no lo esperaba' },
    { emoji: '😴', en: 'sleepy', es: 'cansado', hintEn: 'ready for rest', hintEs: 'listo para descansar' },
    { emoji: '😌', en: 'calm', es: 'calmado', hintEn: 'body feels relaxed', hintEs: 'cuerpo relajado' },
  ],
};

const CATEGORY_LABELS: Record<string, { en: string; es: string }> = {
  animals: { en: 'an animal', es: 'un animal' },
  food: { en: 'a food', es: 'una comida' },
  vehicles: { en: 'a vehicle', es: 'un vehículo' },
  nature: { en: 'from nature', es: 'de la naturaleza' },
  feelings: { en: 'a feeling', es: 'una emoción' },
};

const SOUND_BANKS: Record<string, { en: PoolItem[]; es: PoolItem[] }> = {
  s: {
    en: [
      { emoji: '☀️', en: 'sun', es: 'sol' },
      { emoji: '⭐', en: 'star', es: 'estrella' },
      { emoji: '🐍', en: 'snake', es: 'serpiente' },
      { emoji: '🧦', en: 'sock', es: 'calcetín' },
      { emoji: '🍓', en: 'strawberry', es: 'fresa' },
      { emoji: '🥄', en: 'spoon', es: 'cuchara' },
    ],
    es: [
      { emoji: '☀️', en: 'sun', es: 'sol' },
      { emoji: '🪑', en: 'chair', es: 'silla' },
      { emoji: '🐍', en: 'snake', es: 'serpiente' },
      { emoji: '🐸', en: 'frog', es: 'sapo' },
      { emoji: '🧢', en: 'hat', es: 'sombrero' },
    ],
  },
  r: {
    en: [
      { emoji: '🐰', en: 'rabbit', es: 'conejo' },
      { emoji: '🌈', en: 'rainbow', es: 'arcoíris' },
      { emoji: '🤖', en: 'robot', es: 'robot' },
      { emoji: '🚀', en: 'rocket', es: 'cohete' },
      { emoji: '💍', en: 'ring', es: 'anillo' },
    ],
    es: [
      { emoji: '🐸', en: 'frog', es: 'rana' },
      { emoji: '🌹', en: 'rose', es: 'rosa' },
      { emoji: '🤖', en: 'robot', es: 'robot' },
      { emoji: '🐭', en: 'mouse', es: 'ratón' },
      { emoji: '🎁', en: 'gift', es: 'regalo' },
    ],
  },
  l: {
    en: [
      { emoji: '🦁', en: 'lion', es: 'león' },
      { emoji: '🍋', en: 'lemon', es: 'limón' },
      { emoji: '🍃', en: 'leaf', es: 'hoja' },
      { emoji: '💡', en: 'lamp', es: 'lámpara' },
      { emoji: '🔒', en: 'lock', es: 'candado' },
    ],
    es: [
      { emoji: '🦁', en: 'lion', es: 'león' },
      { emoji: '🌙', en: 'moon', es: 'luna' },
      { emoji: '🍋', en: 'lemon', es: 'limón' },
      { emoji: '🐺', en: 'wolf', es: 'lobo' },
      { emoji: '✏️', en: 'pencil', es: 'lápiz' },
    ],
  },
  k: {
    en: [
      { emoji: '🐱', en: 'cat', es: 'gato' },
      { emoji: '🚗', en: 'car', es: 'coche' },
      { emoji: '🥕', en: 'carrot', es: 'zanahoria' },
      { emoji: '🔑', en: 'key', es: 'llave' },
      { emoji: '👑', en: 'crown', es: 'corona' },
    ],
    es: [
      { emoji: '🏠', en: 'house', es: 'casa' },
      { emoji: '🐰', en: 'rabbit', es: 'conejo' },
      { emoji: '🥄', en: 'spoon', es: 'cuchara' },
      { emoji: '🛏️', en: 'bed', es: 'cama' },
      { emoji: '🥥', en: 'coconut', es: 'coco' },
    ],
  },
  p: {
    en: [
      { emoji: '🍕', en: 'pizza', es: 'pizza' },
      { emoji: '🐼', en: 'panda', es: 'panda' },
      { emoji: '🍐', en: 'pear', es: 'pera' },
      { emoji: '✏️', en: 'pencil', es: 'lápiz' },
      { emoji: '🐧', en: 'penguin', es: 'pingüino' },
    ],
    es: [
      { emoji: '🐶', en: 'dog', es: 'perro' },
      { emoji: '🦆', en: 'duck', es: 'pato' },
      { emoji: '🍕', en: 'pizza', es: 'pizza' },
      { emoji: '🍐', en: 'pear', es: 'pera' },
      { emoji: '🐟', en: 'fish', es: 'pez' },
    ],
  },
  m: {
    en: [
      { emoji: '🌙', en: 'moon', es: 'luna' },
      { emoji: '🐵', en: 'monkey', es: 'mono' },
      { emoji: '🥛', en: 'milk', es: 'leche' },
      { emoji: '🐭', en: 'mouse', es: 'ratón' },
      { emoji: '🗺️', en: 'map', es: 'mapa' },
    ],
    es: [
      { emoji: '🍎', en: 'apple', es: 'manzana' },
      { emoji: '🐵', en: 'monkey', es: 'mono' },
      { emoji: '🖐️', en: 'hand', es: 'mano' },
      { emoji: '🌽', en: 'corn', es: 'maíz' },
    ],
  },
  f: {
    en: [
      { emoji: '🐟', en: 'fish', es: 'pez' },
      { emoji: '🐸', en: 'frog', es: 'rana' },
      { emoji: '🌸', en: 'flower', es: 'flor' },
      { emoji: '🦊', en: 'fox', es: 'zorro' },
      { emoji: '🔥', en: 'fire', es: 'fuego' },
    ],
    es: [
      { emoji: '🌸', en: 'flower', es: 'flor' },
      { emoji: '🍓', en: 'strawberry', es: 'fresa' },
      { emoji: '🔥', en: 'fire', es: 'fuego' },
      { emoji: '🔦', en: 'flashlight', es: 'foco' },
    ],
  },
  b: {
    en: [
      { emoji: '🐻', en: 'bear', es: 'oso' },
      { emoji: '🍌', en: 'banana', es: 'plátano' },
      { emoji: '🚌', en: 'bus', es: 'autobús' },
      { emoji: '🚲', en: 'bike', es: 'bicicleta' },
      { emoji: '🎈', en: 'balloon', es: 'globo' },
    ],
    es: [
      { emoji: '⛵', en: 'boat', es: 'barco' },
      { emoji: '🚲', en: 'bike', es: 'bicicleta' },
      { emoji: '⚽', en: 'ball', es: 'balón' },
      { emoji: '🦉', en: 'owl', es: 'búho' },
    ],
  },
  t: {
    en: [
      { emoji: '🌳', en: 'tree', es: 'árbol' },
      { emoji: '🚂', en: 'train', es: 'tren' },
      { emoji: '🐢', en: 'turtle', es: 'tortuga' },
      { emoji: '🌮', en: 'taco', es: 'taco' },
      { emoji: '🐯', en: 'tiger', es: 'tigre' },
    ],
    es: [
      { emoji: '🐢', en: 'turtle', es: 'tortuga' },
      { emoji: '🚂', en: 'train', es: 'tren' },
      { emoji: '🐯', en: 'tiger', es: 'tigre' },
      { emoji: '🌮', en: 'taco', es: 'taco' },
    ],
  },
  g: {
    en: [
      { emoji: '🍇', en: 'grapes', es: 'uvas' },
      { emoji: '🦒', en: 'giraffe', es: 'jirafa' },
      { emoji: '🎁', en: 'gift', es: 'regalo' },
      { emoji: '🎸', en: 'guitar', es: 'guitarra' },
      { emoji: '🐐', en: 'goat', es: 'cabra' },
    ],
    es: [
      { emoji: '🐱', en: 'cat', es: 'gato' },
      { emoji: '🎸', en: 'guitar', es: 'guitarra' },
      { emoji: '🎈', en: 'balloon', es: 'globo' },
      { emoji: '🍪', en: 'cookie', es: 'galleta' },
    ],
  },
};

const SENTENCE_FRAMES: { en: string; es: string; answer: PoolItem; distractors: PoolItem[] }[] = [
  {
    en: 'The dog is eating a ___',
    es: 'El perro está comiendo un ___',
    answer: { emoji: '🦴', en: 'bone', es: 'hueso' },
    distractors: [
      { emoji: '🚗', en: 'car', es: 'coche' },
      { emoji: '⭐', en: 'star', es: 'estrella' },
      { emoji: '🧦', en: 'sock', es: 'calcetín' },
    ],
  },
  {
    en: 'We ride to school on the ___',
    es: 'Vamos a la escuela en el ___',
    answer: { emoji: '🚌', en: 'bus', es: 'autobús' },
    distractors: [
      { emoji: '🍌', en: 'banana', es: 'plátano' },
      { emoji: '🐸', en: 'frog', es: 'rana' },
      { emoji: '🌸', en: 'flower', es: 'flor' },
    ],
  },
  {
    en: 'When it rains, we might see a ___',
    es: 'Cuando llueve, podemos ver un ___',
    answer: { emoji: '🌈', en: 'rainbow', es: 'arcoíris' },
    distractors: [
      { emoji: '🍕', en: 'pizza', es: 'pizza' },
      { emoji: '🐻', en: 'bear', es: 'oso' },
      { emoji: '🛴', en: 'scooter', es: 'patinete' },
    ],
  },
  {
    en: 'At bedtime we look at the ___',
    es: 'Al dormir miramos la ___',
    answer: { emoji: '🌙', en: 'moon', es: 'luna' },
    distractors: [
      { emoji: '🥕', en: 'carrot', es: 'zanahoria' },
      { emoji: '🚒', en: 'fire truck', es: 'camión' },
      { emoji: '🐰', en: 'rabbit', es: 'conejo' },
    ],
  },
  {
    en: 'I feel ___ when I get a hug.',
    es: 'Me siento ___ cuando me dan un abrazo.',
    answer: { emoji: '😊', en: 'happy', es: 'feliz' },
    distractors: [
      { emoji: '🚂', en: 'train', es: 'tren' },
      { emoji: '🍎', en: 'apple', es: 'manzana' },
      { emoji: '❄️', en: 'snowflake', es: 'nieve' },
    ],
  },
  {
    en: 'The frog jumps into the ___',
    es: 'La rana salta dentro del ___',
    answer: { emoji: '🌊', en: 'water', es: 'agua' },
    distractors: [
      { emoji: '🧀', en: 'cheese', es: 'queso' },
      { emoji: '✈️', en: 'plane', es: 'avión' },
      { emoji: '⭐', en: 'star', es: 'estrella' },
    ],
  },
];

const PATTERN_SETS = [
  ['🔵', '🟡', '🟢', '🔴'],
  ['⭐', '🌙', '☀️', '🌈'],
  ['🍎', '🍌', '🍇', '🍓'],
  ['🐶', '🐱', '🐰', '🐸'],
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickN<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, Math.min(n, arr.length));
}

function toOption(item: PoolItem, lang: 'en' | 'es'): GameOption {
  return {
    emoji: item.emoji,
    label: lang === 'es' ? item.es : item.en,
  };
}

/* Interprets a declarative config into concrete, distinct playable rounds. */
export function buildGame(config: GameConfig): GameDefinition {
  const lang: 'en' | 'es' = config.payload.language === 'es' ? 'es' : 'en';
  const categoryKeys = Object.keys(ITEM_POOLS);
  const category = typeof config.payload.category === 'string' && ITEM_POOLS[config.payload.category]
    ? config.payload.category
    : pickN(categoryKeys, 1)[0];
  const pool = ITEM_POOLS[category];
  const optionCount = config.difficulty >= 3 ? 4 : config.difficulty === 2 ? 3 : 2;
  const rounds: GameRound[] = [];
  const rawSound = typeof config.payload.sound === 'string' ? config.payload.sound.toLowerCase() : 's';
  const sound = SOUND_BANKS[rawSound] ? rawSound : 's';

  for (let i = 0; i < config.rounds; i++) {
    if (config.kind === 'sorting') {
      const catPool = ITEM_POOLS[categoryKeys[i % categoryKeys.length]];
      const targetCat = categoryKeys[i % categoryKeys.length];
      const target = catPool[Math.floor(Math.random() * catPool.length)];
      const otherItems = categoryKeys
        .filter((k) => k !== targetCat)
        .flatMap((k) => ITEM_POOLS[k]);
      const distractors = pickN(otherItems, optionCount - 1);
      const opts = shuffle([target, ...distractors]);
      rounds.push({
        prompt: `Which one is ${CATEGORY_LABELS[targetCat].en}?`,
        promptEs: `¿Cuál es ${CATEGORY_LABELS[targetCat].es}?`,
        options: opts.map((o) => toOption(o, lang)),
        correctIndex: opts.indexOf(target),
        emoji: target.emoji,
        showLabels: true,
      });
    } else if (config.kind === 'sound-hunt') {
      const bank = SOUND_BANKS[sound][lang].filter((item) => item.emoji !== 'Table');
      const target = bank[i % bank.length];
      const allOther = Object.values(ITEM_POOLS)
        .flat()
        .filter((item) => {
          const w = (lang === 'es' ? item.es : item.en).toLowerCase();
          return !w.includes(sound) && item.emoji !== target.emoji;
        });
      const fallbackOther = allOther.length >= optionCount - 1
        ? allOther
        : Object.values(ITEM_POOLS).flat().filter((item) => item.emoji !== target.emoji);
      const distractors = pickN(fallbackOther, optionCount - 1);
      const opts = shuffle([target, ...distractors]);
      rounds.push({
        prompt: `Which word has the /${sound}/ sound?`,
        promptEs: `¿Qué palabra tiene el sonido /${sound}/?`,
        options: opts.map((o) => toOption(o, lang)),
        correctIndex: opts.indexOf(target),
        emoji: target.emoji,
        showLabels: true,
      });
    } else if (config.kind === 'patterns') {
      const palette = PATTERN_SETS[i % PATTERN_SETS.length];
      const [a, b, c] = palette;
      const pattern = config.difficulty === 1
        ? [a, b, a, b]
        : config.difficulty === 2
          ? (i % 2 === 0 ? [a, a, b, a, a] : [a, b, b, a, b])
          : [a, b, c, a, b];
      const answerEmoji = config.difficulty === 1 ? a : config.difficulty === 2 ? b : c;
      const distractors = pickN(palette.filter((em) => em !== answerEmoji), optionCount - 1);
      const opts = shuffle([answerEmoji, ...distractors]);
      rounds.push({
        prompt: 'What comes next in the pattern?',
        promptEs: '¿Qué sigue en el patrón?',
        cue: `${pattern.join('  ')}  ❓`,
        cueEs: `${pattern.join('  ')}  ❓`,
        options: opts.map((emoji) => ({ emoji, label: '' })),
        correctIndex: opts.indexOf(answerEmoji),
        emoji: answerEmoji,
        showLabels: false,
      });
    } else if (config.kind === 'sentence-builder') {
      const frame = SENTENCE_FRAMES[i % SENTENCE_FRAMES.length];
      const distractors = pickN(frame.distractors, optionCount - 1);
      const opts = shuffle([frame.answer, ...distractors]);
      rounds.push({
        prompt: 'Finish the sentence:',
        promptEs: 'Completa la oración:',
        cue: frame.en,
        cueEs: frame.es,
        options: opts.map((o) => toOption(o, lang)),
        correctIndex: opts.indexOf(frame.answer),
        emoji: frame.answer.emoji,
        showLabels: true,
      });
    } else if (config.kind === 'following-directions') {
      const target = pool[i % pool.length];
      const distractors = pickN(pool.filter((item) => item.emoji !== target.emoji), optionCount - 1);
      const opts = shuffle([target, ...distractors]);
      const useHint = config.difficulty >= 2 && target.hintEn && target.hintEs;
      rounds.push({
        prompt: useHint
          ? `Listen and find the one that ${target.hintEn}.`
          : `Tap the ${target.en}.`,
        promptEs: useHint
          ? `Escucha y toca el que ${target.hintEs}.`
          : `Toca: ${target.es}.`,
        options: opts.map((o) => toOption(o, lang)),
        correctIndex: opts.indexOf(target),
        emoji: target.emoji,
        showLabels: config.difficulty === 1,
      });
    } else {
      // matching
      const target = pool[Math.floor(Math.random() * pool.length)];
      const distractors = pickN(pool.filter((item) => item.emoji !== target.emoji), optionCount - 1);
      const opts = shuffle([target, ...distractors]);
      rounds.push({
        prompt: `Find the: ${target.en}`,
        promptEs: `Encuentra: ${target.es}`,
        options: opts.map((o) => toOption(o, lang)),
        correctIndex: opts.indexOf(target),
        emoji: target.emoji,
        showLabels: config.difficulty === 1,
      });
    }
  }

  return { title: config.title, titleEs: config.titleEs, kind: config.kind, rounds };
}

export interface GameScore {
  roundsPlayed: number;
  independentCorrect: number;
  prompted: number;
  incorrect: number;
}

export function emptyScore(): GameScore {
  return { roundsPlayed: 0, independentCorrect: 0, prompted: 0, incorrect: 0 };
}
