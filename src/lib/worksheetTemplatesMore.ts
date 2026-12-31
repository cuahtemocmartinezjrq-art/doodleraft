/* Authored Therapy Worksheet Templates 7–30 (OT, SLP, ABA, PT).
 * Each template scales stimuli count & complexity genuinely by difficulty level
 * and includes reviewed EN/ES clinical guidance, adaptations, and answer keys. */

import {
  frameSvg,
  strokePath,
  type RenderOptions,
  type WorksheetTemplate,
} from './worksheetGenerator.ts';

function makeMeta(
  partial: Omit<WorksheetTemplate, 'therapistDirections' | 'therapistDirectionsEs' | 'childInstructions' | 'childInstructionsEs' | 'adaptations' | 'measurableTrial' | 'measurableTrialEs' | 'handsOnAlternative' | 'handsOnAlternativeEs' | 'materials' | 'materialsEs'> &
    Partial<Pick<WorksheetTemplate, 'therapistDirections' | 'therapistDirectionsEs' | 'childInstructions' | 'childInstructionsEs' | 'adaptations' | 'measurableTrial' | 'measurableTrialEs' | 'handsOnAlternative' | 'handsOnAlternativeEs' | 'materials' | 'materialsEs'>>
): WorksheetTemplate {
  return {
    materials: ['Printed worksheet', 'Pencil or crayons'],
    materialsEs: ['Hoja impresa', 'Lápiz o crayones'],
    therapistDirections: 'Introduce one model item first, then fade verbal cues as the learner builds confidence.',
    therapistDirectionsEs: 'Modele el primer ejercicio y reduzca las ayudas verbales gradualmente.',
    childInstructions: 'Follow each step at your own pace.',
    childInstructionsEs: 'Sigue cada paso a tu propio ritmo.',
    adaptations: {
      simplify: 'Fold the sheet in half to show fewer items at once.',
      simplifyEs: 'Dobla la hoja por la mitad para mostrar menos ejercicios.',
      challenge: 'Ask the learner to explain their reasoning aloud.',
      challengeEs: 'Pide al estudiante que explique su razonamiento en voz alta.',
    },
    measurableTrial: 'Completes ≥80% of items with clinician-recorded cueing level.',
    measurableTrialEs: 'Completa ≥80% de los ejercicios con el nivel de apoyo registrado.',
    handsOnAlternative: 'Practice the same concept using tabletop manipulatives.',
    handsOnAlternativeEs: 'Practica el mismo concepto con materiales manipulativos.',
    ...partial,
  };
}

