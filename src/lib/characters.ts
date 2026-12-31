/* Unified 8-character DoodleRaft storybook family.
 * Connects every character to their watercolor artwork, therapeutic domain,
 * and expressive poses/lines across Studio, Library, Games, and Child Mode. */

export type CharacterId = 'ollie' | 'willow' | 'toby' | 'pip' | 'finn' | 'daisy' | 'luna' | 'benny';
export type CharacterExpression = 'waving' | 'celebrating' | 'thinking' | 'encouraging' | 'demonstrating' | 'instructing' | 'assisting';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  species: string;
  role: string;
  roleEs: string;
  image: string;
  accentBg: string;
  phrases: Record<CharacterExpression, string>;
}

const base = import.meta.env.BASE_URL;

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  ollie: {
    id: 'ollie',
    name: 'Ollie the Otter',
    species: 'River Otter',
    role: 'Session planning & guidance',
    roleEs: 'Planificación y guía',
    image: `${base}art/hero-ollie.jpg`,
    accentBg: '#DDF1DB',
    phrases: {
      waving: 'Hi friend! Ready for today’s river adventure?',
      celebrating: 'Woohoo! You did an amazing job!',
      thinking: 'Let’s put together a calm, fun session plan.',
      encouraging: 'Take your time — you’ve got this!',
      demonstrating: 'Watch me try the first step together.',
      instructing: 'Follow the river path step by step!',
      assisting: 'Want a helpful hint? I’m right here!',
    },
  },
  willow: {
    id: 'willow',
    name: 'Willow the Duckling',
    species: 'Duckling',
    role: 'Money management & daily living',
    roleEs: 'Dinero y vida diaria',
    image: `${base}art/river-market.jpg`,
    accentBg: '#FFF3D1',
    phrases: {
      waving: 'Welcome to Little River Market!',
      celebrating: 'Quack-tastic! Exact change!',
      thinking: 'Let’s check our shopping list and budget.',
      encouraging: 'Count each coin slowly — great focus!',
      demonstrating: 'Here’s how we match the price tag.',
      instructing: 'Pick the items on your list, then check out.',
      assisting: 'Let’s count the coins together!',
    },
  },
  toby: {
    id: 'toby',
    name: 'Toby the Turtle',
    species: 'River Turtle',
    role: 'Sequencing & self-care',
    roleEs: 'Secuencias y autocuidado',
    image: `${base}art/morning-routine.jpg`,
    accentBg: '#DDF1DB',
    phrases: {
      waving: 'Good morning! Ready to start our routine?',
      celebrating: 'Sparkling clean! Way to go!',
      thinking: 'What step comes first?',
      encouraging: 'Slow and steady wins the day!',
      demonstrating: 'First we wet the brush, then we scrub!',
      instructing: 'Put each routine card in order.',
      assisting: 'Check step #1 — let’s try it together!',
    },
  },
  pip: {
    id: 'pip',
    name: 'Pip the Frog',
    species: 'Pond Frog',
    role: 'Visual perception & attention',
    roleEs: 'Percepción visual y atención',
    image: `${base}art/river-rescue.jpg`,
    accentBg: '#DDF2FC',
    phrases: {
      waving: 'Ribbit! Spot any hidden treasures?',
      celebrating: 'Eagle eyes! You found them all!',
      thinking: 'Scan slowly from left to right.',
      encouraging: 'Look closely among the lily pads!',
      demonstrating: 'I’ll shine my magnifying glass to help.',
      instructing: 'Tap each hidden treasure when you spot it.',
      assisting: 'Here’s a gentle glow to guide your eyes.',
    },
  },
  finn: {
    id: 'finn',
    name: 'Finn the Fox',
    species: 'Woodland Fox',
    role: 'Creativity & fine motor skills',
    roleEs: 'Creatividad y motricidad fina',
    image: `${base}art/art-studio.jpg`,
    accentBg: '#FFE8DE',
    phrases: {
      waving: 'Welcome to my Woodland Art Studio!',
      celebrating: 'What a colorful masterpiece!',
      thinking: 'Which color matches this number?',
      encouraging: 'Smooth, steady strokes — looks wonderful!',
      demonstrating: 'Start at the green dot and trace along.',
      instructing: 'Pick a color swatch and tap to fill!',
      assisting: 'Let’s try one brushstroke together.',
    },
  },
  daisy: {
    id: 'daisy',
    name: 'Daisy the Dinosaur',
    species: 'Baby Dinosaur',
    role: 'Dressing & motor planning',
    roleEs: 'Vestirse y planeamiento motor',
    image: `${base}art/char-daisy-dino.jpg`,
    accentBg: '#DDF1DB',
    phrases: {
      waving: 'Roar! Help me get dressed for the weather!',
      celebrating: 'All zipped up and ready to explore!',
      thinking: 'Hmm, what should I wear in the rain?',
      encouraging: 'You’re a dressing superstar!',
      demonstrating: 'Arms go through sleeves first!',
      instructing: 'Drag or tap the right clothes onto me.',
      assisting: 'Look at the weather window for a clue!',
    },
  },
  luna: {
    id: 'luna',
    name: 'Luna the Owl',
    species: 'Woodland Owl',
    role: 'Communication & language',
    roleEs: 'Comunicación y lenguaje',
    image: `${base}art/char-luna-owl.jpg`,
    accentBg: '#EAE4F7',
    phrases: {
      waving: 'Hoo-ray! Let’s practice words and stories!',
      celebrating: 'Clear and confident! Wonderful!',
      thinking: 'Listen closely to the target sound.',
      encouraging: 'Your voice sounds great today!',
      demonstrating: 'Listen to how I say the word.',
      instructing: 'Spin the wheel and say your target word.',
      assisting: 'Let’s break the sentence into Who, Doing, Where.',
    },
  },
  benny: {
    id: 'benny',
    name: 'Benny the Bear',
    species: 'Honey Bear',
    role: 'Emotional regulation',
    roleEs: 'Regulación emocional',
    image: `${base}art/char-benny-bear.jpg`,
    accentBg: '#FFF3D1',
    phrases: {
      waving: 'Hi friend, I’m Benny. How is your body feeling?',
      celebrating: 'Deep breaths feel so peaceful!',
      thinking: 'Let’s pick a calm tool that feels good.',
      encouraging: 'It’s always okay to ask for a break.',
      demonstrating: 'Breathe in like smelling a flower, out like blowing bubbles.',
      instructing: 'Tap the feeling face that matches right now.',
      assisting: 'Take a cozy pause whenever you need.',
    },
  },
};

export const CHARACTER_LIST: CharacterProfile[] = Object.values(CHARACTERS);
