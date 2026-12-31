/* Phase 7: Unified PLAY · PRACTICE · PRINT Goal Bundle Registry
 * Connects every major therapeutic goal to:
 *   1. Interactive Game
 *   2. Hands-On Physical Practice
 *   3. Printable & Digital ("Draw on Page") Worksheet
 *   4. Bilingual Caregiver Home Carryover
 *   5. Measurable Trial Criteria */

export interface PlayPracticePrintBundle {
  id: string;
  goalKeyword: string;
  title: string;
  titleEs: string;
  discipline: 'OT' | 'SLP' | 'ABA' | 'PT';
  gameId: string;
  worksheetId: string;
  handsOnActivity: string;
  handsOnActivityEs: string;
  caregiverHomeTip: string;
  caregiverHomeTipEs: string;
}

export const PLAY_PRACTICE_PRINT_BUNDLES: PlayPracticePrintBundle[] = [
  {
    id: 'ppp-dressing',
    goalKeyword: 'dress',
    title: 'Weather-Appropriate Dressing & Fasteners',
    titleEs: 'Vestirse según el Clima y Cierres',
    discipline: 'OT',
    gameId: 'dress-up',
    worksheetId: 'dressing-sequence',
    handsOnActivity: 'Practice pulling a real jacket zipper up 3 times and fastening 2 large coat buttons.',
    handsOnActivityEs: 'Practicar subir el cierre de una chaqueta 3 veces y abrochar 2 botones grandes.',
    caregiverHomeTip: 'Let your child choose tomorrow’s coat or shoes based on the morning weather forecast.',
    caregiverHomeTipEs: 'Deja que tu hijo elija su abrigo o zapatos según el clima de la mañana.',
  },
  {
    id: 'ppp-money',
    goalKeyword: 'money',
    title: 'Functional Money & Budgeting',
    titleEs: 'Dinero Funcional y Presupuesto',
    discipline: 'OT',
    gameId: 'little-river-market',
    worksheetId: 'coin-counting',
    handsOnActivity: 'Sort real coins (pennies, nickels, dimes, quarters) and count out $1.00 for a pretend snack.',
    handsOnActivityEs: 'Separar monedas reales y contar $1.00 para una merienda de juego.',
    caregiverHomeTip: 'Ask your child to compare two item prices at the grocery store and pick the lower price.',
    caregiverHomeTipEs: 'Pídele a tu hijo comparar dos precios en la tienda y elegir el más bajo.',
  },
  {
    id: 'ppp-scanning',
    goalKeyword: 'scan',
    title: 'Visual Scanning & Figure-Ground',
    titleEs: 'Rastreo Visual y Figura-Fondo',
    discipline: 'OT',
    gameId: 'river-rescue',
    worksheetId: 'figure-ground',
    handsOnActivity: 'Find 4 specific utensil or toy items inside a crowded bin using a left-to-right scan.',
    handsOnActivityEs: 'Encontrar 4 objetos específicos en una caja llena escaneando de izquierda a derecha.',
    caregiverHomeTip: 'Play "I Spy" on a bookshelf or kitchen counter while waiting for dinner.',
    caregiverHomeTipEs: 'Juega "Veo, veo" en la cocina o estantería mientras esperan la cena.',
  },
  {
    id: 'ppp-directions',
    goalKeyword: 'direction',
    title: 'Following 1- to 3-Step Directions',
    titleEs: 'Seguir Instrucciones de 1 a 3 Pasos',
    discipline: 'SLP',
    gameId: 'raft-route',
    worksheetId: 'following-directions',
    handsOnActivity: 'Give 2-step movement directions around the room ("Walk under the arch, then tap the red cone").',
    handsOnActivityEs: 'Dar instrucciones de 2 pasos en la sala ("Pasa por el arco y toca el cono rojo").',
    caregiverHomeTip: 'Use "First... then..." visual cues during clean-up time at home.',
    caregiverHomeTipEs: 'Usa apoyos visuales de "Primero... después..." al recoger los juguetes.',
  },
  {
    id: 'ppp-prewriting',
    goalKeyword: 'motor',
    title: 'Visual-Motor & Prewriting Strokes',
    titleEs: 'Motricidad Visual y Trazos',
    discipline: 'OT',
    gameId: 'rainbow-cove',
    worksheetId: 'prewriting-strokes',
    handsOnActivity: 'Trace paths in a shallow sand/salt tray or with chunky sidewalk chalk on vertical paper.',
    handsOnActivityEs: 'Trazar caminos en arena o con tiza gruesa sobre papel en la pared.',
    caregiverHomeTip: 'Tape coloring paper to the fridge or wall to build shoulder and wrist stability.',
    caregiverHomeTipEs: 'Pega papel para colorear en la pared para fortalecer hombro y muñeca.',
  },
];

export function matchBundleForGoal(goalText: string): PlayPracticePrintBundle {
  const lower = goalText.toLowerCase();
  return PLAY_PRACTICE_PRINT_BUNDLES.find((b) => lower.includes(b.goalKeyword)) ?? PLAY_PRACTICE_PRINT_BUNDLES[0];
}