export const MORE_WORKSHEET_TEMPLATES: WorksheetTemplate[] = [
  /* 7. Color-by-Number */
  makeMeta({
    id: 'color-by-number',
    title: 'Color-by-Number Scene',
    titleEs: 'Colorea por Número',
    discipline: 'OT',
    skillCategory: 'Visual Motor',
    functionalGoal: 'Number-to-color matching and controlled coloring within boundaries',
    functionalGoalEs: 'Asociación número-color y coloreado dentro de bordes',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'crayons',
    materials: ['Crayons (blue, yellow, green, coral)'],
    materialsEs: ['Crayones (azul, amarillo, verde, coral)'],
    format: 'print',
    physicalObservationOnly: false,
    variants: [
      { value: 'river-boat', label: 'River Boat', labelEs: 'Bote en el Río' },
      { value: 'sun-hills', label: 'Sunny Meadow', labelEs: 'Pradera Soleada' },
    ],
    hasAnswerKey: true,
    render: (opts: RenderOptions) => {
      const regions = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const es = opts.language === 'es';
      const colors: Record<number, string> = { 1: '#92C7DF', 2: '#DCE9D8', 3: '#F2C56B', 4: '#CB785F' };
      const names = es ? ['1 = Azul', '2 = Verde', '3 = Amarillo', '4 = Coral'] : ['1 = Blue', '2 = Green', '3 = Yellow', '4 = Coral'];
      const legend = `<text x="36" y="150" font-size="13" font-weight="800" fill="#173C35">${names.join('   ·   ')}</text>`;

      // Closed fillable regions of an original River Sailboat scene
      const allRegions = [
        { id: 'sky', num: 1, d: 'M48 176 H564 V410 H48 Z', lx: 110, ly: 230 },
        { id: 'water', num: 1, d: 'M48 410 H564 V660 H48 Z', lx: 110, ly: 560 },
        { id: 'sun', num: 3, d: 'M480 235 m-42,0 a42,42 0 1,0 84,0 a42,42 0 1,0 -84,0', lx: 480, ly: 242 },
        { id: 'hull', num: 4, d: 'M165 430 H445 L405 510 H205 Z', lx: 305, ly: 478 },
        { id: 'sail1', num: 3, d: 'M302 215 V415 H185 Z', lx: 260, ly: 365 },
        { id: 'sail2', num: 2, d: 'M312 245 V415 H415 Z', lx: 348, ly: 375 },
        { id: 'hill', num: 2, d: 'M48 410 Q160 330 280 410 Z', lx: 155, ly: 392 },
        { id: 'flag', num: 4, d: 'M302 190 L352 204 L302 218 Z', lx: 318, ly: 208 },
      ];
      const active = allRegions.slice(0, regions);
      const drawShapes = (colored: boolean) =>
        active
          .map(
            (r) =>
              `<path d="${r.d}" fill="${colored ? (opts.inkFriendly ? '#E5E5E5' : colors[r.num]) : '#FFFFFF'}" stroke="#173C35" stroke-width="2.4" stroke-linejoin="round"/>
               <text x="${r.lx}" y="${r.ly}" font-size="18" font-weight="900" fill="#173C35" text-anchor="middle">${r.num}</text>`
          )
          .join('');

      return {
        svg: frameSvg(opts, es ? 'Colorea por Número' : 'Color-by-Number Scene', es ? 'Colorea cada zona según el número.' : 'Match each number to its color in the legend.', '#267B70', legend + drawShapes(false)),
        answerKeySvg: frameSvg(opts, es ? 'Colorea por Número' : 'Color-by-Number Scene', es ? 'Escena completada.' : 'Completed color guide.', '#267B70', legend + drawShapes(true), true),
        stimuliCount: regions,
      };
    },
  }),

  /* 8. Visual Patterns */
  makeMeta({
    id: 'visual-patterns',
    title: 'Visual Pattern Completion',
    titleEs: 'Completar Patrones Visuales',
    discipline: 'OT',
    skillCategory: 'Executive Function',
    functionalGoal: 'Identify and extend AB, ABC, and ABCD visual sequences',
    functionalGoalEs: 'Identificar y continuar secuencias visuales AB, ABC y ABCD',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'shapes', label: 'Geometric Shapes', labelEs: 'Figuras Geométricas' },
      { value: 'numbers', label: 'Number Patterns', labelEs: 'Patrones Numéricos' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const rows = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const es = opts.language === 'es';
      const tokens = opts.variant === 'numbers' ? ['2', '4', '6', '8'] : ['●', '▲', '■', '★'];
      let body = '';
      let keyBody = '';
      for (let r = 0; r < rows; r++) {
        const y = 166 + r * Math.floor(530 / rows);
        const period = opts.level === 'beginner' ? 2 : opts.level === 'standard' ? 3 : 4;
        const seqLen = period + 2;
        let rowSvg = '';
        for (let i = 0; i < seqLen; i++) {
          rowSvg += `<text x="${70 + i * 56}" y="${y}" font-size="24" font-weight="900" fill="#073D32">${tokens[(i + r) % period]}</text>`;
        }
        const answer = tokens[(seqLen + r) % period];
        rowSvg += `<rect x="${70 + seqLen * 56 - 10}" y="${y - 26}" width="42" height="36" rx="8" fill="#F8F6EF" stroke="#006B60" stroke-width="2" stroke-dasharray="4 3"/>`;
        body += rowSvg;
        keyBody += rowSvg + `<text x="${70 + seqLen * 56 + 11}" y="${y}" font-size="22" font-weight="900" fill="#E85A4F" text-anchor="middle">${answer}</text>`;
      }
      return {
        svg: frameSvg(opts, es ? 'Patrones Visuales' : 'Visual Patterns', es ? 'Dibuja o escribe la pieza que falta.' : 'Draw or write what comes next in each row.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Patrones Visuales' : 'Visual Patterns', es ? 'Piezas faltantes.' : 'Missing pattern pieces.', '#006B60', keyBody, true),
        stimuliCount: rows,
      };
    },
  }),

  /* 9. Matching Pairs */
  makeMeta({
    id: 'matching-pairs',
    title: 'Visual Matching & Discrimination',
    titleEs: 'Emparejamiento y Discriminación',
    discipline: 'ABA',
    skillCategory: 'Matching',
    functionalGoal: 'Match identical or functionally related items across columns',
    functionalGoalEs: 'Unir elementos idénticos o relacionados entre columnas',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 5,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'identical', label: 'Identical Symbols', labelEs: 'Símbolos Idénticos' },
      { value: 'category', label: 'Go-Together Pairs', labelEs: 'Pares Asociados' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 7;
      const es = opts.language === 'es';
      const pairs = opts.variant === 'category'
        ? (es ? [['Cepillo', 'Pasta'], ['Zapato', 'Calcetín'], ['Lápiz', 'Papel'], ['Cuchara', 'Tazón'], ['Llave', 'Puerta'], ['Lluvia', 'Paraguas'], ['Libro', 'Leer']] : [['Brush', 'Paste'], ['Shoe', 'Sock'], ['Pencil', 'Paper'], ['Spoon', 'Bowl'], ['Key', 'Door'], ['Rain', 'Umbrella'], ['Book', 'Read']])
        : [['★', '★'], ['▲', '▲'], ['■', '■'], ['●', '●'], ['◆', '◆'], ['✚', '✚'], ['☾', '☾']];
      const slice = pairs.slice(0, count);
      let body = '';
      let keyLines = '';
      slice.forEach((p, i) => {
        const y = 175 + i * Math.floor(510 / count);
        const rightIdx = (i + 1) % count;
        const ry = 175 + rightIdx * Math.floor(510 / count);
        body += `<rect x="52" y="${y - 22}" width="150" height="38" rx="10" fill="#FFFFFF" stroke="#073D32" stroke-width="1.8"/><text x="127" y="${y + 4}" font-size="16" font-weight="800" fill="#073D32" text-anchor="middle">${p[0]}</text>`;
        body += `<circle cx="222" cy="${y - 3}" r="6" fill="#006B60"/>`;
        body += `<circle cx="388" cy="${y - 3}" r="6" fill="#006B60"/>`;
        body += `<rect x="408" y="${y - 22}" width="150" height="38" rx="10" fill="#FFFFFF" stroke="#073D32" stroke-width="1.8"/><text x="483" y="${y + 4}" font-size="16" font-weight="800" fill="#073D32" text-anchor="middle">${slice[(i + count - 1) % count][1]}</text>`;
        keyLines += `<line x1="222" y1="${y - 3}" x2="388" y2="${ry - 3}" stroke="#E85A4F" stroke-width="2.5"/>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Emparejamiento Visual' : 'Visual Matching', es ? 'Traza una línea entre cada par.' : 'Draw a line connecting each matching pair.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Emparejamiento Visual' : 'Visual Matching', es ? 'Líneas correctas.' : 'Matched pairs.', '#006B60', body + keyLines, true),
        stimuliCount: count,
      };
    },
  }),

  /* 10. Calendar & Days */
  makeMeta({
    id: 'calendar-skills',
    title: 'Calendar & Weekly Planning',
    titleEs: 'Calendario y Días de la Semana',
    discipline: 'OT',
    skillCategory: 'Executive Function',
    functionalGoal: 'Locate days of the week, dates, and upcoming events on a grid',
    functionalGoalEs: 'Ubicar días de la semana y eventos en un calendario',
    ageRange: '7–10',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'weekly', label: 'Weekly Grid', labelEs: 'Semana Completa' },
      { value: 'monthly', label: 'Monthly Planner', labelEs: 'Calendario Mensual' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const qCount = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 6;
      const es = opts.language === 'es';
      const days = es ? ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      let body = '';
      for (let d = 0; d < 7; d++) {
        const x = 44 + d * 74;
        body += `<rect x="${x}" y="140" width="70" height="32" fill="#DDF1DB" stroke="#073D32" stroke-width="1.4"/><text x="${x + 35}" y="161" font-size="12" font-weight="800" fill="#073D32" text-anchor="middle">${days[d]}</text>`;
      }
      for (let w = 0; w < 3; w++) {
        for (let d = 0; d < 7; d++) {
          const x = 44 + d * 74;
          const y = 172 + w * 48;
          const num = w * 7 + d + 1;
          body += `<rect x="${x}" y="${y}" width="70" height="48" fill="#FFFFFF" stroke="#B8C4C2" stroke-width="1.2"/><text x="${x + 8}" y="${y + 18}" font-size="12" font-weight="800" fill="#073D32">${num}</text>`;
        }
      }
      const qs = es
        ? [['1. ¿Qué día es el número 3?', 'Mar'], ['2. ¿Qué número viene después del 10?', '11'], ['3. ¿Qué día está antes del viernes?', 'Jue'], ['4. ¿Cuántos días tiene una semana?', '7'], ['5. ¿Qué número es el segundo lunes?', '9'], ['6. ¿Qué día es el número 19?', 'Vie']]
        : [['1. What day is number 3?', 'Tue'], ['2. What number comes after 10?', '11'], ['3. What day is before Friday?', 'Thu'], ['4. How many days are in one week?', '7'], ['5. What date is the second Monday?', '9'], ['6. What day is number 19?', 'Fri']];
      let keyMarks = '';
      qs.slice(0, qCount).forEach((q, idx) => {
        const y = 360 + idx * 56;
        body += `<text x="44" y="${y}" font-size="14" font-weight="800" fill="#073D32">${q[0]}</text><line x1="360" y1="${y + 2}" x2="540" y2="${y + 2}" stroke="#073D32" stroke-width="1.5"/>`;
        keyMarks += `<text x="372" y="${y - 2}" font-size="14" font-weight="900" fill="#E85A4F">${q[1]}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Uso del Calendario' : 'Calendar & Planning', es ? 'Observa el calendario y responde.' : 'Use the calendar grid to answer each question.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Uso del Calendario' : 'Calendar & Planning', es ? 'Respuestas del calendario.' : 'Calendar answer key.', '#006B60', body + keyMarks, true),
        stimuliCount: qCount,
      };
    },
  }),

  /* 11. Analog Clocks & Time */
  makeMeta({
    id: 'analog-clocks',
    title: 'Analog Clocks & Time Management',
    titleEs: 'Reloj Analógico y Manejo del Tiempo',
    discipline: 'OT',
    skillCategory: 'IADLs',
    functionalGoal: 'Read analog clocks to the hour, half-hour, and quarter-hour',
    functionalGoalEs: 'Leer relojes analógicos en punto, y media y y cuarto',
    ageRange: '7–10',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'read', label: 'Read the Clock', labelEs: 'Leer la Hora' },
      { value: 'routine-time', label: 'Daily Schedule Times', labelEs: 'Horarios del Día' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const es = opts.language === 'es';
      const times = opts.level === 'beginner'
        ? [[3, 0], [6, 0], [9, 0], [12, 0]]
        : opts.level === 'standard'
          ? [[2, 30], [5, 0], [7, 30], [10, 0], [4, 30], [11, 0]]
          : [[1, 15], [3, 45], [6, 15], [8, 30], [9, 45], [10, 15], [11, 45], [2, 15]];
      let body = '';
      let keyMarks = '';
      times.slice(0, count).forEach(([hr, min], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = 165 + col * 270;
        const cy = 200 + row * 135;
        const minAngle = (min / 60) * 2 * Math.PI - Math.PI / 2;
        const hrAngle = (((hr % 12) + min / 60) / 12) * 2 * Math.PI - Math.PI / 2;
        body += `<circle cx="${cx}" cy="${cy}" r="42" fill="#FFFFFF" stroke="#073D32" stroke-width="2.5"/>
          <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(hrAngle) * 22}" y2="${cy + Math.sin(hrAngle) * 22}" stroke="#073D32" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(minAngle) * 32}" y2="${cy + Math.sin(minAngle) * 32}" stroke="#006B60" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="${cx}" cy="${cy}" r="3.5" fill="#073D32"/>
          <rect x="${cx - 38}" y="${cy + 48}" width="76" height="22" rx="6" fill="#FFFFFF" stroke="#B8C4C2" stroke-width="1.4"/>`;
        const ans = `${hr}:${min === 0 ? '00' : min}`;
        keyMarks += `<text x="${cx}" y="${cy + 63}" font-size="13" font-weight="900" fill="#E85A4F" text-anchor="middle">${ans}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Lectura del Reloj' : 'Analog Clocks & Time', es ? 'Escribe la hora debajo de cada reloj.' : 'Write the time shown on each clock.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Lectura del Reloj' : 'Analog Clocks & Time', es ? 'Horas correctas.' : 'Clock times answer key.', '#006B60', body + keyMarks, true),
        stimuliCount: count,
      };
    },
  }),

  /* 12. Shopping & Coin Counting */
  makeMeta({
    id: 'shopping-coins',
    title: 'Shopping & Coin Counting',
    titleEs: 'Compras y Conteo de Monedas',
    discipline: 'OT',
    skillCategory: 'Money & IADLs',
    functionalGoal: 'Count money, coins, and bills to match item prices within a budget',
    functionalGoalEs: 'Contar dinero y monedas para pagar artículos dentro de un presupuesto',
    ageRange: '7–10',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 10,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'coins', label: 'Match Coin Totals', labelEs: 'Sumar Monedas' },
      { value: 'budget', label: 'Stay Under $5 Budget', labelEs: 'Presupuesto de $5' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const rows = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 6;
      const es = opts.language === 'es';
      const problems = [
        { item: es ? 'Manzana' : 'Apple', coins: [25, 25], total: '50¢' },
        { item: es ? 'Pan' : 'Bread', coins: [25, 25, 25, 10], total: '85¢' },
        { item: es ? 'Leche' : 'Milk', coins: [25, 25, 25, 25], total: '$1.00' },
        { item: es ? 'Queso' : 'Cheese', coins: [25, 10, 10, 5], total: '50¢' },
        { item: es ? 'Jugo' : 'Juice', coins: [25, 25, 10, 10, 5], total: '75¢' },
        { item: es ? 'Fresas' : 'Berries', coins: [25, 25, 25, 10, 5], total: '90¢' },
      ];
      let body = '';
      let keyMarks = '';
      problems.slice(0, rows).forEach((p, i) => {
        const y = 175 + i * Math.floor(510 / rows);
        body += `<text x="46" y="${y}" font-size="16" font-weight="800" fill="#073D32">${p.item}</text>`;
        p.coins.forEach((c, ci) => {
          const cx = 190 + ci * 46;
          body += `<circle cx="${cx}" cy="${y - 5}" r="18" fill="#F8F6EF" stroke="#073D32" stroke-width="1.8"/><text x="${cx}" y="${y}" font-size="12" font-weight="800" fill="#073D32" text-anchor="middle">${c}¢</text>`;
        });
        body += `<rect x="446" y="${y - 22}" width="108" height="32" rx="8" fill="#FFFFFF" stroke="#006B60" stroke-width="1.6"/>`;
        keyMarks += `<text x="500" y="${y}" font-size="15" font-weight="900" fill="#E85A4F" text-anchor="middle">${p.total}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Compras y Monedas' : 'Shopping & Coin Counting', es ? 'Suma las monedas y escribe el total.' : 'Add the coins to find the price.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Compras y Monedas' : 'Shopping & Coin Counting', es ? 'Totales correctos.' : 'Coin totals answer key.', '#006B60', body + keyMarks, true),
        stimuliCount: rows,
      };
    },
  }),

  /* 13. Dressing Sequence */
  makeMeta({
    id: 'dressing-sequence',
    title: 'Dressing Sequence & Weather Match',
    titleEs: 'Secuencia de Vestido y Clima',
    discipline: 'OT',
    skillCategory: 'ADLs',
    functionalGoal: 'Identify weather-appropriate clothing and dressing order',
    functionalGoalEs: 'Elegir ropa según el clima y ordenar los pasos al vestirse',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: true,
    therapistDirections: 'Clearly distinguish clothing knowledge on paper from actual physical dressing and fastener skills.',
    therapistDirectionsEs: 'Distinga el conocimiento de la secuencia de la ejecución física real al vestirse.',
    variants: [
      { value: 'rainy', label: 'Rainy Day Outfit', labelEs: 'Ropa de Lluvia' },
      { value: 'winter', label: 'Cold Weather Layers', labelEs: 'Ropa de Invierno' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const steps = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 6;
      const es = opts.language === 'es';
      const items = es
        ? ['Camiseta', 'Pantalón', 'Calcetines', 'Zapatos', 'Impermeable', 'Gorro']
        : ['Shirt', 'Pants', 'Socks', 'Shoes', 'Raincoat', 'Hat'];
      let body = '';
      let keyMarks = '';
      items.slice(0, steps).forEach((lbl, i) => {
        const y = 170 + i * Math.floor(520 / steps);
        const displayIdx = (i + 1) % steps;
        body += `<rect x="50" y="${y - 22}" width="320" height="44" rx="12" fill="#FFFFFF" stroke="#073D32" stroke-width="1.8"/><text x="72" y="${y + 5}" font-size="16" font-weight="800" fill="#073D32">${items[displayIdx]}</text><rect x="420" y="${y - 20}" width="90" height="40" rx="10" fill="#F8F6EF" stroke="#006B60" stroke-width="1.8"/>`;
        keyMarks += `<text x="465" y="${y + 6}" font-size="16" font-weight="900" fill="#E85A4F" text-anchor="middle">#${displayIdx + 1}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Secuencia para Vestirse' : 'Dressing Sequence', es ? 'Numera la ropa en el orden correcto.' : 'Number the clothing items from first to last.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Secuencia para Vestirse' : 'Dressing Sequence', es ? 'Orden sugerido.' : 'Suggested dressing order.', '#006B60', body + keyMarks, true),
        stimuliCount: steps,
      };
    },
  }),

  /* 14. Safety Signs */
  makeMeta({
    id: 'safety-signs',
    title: 'Community & Home Safety Signs',
    titleEs: 'Señales de Seguridad',
    discipline: 'ABA',
    skillCategory: 'Daily Living',
    functionalGoal: 'Recognize community safety signs and safe action choices',
    functionalGoalEs: 'Reconocer señales de seguridad y acciones seguras',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'street', label: 'Street & Crosswalk', labelEs: 'Calle y Cruce Peatonal' },
      { value: 'home', label: 'Household Safety', labelEs: 'Seguridad en Casa' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 6;
      const es = opts.language === 'es';
      const signs = es
        ? [['ALTO / STOP', 'Detenerse y mirar'], ['CRUCE PEATONAL', 'Cruzar con un adulto'], ['SALIDA', 'Puerta para salir'], ['NO TOCAR / CALIENTE', 'Alejarse del fuego'], ['LAVARSE LAS MANOS', 'Usar agua y jabón'], ['PRIMEROS AUXILIOS', 'Pedir ayuda a un adulto']]
        : [['STOP', 'Stop and look both ways'], ['CROSSWALK', 'Walk across with an adult'], ['EXIT', 'Safe way out of a building'], ['CAUTION HOT', 'Do not touch hot surfaces'], ['WASH HANDS', 'Use soap and water'], ['FIRST AID', 'Ask an adult for help']];
      let body = '';
      let keyMarks = '';
      signs.slice(0, count).forEach((s, i) => {
        const y = 170 + i * Math.floor(520 / count);
        body += `<rect x="44" y="${y - 22}" width="180" height="44" rx="10" fill="#FFFDF8" stroke="#073D32" stroke-width="2"/><text x="134" y="${y + 5}" font-size="14" font-weight="900" fill="#073D32" text-anchor="middle">${s[0]}</text><rect x="250" y="${y - 22}" width="306" height="44" rx="10" fill="#FFFFFF" stroke="#B8C4C2" stroke-width="1.5"/>`;
        keyMarks += `<text x="266" y="${y + 5}" font-size="14" font-weight="800" fill="#E85A4F">${s[1]}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Señales de Seguridad' : 'Safety Signs & Meaning', es ? 'Explica o dibuja qué significa cada señal.' : 'Write or draw what each safety sign tells us.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Señales de Seguridad' : 'Safety Signs & Meaning', es ? 'Significado de cada señal.' : 'Safety sign meanings.', '#006B60', body + keyMarks, true),
        stimuliCount: count,
      };
    },
  }),

  /* 15. Emotions & Regulation */
  makeMeta({
    id: 'emotions-regulation',
    title: 'Emotions & Regulation Check-In',
    titleEs: 'Emociones y Autorregulación',
    discipline: 'OT',
    skillCategory: 'Regulation',
    functionalGoal: 'Identify body clues and choose supportive regulation strategies',
    functionalGoalEs: 'Identificar señales del cuerpo y elegir estrategias de regulación',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'crayons',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'zones', label: '4 Energy Zones', labelEs: '4 Zonas de Energía' },
      { value: 'toolbox', label: 'Sensory Toolbox', labelEs: 'Caja de Herramientas Sensoriales' },
    ],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 2 : opts.level === 'standard' ? 4 : 6;
      const es = opts.language === 'es';
      const feelings = es
        ? ['Calmado / Listo', 'Con Mucha Energía', 'Cansado / Triste', 'Frustrado / Enojado', 'Nervioso', 'Orgulloso']
        : ['Calm & Ready', 'Wiggly / High Energy', 'Tired / Low Energy', 'Frustrated / Big Feelings', 'Nervous', 'Proud'];
      let body = '';
      feelings.slice(0, count).forEach((f, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 42 + col * 272;
        const y = 152 + row * Math.floor(540 / Math.ceil(count / 2));
        const h = Math.floor(500 / Math.ceil(count / 2));
        body += `<rect x="${x}" y="${y}" width="252" height="${h}" rx="16" fill="#FFFDF8" stroke="#006B60" stroke-width="2"/>
          <text x="${x + 16}" y="${y + 30}" font-size="15" font-weight="900" fill="#073D32">${f}</text>
          <text x="${x + 16}" y="${y + 58}" font-size="12" font-weight="700" fill="#385750">${es ? 'Lo que ayuda a mi cuerpo:' : 'What helps my body:'}</text>
          <line x1="${x + 16}" y1="${y + 88}" x2="${x + 236}" y2="${y + 88}" stroke="#B8C4C2" stroke-width="1.5"/>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Emociones y Regulación' : 'Emotions & Regulation', es ? 'Todos los sentimientos son válidos.' : 'All feelings are okay. Circle or draw what helps.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 16. WH Questions */
  makeMeta({
    id: 'wh-questions',
    title: 'WH Questions Story Practice',
    titleEs: 'Preguntas WH (Quién, Qué, Dónde)',
    discipline: 'SLP',
    skillCategory: 'Expressive Language',
    functionalGoal: 'Answer Who, What, Where, When, and Why questions from a short story',
    functionalGoalEs: 'Responder preguntas de Quién, Qué, Dónde, Cuándo y Por qué',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'river-picnic', label: 'River Picnic Story', labelEs: 'Picnic en el Río' },
      { value: 'market-trip', label: 'Market Trip Story', labelEs: 'Visita al Mercado' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const qCount = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 6;
      const es = opts.language === 'es';
      const story = es
        ? 'Historia: El sábado por la mañana, Maya llevó una canasta roja al río para compartir manzanas con su amigo Leo.'
        : 'Story: On Saturday morning, Maya carried a red basket to the river so she could share crisp apples with her friend Leo.';
      const qs = es
        ? [['¿QUIÉN llevó la canasta?', 'Maya'], ['¿QUÉ había en la canasta?', 'Manzanas'], ['¿DÓNDE fue Maya?', 'Al río'], ['¿CUÁNDO fue al río?', 'El sábado por la mañana'], ['¿CON QUIÉN compartió?', 'Con Leo'], ['¿POR QUÉ llevó la canasta?', 'Para compartir manzanas']]
        : [['WHO carried the basket?', 'Maya'], ['WHAT was inside the basket?', 'Apples'], ['WHERE did Maya go?', 'To the river'], ['WHEN did she go?', 'Saturday morning'], ['WHO did she share with?', 'Leo'], ['WHY did she bring the basket?', 'To share apples']];
      let body = `<rect x="34" y="136" width="544" height="58" rx="12" fill="#DDF1DB" stroke="#006B60" stroke-width="1.5"/><text x="48" y="169" font-size="13" font-weight="800" fill="#073D32">${story}</text>`;
      let keyMarks = '';
      qs.slice(0, qCount).forEach((q, i) => {
        const y = 230 + i * 78;
        body += `<text x="44" y="${y}" font-size="14" font-weight="800" fill="#073D32">${i + 1}. ${q[0]}</text><line x1="44" y1="${y + 30}" x2="556" y2="${y + 30}" stroke="#B8C4C2" stroke-width="1.5"/>`;
        keyMarks += `<text x="54" y="${y + 24}" font-size="13.5" font-weight="800" fill="#E85A4F">${q[1]}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Preguntas WH' : 'WH Questions Practice', es ? 'Lee o escucha la historia y responde.' : 'Read or listen to the story, then answer.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Preguntas WH' : 'WH Questions Practice', es ? 'Respuestas modelo.' : 'Sample answers.', '#006B60', body + keyMarks, true),
        stimuliCount: qCount,
      };
    },
  }),

  /* 17. Scissor Skills & Shapes */
  makeMeta({
    id: 'scissor-shapes',
    title: 'Scissor Skills: Lines & Shapes',
    titleEs: 'Habilidades con Tijeras',
    discipline: 'OT',
    skillCategory: 'Scissor Skills',
    functionalGoal: 'Controlled bilateral cutting along straight, curved, and angular paths',
    functionalGoalEs: 'Corte bilateral controlado en líneas rectas, curvas y figuras',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'model',
    minutes: 8,
    materialCategory: 'scissors-glue',
    materials: ['Child-safe scissors', 'Printed sheet'],
    materialsEs: ['Tijeras escolares', 'Hoja impresa'],
    format: 'print',
    physicalObservationOnly: true,
    therapistDirections: 'Adult supervision required. Observe thumb-up positioning and helper hand turning the paper. Screens cannot measure scissor grasp.',
    therapistDirectionsEs: 'Requiere supervisión adulta. Observe el pulgar arriba y la mano auxiliar.',
    variants: [
      { value: 'lines', label: 'Snips & Cutting Paths', labelEs: 'Cortes y Líneas' },
      { value: 'shapes', label: 'Cut-Out Shapes', labelEs: 'Recortar Figuras' },
    ],
    hasAnswerKey: false,
    render: (opts) => {
      const es = opts.language === 'es';
      let body = `<text x="36" y="148" font-size="11.5" font-weight="700" fill="#385750">${es ? 'Seguridad: usar tijeras escolares con supervisión de un adulto.' : 'Safety: use child-safe scissors with adult supervision.'}</text>`;
      let stimuliCount = 3;
      if (opts.level === 'beginner') {
        stimuliCount = 3;
        for (let i = 0; i < 3; i++) {
          const y = 210 + i * 160;
          body += `<rect x="64" y="${y - 45}" width="480" height="90" rx="10" fill="#FAF8F2" stroke="#B8C4C2" stroke-width="1.4"/>
            <line x1="220" y1="${y - 45}" x2="220" y2="${y + 45}" stroke="#173C35" stroke-width="3" stroke-dasharray="8 6"/>
            <line x1="390" y1="${y - 45}" x2="390" y2="${y + 45}" stroke="#173C35" stroke-width="3" stroke-dasharray="8 6"/>`;
        }
      } else if (opts.level === 'standard') {
        stimuliCount = 5;
        const kinds = ['straight', 'wavy', 'straight', 'wavy', 'straight'];
        for (let i = 0; i < 5; i++) {
          const y = 185 + i * 105;
          body += `<path d="${strokePath(kinds[i], 70, y, 470)}" fill="none" stroke="#173C35" stroke-width="2.8" stroke-dasharray="8 6"/>`;
        }
      } else {
        stimuliCount = 6;
        for (let i = 0; i < 3; i++) {
          const y = 180 + i * 85;
          body += `<path d="${strokePath(i % 2 === 0 ? 'zigzag' : 'wavy', 70, y, 470)}" fill="none" stroke="#173C35" stroke-width="2.5" stroke-dasharray="8 6"/>`;
        }
        body += `<circle cx="135" cy="545" r="58" fill="none" stroke="#173C35" stroke-width="2.5" stroke-dasharray="8 6"/>
          <rect x="248" y="487" width="116" height="116" fill="none" stroke="#173C35" stroke-width="2.5" stroke-dasharray="8 6"/>
          <polygon points="480,487 540,603 420,603" fill="none" stroke="#173C35" stroke-width="2.5" stroke-dasharray="8 6"/>`;
      }
      return {
        svg: frameSvg(opts, es ? 'Práctica de Tijeras' : 'Scissor Skills Practice', es ? 'Corta sobre la línea punteada.' : 'Cut carefully along each dashed line.', '#CB785F', body),
        stimuliCount,
      };
    },
  }),

  /* 18. Lazy Eight Bilateral Glide */
  makeMeta({
    id: 'lazy-eight',
    title: 'Lazy Eight Bilateral Glide',
    titleEs: 'Ocho Perezoso Bilateral',
    discipline: 'OT',
    skillCategory: 'Bilateral Coordination',
    functionalGoal: 'Cross midline smoothly with continuous figure-eight tracing',
    functionalGoalEs: 'Cruzar la línea media de forma fluida con trazos continuos',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'model',
    minutes: 5,
    materialCategory: 'crayons',
    format: 'print',
    physicalObservationOnly: true,
    variants: [{ value: 'standard', label: 'Midline Figure-8', labelEs: 'Ocho en Línea Media' }],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 1 : opts.level === 'standard' ? 2 : 3;
      const es = opts.language === 'es';
      let body = '';
      for (let i = 0; i < count; i++) {
        const cy = count === 1 ? 380 : count === 2 ? 270 + i * 240 : 210 + i * 190;
        const scale = count === 1 ? 1.15 : count === 2 ? 0.88 : 0.72;
        body += `<g transform="translate(306,${cy}) scale(${scale})">
          <path d="M0 0 C54-80 214-90 214 0 C214 90 54 80 0 0 C-54-80 -214-90 -214 0 C-214 90 -54 80 0 0" fill="none" stroke="#006B60" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="10" fill="#FFC438" stroke="#073D32" stroke-width="2"/>
        </g>`;
      }
      return {
        svg: frameSvg(opts, es ? 'Ocho Perezoso Bilateral' : 'Lazy Eight Bilateral Glide', es ? 'Empieza en el centro y cruza sin parar.' : 'Start at the center dot and glide around both loops.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 19. Articulation Sound Hunt */
  makeMeta({
    id: 'articulation-hunt',
    title: 'Articulation Sound Practice',
    titleEs: 'Práctica de Articulación',
    discipline: 'SLP',
    skillCategory: 'Articulation',
    functionalGoal: 'Produce target speech sounds across initial and medial positions',
    functionalGoalEs: 'Practicar sonidos objetivo en palabras funcionales',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'model',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    therapistDirections: 'Model target placement and record clinician-observed accuracy. Screens do not score speech production.',
    therapistDirectionsEs: 'Modele el punto de articulación y registre la precisión observada.',
    variants: [
      { value: 's', label: '/s/ Sound Words', labelEs: 'Sonido /s/' },
      { value: 'r', label: '/r/ Sound Words', labelEs: 'Sonido /r/' },
      { value: 'l', label: '/l/ Sound Words', labelEs: 'Sonido /l/' },
    ],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 9;
      const es = opts.language === 'es';
      const banks: Record<string, string[]> = {
        s: es ? ['Sol', 'Sopa', 'Silla', 'Sandía', 'Sapo', 'Sombrero', 'Siete', 'Sobre', 'Sonrisa'] : ['Sun', 'Soap', 'Sock', 'Sand', 'Seal', 'Seed', 'Soup', 'Star', 'Swing'],
        r: es ? ['Río', 'Rana', 'Rosa', 'Rueda', 'Ratón', 'Regalo', 'Reloj', 'Rama', 'Risa'] : ['River', 'Rain', 'Rock', 'Rope', 'Rabbit', 'Red', 'Ring', 'Road', 'Rocket'],
        l: es ? ['Luna', 'Lago', 'Lápiz', 'León', 'Libro', 'Limón', 'Lobo', 'Luz', 'Llave'] : ['Lake', 'Leaf', 'Lamp', 'Lion', 'Lock', 'Lemon', 'Log', 'Ladder', 'Lunch'],
      };
      const words = (banks[opts.variant] ?? banks.s).slice(0, count);
      let body = '';
      words.forEach((w, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 44 + col * 178;
        const y = 160 + row * 170;
        body += `<rect x="${x}" y="${y}" width="164" height="145" rx="16" fill="#FFFDF8" stroke="#006B60" stroke-width="2"/>
          <text x="${x + 82}" y="${y + 72}" font-size="22" font-weight="900" fill="#073D32" text-anchor="middle">${w}</text>
          <text x="${x + 82}" y="${y + 112}" font-size="11" font-weight="700" fill="#385750" text-anchor="middle">${es ? 'Repite 3 veces: ○ ○ ○' : 'Say 3 times: ○ ○ ○'}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? `Articulación: /${opts.variant}/` : `Articulation: /${opts.variant}/ Sound`, es ? 'Di cada palabra en voz alta y marca los círculos.' : 'Say each word clearly and check off 3 tries.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 20. Sentence Formulation Tiles */
  makeMeta({
    id: 'sentence-tiles',
    title: 'Sentence Formulation Builder',
    titleEs: 'Constructor de Oraciones',
    discipline: 'SLP',
    skillCategory: 'Expressive Language',
    functionalGoal: 'Combine subject, verb, and object tiles into complete sentences',
    functionalGoalEs: 'Combinar sujeto, verbo y objeto para formar oraciones completas',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'scissors-glue',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'svo', label: 'Subject + Verb + Object', labelEs: 'Sujeto + Verbo + Objeto' }],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 5;
      const es = opts.language === 'es';
      const cols = es ? [['Maya', 'Leo', 'Ollie', 'Toby', 'Luna'], ['mira', 'toma', 'dibuja', 'lleva', 'abre'], ['el mapa', 'una manzana', 'un lápiz', 'la mochila', 'el libro']] : [['Maya', 'Leo', 'Ollie', 'Toby', 'Luna'], ['sees', 'holds', 'draws', 'carries', 'opens'], ['the map', 'an apple', 'a pencil', 'the pack', 'the book']];
      let body = '';
      for (let r = 0; r < count; r++) {
        const y = 165 + r * 68;
        cols.forEach((col, ci) => {
          const x = 44 + ci * 176;
          body += `<rect x="${x}" y="${y}" width="160" height="48" rx="10" fill="#FFFFFF" stroke="#073D32" stroke-width="1.8" stroke-dasharray="5 4"/><text x="${x + 80}" y="${y + 30}" font-size="16" font-weight="800" fill="#073D32" text-anchor="middle">${col[r]}</text>`;
        });
      }
      body += `<text x="44" y="555" font-size="14" font-weight="800" fill="#073D32">${es ? 'Escribe o di tu oración:' : 'Write or say your sentence:'}</text><line x1="44" y1="600" x2="556" y2="600" stroke="#073D32" stroke-width="1.6"/><line x1="44" y1="648" x2="556" y2="648" stroke="#073D32" stroke-width="1.6"/>`;
      return {
        svg: frameSvg(opts, es ? 'Constructor de Oraciones' : 'Sentence Formulation Tiles', es ? 'Elige una palabra de cada columna.' : 'Pick one tile from each column to build a sentence.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 21. Following Directions */
  makeMeta({
    id: 'following-directions',
    title: 'Following Multi-Step Directions',
    titleEs: 'Seguir Instrucciones por Pasos',
    discipline: 'SLP',
    skillCategory: 'Receptive Language',
    functionalGoal: 'Listen to and execute 1-, 2-, and 3-step verbal/written directions',
    functionalGoalEs: 'Escuchar y ejecutar instrucciones de 1, 2 y 3 pasos',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'crayons',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'shapes', label: 'Shape & Color Steps', labelEs: 'Pasos con Figuras y Colores' }],
    hasAnswerKey: true,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 6;
      const es = opts.language === 'es';
      const dirs = es
        ? ['1. Encierra el círculo.', '2. Dibuja una línea debajo del triángulo y colorea la estrella.', '3. Tacha el cuadrado y encierra el corazón.', '4. Subraya la estrella, luego dibuja un punto arriba.', '5. Encierra dos figuras y escribe tu número favorito.', '6. Colorea el triángulo de verde, tacha el círculo y marca la estrella.']
        : ['1. Circle the circle.', '2. Underline the triangle and color the star.', '3. Cross out the square and circle the heart.', '4. Underline the star, then draw a dot above it.', '5. Circle two shapes and write your favorite number.', '6. Color the triangle green, cross out the circle, and star the square.'];
      let body = '';
      dirs.slice(0, count).forEach((d, i) => {
        const y = 170 + i * 86;
        body += `<text x="42" y="${y}" font-size="13.5" font-weight="800" fill="#073D32">${d}</text>
          <circle cx="110" cy="${y + 34}" r="14" fill="#FFFFFF" stroke="#073D32" stroke-width="2"/>
          <polygon points="210,${y + 20} 226,${y + 48} 194,${y + 48}" fill="#FFFFFF" stroke="#073D32" stroke-width="2"/>
          <rect x="296" y="${y + 20}" width="28" height="28" fill="#FFFFFF" stroke="#073D32" stroke-width="2"/>
          <text x="410" y="${y + 42}" font-size="24" fill="#073D32">★</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Seguir Instrucciones' : 'Following Directions', es ? 'Escucha todo antes de empezar.' : 'Listen to the full direction before starting.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Seguir Instrucciones' : 'Following Directions', es ? 'Lista de verificación.' : 'Clinician checklist.', '#006B60', body, true),
        stimuliCount: count,
      };
    },
  }),

  /* 22. Visual Token Board */
  makeMeta({
    id: 'token-board',
    title: 'Visual Token Reinforcement Board',
    titleEs: 'Tablero de Fichas Visuales',
    discipline: 'ABA',
    skillCategory: 'Transitions',
    functionalGoal: 'Track completed steps toward a learner-chosen break or activity',
    functionalGoalEs: 'Visualizar pasos completados hacia una actividad elegida',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 5,
    materialCategory: 'no-supplies',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'stars', label: 'Star Tokens', labelEs: 'Fichas de Estrella' }],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 8;
      const es = opts.language === 'es';
      let body = `<rect x="42" y="140" width="528" height="120" rx="18" fill="#FFFDF8" stroke="#073D32" stroke-width="2" stroke-dasharray="6 5"/>
        <text x="306" y="185" font-size="18" font-weight="800" fill="#073D32" text-anchor="middle">${es ? 'Estoy trabajando por:' : 'I am working toward:'}</text>
        <text x="306" y="228" font-size="13" font-weight="700" fill="#385750" text-anchor="middle">${es ? '(Dibuja o coloca la actividad elegida aquí)' : '(Draw or place learner-chosen activity here)'}</text>`;
      const cols = Math.min(count, 4);
      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = 110 + col * 125;
        const cy = 350 + row * 120;
        body += `<circle cx="${cx}" cy="${cy}" r="42" fill="#FFFFFF" stroke="#006B60" stroke-width="2.5"/><text x="${cx}" y="${cy + 6}" font-size="16" font-weight="800" fill="#B8C4C2" text-anchor="middle">${i + 1}</text>`;
      }
      return {
        svg: frameSvg(opts, es ? 'Tablero de Fichas' : 'Visual Token Board', es ? 'Marca un círculo al terminar cada paso.' : 'Check or place a token after each completed step.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 23. First / Then Board */
  makeMeta({
    id: 'first-then',
    title: 'First / Then Transition Schedule',
    titleEs: 'Tablero Primero / Después',
    discipline: 'ABA',
    skillCategory: 'Transitions',
    functionalGoal: 'Support predictable transitions between tasks and preferred choices',
    functionalGoalEs: 'Apoyar transiciones predecibles entre tareas y elecciones',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 5,
    materialCategory: 'no-supplies',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'board', label: 'Visual Transition Cards', labelEs: 'Tarjetas de Transición' }],
    hasAnswerKey: false,
    render: (opts) => {
      const steps = opts.level === 'beginner' ? 2 : opts.level === 'standard' ? 3 : 4;
      const es = opts.language === 'es';
      const labels = es ? ['PRIMERO', 'DESPUÉS', 'LUEGO', 'FINAL'] : ['FIRST', 'THEN', 'NEXT', 'LAST'];
      const bw = Math.floor(500 / steps);
      let body = '';
      for (let i = 0; i < steps; i++) {
        const x = 44 + i * (bw + 10);
        body += `<rect x="${x}" y="170" width="${bw}" height="320" rx="18" fill="${i % 2 === 0 ? '#DDF1DB' : '#FFF4D6'}" stroke="#073D32" stroke-width="2"/>
          <text x="${x + bw / 2}" y="216" font-size="20" font-weight="900" fill="#073D32" text-anchor="middle">${labels[i]}</text>
          <rect x="${x + 16}" y="248" width="${bw - 32}" height="210" rx="12" fill="#FFFFFF" stroke="#B8C4C2" stroke-width="1.5" stroke-dasharray="6 4"/>`;
      }
      return {
        svg: frameSvg(opts, es ? 'Tablero Primero / Después' : 'First / Then Schedule', es ? 'Dibuja o coloca cada actividad.' : 'Draw or place one activity card in each box.', '#006B60', body),
        stimuliCount: steps,
      };
    },
  }),

  /* 24. AAC Functional Communication Cards */
  makeMeta({
    id: 'aac-cards',
    title: 'AAC Functional Communication Cards',
    titleEs: 'Tarjetas de Comunicación Funcional (CAA)',
    discipline: 'SLP',
    skillCategory: 'AAC',
    functionalGoal: 'Support requesting, protesting, and self-advocacy with visual symbols',
    functionalGoalEs: 'Apoyar peticiones, rechazo respetuoso y autodefensa con apoyos visuales',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 5,
    materialCategory: 'scissors-glue',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'core', label: 'Core Self-Advocacy Set', labelEs: 'Vocabulario Esencial' }],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 9;
      const es = opts.language === 'es';
      const words = es
        ? ['Más', 'Ayuda', 'Pausa', 'No gracias', 'Listo', 'Mi turno', 'Agua', 'Baño', 'Elegir']
        : ['More', 'Help', 'Break', 'No thanks', 'All done', 'My turn', 'Water', 'Bathroom', 'Choose'];
      const cols = count === 4 ? 2 : 3;
      const bw = Math.floor(500 / cols);
      let body = '';
      words.slice(0, count).forEach((w, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 44 + col * (bw + 12);
        const y = 160 + row * 170;
        body += `<rect x="${x}" y="${y}" width="${bw}" height="150" rx="16" fill="#FFFFFF" stroke="#073D32" stroke-width="2" stroke-dasharray="7 5"/>
          <text x="${x + bw / 2}" y="${y + 88}" font-size="22" font-weight="900" fill="#073D32" text-anchor="middle">${w}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Tarjetas CAA Funcionales' : 'AAC Communication Cards', es ? 'Recorta o señala para comunicar tus necesidades.' : 'Point to or cut out cards to support communication.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 25. Dot-to-Dot Counting */
  makeMeta({
    id: 'dot-to-dot',
    title: 'Dot-to-Dot Number Sequencing',
    titleEs: 'Une los Puntos por Número',
    discipline: 'OT',
    skillCategory: 'Visual Motor',
    functionalGoal: 'Visual scanning and controlled line connections in numerical order',
    functionalGoalEs: 'Escaneo visual y trazos controlados en orden numérico',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'print',
    physicalObservationOnly: false,
    variants: [{ value: 'star-raft', label: 'Star & Raft Outline', labelEs: 'Contorno de Estrella y Balsa' }],
    hasAnswerKey: true,
    render: (opts) => {
      const dots = opts.level === 'beginner' ? 6 : opts.level === 'standard' ? 10 : 14;
      const es = opts.language === 'es';
      let body = '';
      let keyLines = '';
      const pts: [number, number][] = [];
      for (let i = 0; i < dots; i++) {
        const angle = (i / dots) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 185 : 120;
        const x = Math.round(306 + Math.cos(angle) * r);
        const y = Math.round(415 + Math.sin(angle) * r);
        pts.push([x, y]);
        body += `<circle cx="${x}" cy="${y}" r="6" fill="#073D32"/><text x="${x + 12}" y="${y + 5}" font-size="14" font-weight="900" fill="#006B60">${i + 1}</text>`;
      }
      keyLines = `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#E85A4F" stroke-width="2.5"/>`;
      return {
        svg: frameSvg(opts, es ? 'Une los Puntos' : 'Dot-to-Dot Sequencing', es ? `Conecta del 1 al ${dots} en orden.` : `Connect dots 1 through ${dots} in order.`, '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Une los Puntos' : 'Dot-to-Dot Sequencing', es ? 'Figura completada.' : 'Completed outline.', '#006B60', body + keyLines, true),
        stimuliCount: dots,
      };
    },
  }),

  /* 26. Visual Memory Recall Grid */
  makeMeta({
    id: 'visual-memory',
    title: 'Visual Memory Recall Grid',
    titleEs: 'Cuadrícula de Memoria Visual',
    discipline: 'OT',
    skillCategory: 'Executive Function',
    functionalGoal: 'Recall and reproduce visual positions on a spatial grid',
    functionalGoalEs: 'Recordar y reproducir posiciones visuales en una cuadrícula',
    ageRange: '7–10',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'grid', label: 'Position Recall Grid', labelEs: 'Posiciones en Cuadrícula' }],
    hasAnswerKey: true,
    render: (opts) => {
      const size = opts.level === 'beginner' ? 2 : opts.level === 'standard' ? 3 : 4;
      const es = opts.language === 'es';
      const cell = Math.floor(190 / size);
      let body = `<text x="150" y="160" font-size="15" font-weight="800" fill="#073D32" text-anchor="middle">${es ? '1. Observa el modelo' : '1. Study the model'}</text>
        <text x="450" y="160" font-size="15" font-weight="800" fill="#073D32" text-anchor="middle">${es ? '2. Dibuja de memoria' : '2. Draw from memory'}</text>`;
      let keyMarks = '';
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const x1 = 56 + c * cell;
          const x2 = 356 + c * cell;
          const y = 185 + r * cell;
          const filled = (r + c) % 2 === 0;
          body += `<rect x="${x1}" y="${y}" width="${cell}" height="${cell}" fill="#FFFFFF" stroke="#073D32" stroke-width="2"/>`;
          if (filled) {
            body += `<circle cx="${x1 + cell / 2}" cy="${y + cell / 2}" r="${cell * 0.28}" fill="#006B60"/>`;
            keyMarks += `<circle cx="${x2 + cell / 2}" cy="${y + cell / 2}" r="${cell * 0.28}" fill="#E85A4F"/>`;
          }
          body += `<rect x="${x2}" y="${y}" width="${cell}" height="${cell}" fill="#FFFFFF" stroke="#073D32" stroke-width="2"/>`;
        }
      }
      return {
        svg: frameSvg(opts, es ? 'Memoria Visual' : 'Visual Memory Grid', es ? 'Observa 10 segundos, cubre el modelo y dibuja.' : 'Study for 10 seconds, cover left grid, then draw.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Memoria Visual' : 'Visual Memory Grid', es ? 'Posiciones correctas.' : 'Memory grid answer key.', '#006B60', body + keyMarks, true),
        stimuliCount: size * size,
      };
    },
  }),

  /* 27. Category & Function Sorting */
  makeMeta({
    id: 'category-sorting',
    title: 'Sorting by Category & Function',
    titleEs: 'Clasificar por Categoría y Función',
    discipline: 'ABA',
    skillCategory: 'Matching',
    functionalGoal: 'Group everyday objects by category, use, or location',
    functionalGoalEs: 'Agrupar objetos cotidianos por categoría, uso o lugar',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [{ value: 'food-wear', label: 'Things We Eat vs. Wear', labelEs: 'Comida vs. Ropa' }],
    hasAnswerKey: true,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const es = opts.language === 'es';
      const items = es
        ? [['Manzana', 'Comida'], ['Abrigo', 'Ropa'], ['Pan', 'Comida'], ['Botas', 'Ropa'], ['Queso', 'Comida'], ['Gorro', 'Ropa'], ['Zanahoria', 'Comida'], ['Calcetines', 'Ropa']]
        : [['Apple', 'Eat'], ['Coat', 'Wear'], ['Bread', 'Eat'], ['Boots', 'Wear'], ['Cheese', 'Eat'], ['Hat', 'Wear'], ['Carrot', 'Eat'], ['Socks', 'Wear']];
      let body = `<rect x="44" y="150" width="248" height="160" rx="16" fill="#DDF1DB" stroke="#073D32" stroke-width="2"/><text x="168" y="185" font-size="18" font-weight="900" fill="#073D32" text-anchor="middle">${es ? 'Comida' : 'Things We Eat'}</text>
        <rect x="320" y="150" width="248" height="160" rx="16" fill="#FFF4D6" stroke="#073D32" stroke-width="2"/><text x="444" y="185" font-size="18" font-weight="900" fill="#073D32" text-anchor="middle">${es ? 'Ropa' : 'Things We Wear'}</text>`;
      let keyMarks = '';
      items.slice(0, count).forEach((it, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 64 + col * 256;
        const y = 360 + row * 72;
        body += `<rect x="${x}" y="${y}" width="220" height="50" rx="12" fill="#FFFFFF" stroke="#073D32" stroke-width="1.8"/><text x="${x + 110}" y="${y + 31}" font-size="16" font-weight="800" fill="#073D32" text-anchor="middle">${it[0]}</text>`;
        keyMarks += `<text x="${x + 195}" y="${y + 30}" font-size="12" font-weight="900" fill="#E85A4F" text-anchor="end">${it[1]}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Clasificar por Categoría' : 'Category & Function Sort', es ? 'Escribe o dibuja cada palabra en su grupo.' : 'Sort each word into the correct group.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Clasificar por Categoría' : 'Category & Function Sort', es ? 'Grupos correctos.' : 'Sorting answer key.', '#006B60', body + keyMarks, true),
        stimuliCount: count,
      };
    },
  }),

  /* 28. PT Movement & Balance Stations */
  makeMeta({
    id: 'pt-movement-stations',
    title: 'Movement & Balance Station Cards',
    titleEs: 'Estaciones de Movimiento y Equilibrio',
    discipline: 'PT',
    skillCategory: 'Movement Knowledge',
    functionalGoal: 'Sequence therapist-guided balance, stepping, and coordination stations',
    functionalGoalEs: 'Seguir estaciones guiadas de equilibrio, pasos y coordinación',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'model',
    minutes: 10,
    materialCategory: 'no-supplies',
    materials: ['Open floor space', 'Painter’s tape (optional)'],
    materialsEs: ['Espacio libre', 'Cinta adhesiva (opcional)'],
    format: 'print',
    physicalObservationOnly: true,
    therapistDirections: 'Therapist-guided physical activity. Observe postural alignment, safety, and fatigue; screens never measure motor balance.',
    therapistDirectionsEs: 'Actividad física guiada por el terapeuta. Observe postura y seguridad.',
    variants: [{ value: 'river-stations', label: 'Balance & Hop Stations', labelEs: 'Estaciones de Equilibrio' }],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 6;
      const es = opts.language === 'es';
      const stations = es
        ? ['1. Caminar sobre la línea', '2. Equilibrio en un pie (5 seg)', '3. Saltos suaves con dos pies', '4. Marcha cruzada mano-rodilla', '5. Paso lateral por obstáculos', '6. Respiración lenta de descanso']
        : ['1. Heel-to-toe river line walk', '2. Single-leg balance (5 sec)', '3. Two-foot gentle hops', '4. Cross-body knee taps', '5. Side-step over floor markers', '6. Slow recovery breaths'];
      let body = '';
      stations.slice(0, count).forEach((st, i) => {
        const y = 165 + i * Math.floor(520 / count);
        body += `<rect x="44" y="${y - 20}" width="524" height="58" rx="14" fill="#FFFDF8" stroke="#006B60" stroke-width="2"/><text x="64" y="${y + 15}" font-size="16" font-weight="800" fill="#073D32">${st}</text><rect x="510" y="${y - 4}" width="28" height="28" rx="6" fill="#FFFFFF" stroke="#073D32" stroke-width="2"/>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Estaciones de Movimiento (PT)' : 'Movement & Balance Stations', es ? 'Completa cada estación con tu terapeuta.' : 'Complete each guided movement station safely.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 29. PT Core & Posture Warm-Up */
  makeMeta({
    id: 'pt-posture-warmup',
    title: 'Core & Posture Warm-Up Guide',
    titleEs: 'Calentamiento de Postura y Tronco',
    discipline: 'PT',
    skillCategory: 'Therapist-Guided Movement',
    functionalGoal: 'Build core stability and upright posture before seated table tasks',
    functionalGoalEs: 'Activar estabilidad central y postura antes de actividades en mesa',
    ageRange: '7–10',
    developmentalAbility: 'developing',
    defaultCueing: 'model',
    minutes: 5,
    materialCategory: 'no-supplies',
    format: 'print',
    physicalObservationOnly: true,
    therapistDirections: 'Guide each warm-up safely and adjust repetitions to learner comfort.',
    therapistDirectionsEs: 'Guíe cada ejercicio de forma segura según la tolerancia del niño.',
    variants: [{ value: 'table-prep', label: 'Pre-Table Warm-Up', labelEs: 'Preparación para Mesa' }],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 6;
      const es = opts.language === 'es';
      const poses = es
        ? ['Estiramiento de árbol alto', 'Empuje suave contra la pared', 'Postura de puente (5 seg)', 'Gato y vaca en tapete', 'Apretón de hombros y soltar', 'Pies planos y espalda recta']
        : ['Tall tree overhead reach', 'Gentle wall push-ups', 'Bridge hold (5 sec)', 'Cat-cow spine stretch', 'Shoulder squeeze & release', 'Feet flat desk posture check'];
      let body = '';
      poses.slice(0, count).forEach((p, i) => {
        const y = 170 + i * Math.floor(510 / count);
        body += `<rect x="44" y="${y - 18}" width="524" height="54" rx="14" fill="#F8F6EF" stroke="#073D32" stroke-width="1.8"/><text x="64" y="${y + 15}" font-size="16" font-weight="800" fill="#073D32">${i + 1}. ${p}</text>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Calentamiento de Postura' : 'Core & Posture Warm-Up', es ? 'Prepara tu cuerpo con calma.' : 'Therapist-guided movement prep.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),

  /* 30. Daily Morning Routine Checklist */
  makeMeta({
    id: 'daily-routine-checklist',
    title: 'Daily Routine Visual Checklist',
    titleEs: 'Lista Visual de Rutina Diaria',
    discipline: 'ABA',
    skillCategory: 'Daily Living',
    functionalGoal: 'Independently initiate and check off daily self-care steps',
    functionalGoalEs: 'Iniciar y verificar pasos diarios de autocuidado con independencia',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 5,
    materialCategory: 'no-supplies',
    format: 'hybrid',
    physicalObservationOnly: false,
    variants: [
      { value: 'morning', label: 'Morning Checklist', labelEs: 'Rutina de Mañana' },
      { value: 'evening', label: 'Bedtime Checklist', labelEs: 'Rutina de Noche' },
    ],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 5 : 7;
      const es = opts.language === 'es';
      const steps = opts.variant === 'evening'
        ? (es ? ['Guardar juguetes', 'Ponerse pijama', 'Cepillarse los dientes', 'Lavar cara y manos', 'Elegir ropa de mañana', 'Leer un cuento', 'Respirar tranquilo'] : ['Put away toys', 'Put on pajamas', 'Brush teeth', 'Wash face and hands', 'Set out tomorrow’s clothes', 'Read one story', 'Calm breathing'])
        : (es ? ['Despertar y estirar', 'Ir al baño', 'Lavar cara y manos', 'Vestirse', 'Desayunar', 'Cepillarse los dientes', 'Preparar mochila'] : ['Wake up and stretch', 'Use bathroom', 'Wash face and hands', 'Get dressed', 'Eat breakfast', 'Brush teeth', 'Pack backpack']);
      let body = '';
      steps.slice(0, count).forEach((s, i) => {
        const y = 165 + i * Math.floor(520 / count);
        body += `<rect x="44" y="${y - 18}" width="524" height="52" rx="14" fill="#FFFFFF" stroke="#006B60" stroke-width="2"/><circle cx="78" cy="${y + 8}" r="14" fill="#073D32"/><text x="78" y="${y + 13}" font-size="13" font-weight="900" fill="#FFFFFF" text-anchor="middle">${i + 1}</text><text x="108" y="${y + 14}" font-size="16" font-weight="800" fill="#073D32">${s}</text><rect x="512" y="${y - 6}" width="28" height="28" rx="6" fill="#F8F6EF" stroke="#073D32" stroke-width="2"/>`;
      });
      return {
        svg: frameSvg(opts, es ? 'Lista de Rutina Diaria' : 'Daily Routine Checklist', es ? 'Marca cada paso al completarlo.' : 'Check off each step as you finish.', '#006B60', body),
        stimuliCount: count,
      };
    },
  }),
];
