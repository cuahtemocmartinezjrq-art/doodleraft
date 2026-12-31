/* Goal-First Resource Creator: 30 Authored, Validated Therapy Worksheet Templates
 * Every template groups its variants under one resource card, supports EN/ES,
 * US Letter & A4, Ink-Friendly mode, Answer Keys, and genuine difficulty scaling
 * (stimuli count & complexity change by level, not just the title). */

import type { DisciplineKey } from './worksheets.ts';
import { MORE_WORKSHEET_TEMPLATES } from './worksheetTemplatesMore.ts';

export type WorksheetLevel = 'beginner' | 'standard' | 'challenge';
export type DevelopmentalAbility = 'early' | 'developing' | 'independent';
export type CueingType = 'independent' | 'visual' | 'verbal' | 'model';
export type ResourceFormat = 'print' | 'digital' | 'hybrid';
export type PaperSize = 'letter' | 'a4';
export type MaterialCategory = 'pencil-paper' | 'scissors-glue' | 'crayons' | 'no-supplies';

export interface RenderOptions {
  level: WorksheetLevel;
  language: 'en' | 'es';
  variant: string;
  paper: PaperSize;
  inkFriendly: boolean;
  showAnswerKey?: boolean;
  seed?: number;
}

export interface RenderResult {
  svg: string;
  answerKeySvg?: string;
  stimuliCount: number;
}

export interface WorksheetTemplate {
  id: string;
  title: string;
  titleEs: string;
  discipline: DisciplineKey;
  skillCategory: string;
  functionalGoal: string;
  functionalGoalEs: string;
  ageRange: '3–5' | '5–7' | '7–10' | '10+';
  developmentalAbility: DevelopmentalAbility;
  defaultCueing: CueingType;
  minutes: 5 | 8 | 10;
  materialCategory: MaterialCategory;
  materials: string[];
  materialsEs: string[];
  format: ResourceFormat;
  physicalObservationOnly: boolean;
  therapistDirections: string;
  therapistDirectionsEs: string;
  childInstructions: string;
  childInstructionsEs: string;
  adaptations: {
    simplify: string;
    simplifyEs: string;
    challenge: string;
    challengeEs: string;
  };
  measurableTrial: string;
  measurableTrialEs: string;
  handsOnAlternative: string;
  handsOnAlternativeEs: string;
  variants: { value: string; label: string; labelEs: string }[];
  hasAnswerKey: boolean;
  render: (opts: RenderOptions) => RenderResult;
}

const esc = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function frameSvg(
  opts: RenderOptions,
  title: string,
  subtitle: string,
  accent: string,
  body: string,
  isAnswerKey = false
): string {
  const w = opts.paper === 'a4' ? 595 : 612;
  const h = opts.paper === 'a4' ? 842 : 792;
  const stroke = opts.inkFriendly ? '#222222' : accent;
  const headerFill = opts.inkFriendly ? '#F4F4F4' : `${accent}1F`;
  const bg = '#FFFFFF';
  const es = opts.language === 'es';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Nunito, Arial, sans-serif">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  <rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="18" fill="${bg}" stroke="${stroke}" stroke-width="2.5"/>
  <path d="M14 32 Q14 14 32 14 L${w - 32} 14 Q${w - 14} 14 ${w - 14} 32 L${w - 14} 88 L14 88 Z" fill="${headerFill}"/>
  <text x="32" y="50" font-size="22" font-weight="900" fill="#073D32">${esc(isAnswerKey ? `${title} — ${es ? 'Clave de Respuestas' : 'Answer Key'}` : title)}</text>
  <text x="32" y="72" font-size="11.5" font-weight="700" fill="#385750">${esc(subtitle)}</text>
  <rect x="${w - 122}" y="26" width="90" height="24" rx="12" fill="#FFFFFF" stroke="${stroke}" stroke-width="1.5"/>
  <text x="${w - 77}" y="42" font-size="10.5" font-weight="800" fill="#073D32" text-anchor="middle">${opts.level.toUpperCase()}</text>
  <rect x="32" y="96" width="${(w - 76) / 2}" height="24" rx="6" fill="#FFFFFF" stroke="#B8C4C2" stroke-width="1.2"/>
  <text x="42" y="112" font-size="11" font-weight="800" fill="#385750">${es ? 'NOMBRE:' : 'NAME:'}</text>
  <rect x="${44 + (w - 76) / 2}" y="96" width="${(w - 76) / 2}" height="24" rx="6" fill="#FFFFFF" stroke="#B8C4C2" stroke-width="1.2"/>
  <text x="${54 + (w - 76) / 2}" y="112" font-size="11" font-weight="800" fill="#385750">${es ? 'FECHA:' : 'DATE:'}</text>
  ${body}
  <text x="${w / 2}" y="${h - 24}" font-size="9" font-weight="700" fill="#4A6660" text-anchor="middle">DoodleRaft Resource · ${es ? 'Apoyo terapéutico; no sustituye la evaluación clínica.' : 'Therapeutic practice sheet; does not replace clinical assessment.'}</text>
</svg>`;
}

export const LEVEL_COUNT: Record<WorksheetLevel, number> = {
  beginner: 4,
  standard: 6,
  challenge: 8,
};

export function strokePath(kind: string, x: number, y: number, w: number): string {
  const seg = w / 10;
  let d = `M${x} ${y}`;
  for (let i = 0; i < 10; i++) {
    if (kind === 'straight') d += ` h${seg}`;
    else if (kind === 'zigzag') d += ` l${seg} ${i % 2 === 0 ? -20 : 20}`;
    else if (kind === 'wavy') d += ` q${seg / 2} ${i % 2 === 0 ? 22 : -22} ${seg} 0`;
    else d += ` a${seg / 2} ${seg / 2} 0 0 1 ${seg} 0`;
  }
  return d;
}

function glyph(kind: string, cx: number, cy: number, ink: string, inkFriendly: boolean): string {
  const f = (c: string) => (inkFriendly ? '#FFFFFF' : c);
  switch (kind) {
    case 'star':
      return `<g transform="translate(${cx},${cy})"><path d="M0-13l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="${f('#FFC438')}" stroke="${ink}" stroke-width="2"/></g>`;
    case 'circle':
      return `<circle cx="${cx}" cy="${cy}" r="12" fill="${f('#91C9B5')}" stroke="${ink}" stroke-width="2"/>`;
    case 'triangle':
      return `<polygon points="${cx},${cy - 13} ${cx + 13},${cy + 11} ${cx - 13},${cy + 11}" fill="${f('#ECA99B')}" stroke="${ink}" stroke-width="2"/>`;
    case 'square':
      return `<rect x="${cx - 11}" y="${cy - 11}" width="22" height="22" rx="3" fill="${f('#DDF2FC')}" stroke="${ink}" stroke-width="2"/>`;
    case 'heart':
      return `<g transform="translate(${cx},${cy})"><path d="M0 11C-13 2-14-10-5-11c3 0 5 3 5 3s2-3 5-3c9 1 8 13-5 22z" fill="${f('#ECA99B')}" stroke="${ink}" stroke-width="2"/></g>`;
    default:
      return `<circle cx="${cx}" cy="${cy}" r="11" fill="${f('#F6CE75')}" stroke="${ink}" stroke-width="2"/>`;
  }
}

export const WORKSHEET_TEMPLATES: WorksheetTemplate[] = [
  /* 1. Prewriting Strokes */
  {
    id: 'prewriting-strokes',
    title: 'Prewriting Strokes',
    titleEs: 'Trazos de Preescritura',
    discipline: 'OT',
    skillCategory: 'Prewriting',
    functionalGoal: 'Controlled pencil strokes from left to right',
    functionalGoalEs: 'Control del trazo de izquierda a derecha',
    ageRange: '3–5',
    developmentalAbility: 'early',
    defaultCueing: 'visual',
    minutes: 5,
    materialCategory: 'pencil-paper',
    materials: ['Pencil or crayon', 'Printed sheet'],
    materialsEs: ['Lápiz o crayón', 'Hoja impresa'],
    format: 'print',
    physicalObservationOnly: true,
    therapistDirections: 'Observe grasp pattern and wrist stability. Do not infer physical grasp from a touchscreen.',
    therapistDirectionsEs: 'Observe el agarre del lápiz y la estabilidad de la muñeca.',
    childInstructions: 'Start on the dot and follow the path all the way to the star.',
    childInstructionsEs: 'Empieza en el punto y sigue el camino hasta la estrella.',
    adaptations: {
      simplify: 'Use thick crayons or place sheet in a dry-erase sleeve.',
      simplifyEs: 'Usa crayones gruesos o una funda para marcador borrable.',
      challenge: 'Trace without lifting the pencil and draw one freehand row below.',
      challengeEs: 'Traza sin levantar el lápiz y dibuja una fila libre abajo.',
    },
    measurableTrial: 'Completes each stroke staying within 6mm of the dotted guide.',
    measurableTrialEs: 'Completa cada trazo manteniéndose cerca de la guía punteada.',
    handsOnAlternative: 'Trace paths in a shallow tray of sand or rice with a finger.',
    handsOnAlternativeEs: 'Traza caminos en una bandeja con arena o arroz.',
    variants: [
      { value: 'straight', label: 'Horizontal Lines', labelEs: 'Líneas Horizontales' },
      { value: 'wavy', label: 'River Waves', labelEs: 'Olas del Río' },
      { value: 'zigzag', label: 'Mountain Zigzags', labelEs: 'Zigzags de Montaña' },
      { value: 'loops', label: 'Stepping Loops', labelEs: 'Curvas y Arcos' },
    ],
    hasAnswerKey: false,
    render: (opts) => {
      const count = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const ink = '#173C35';
      const strokeW = opts.level === 'beginner' ? 6.5 : opts.level === 'standard' ? 4.5 : 3.2;
      const pathLen = opts.level === 'beginner' ? 320 : 440;
      const kindForRow = (i: number) =>
        opts.level === 'beginner'
          ? 'straight'
          : opts.level === 'standard'
            ? (i % 2 === 0 ? 'wavy' : 'zigzag')
            : (['straight', 'wavy', 'zigzag', 'loops'][i % 4]);
      let body = '';
      for (let i = 0; i < count; i++) {
        const y = 165 + i * Math.floor(540 / count);
        const isCopyRow = opts.level === 'challenge' && i === count - 1;
        if (isCopyRow) {
          body += `<circle cx="64" cy="${y}" r="7" fill="#267B70"/><text x="84" y="${y + 5}" font-size="12" font-weight="700" fill="#173C35">Copy path on your own →</text>`;
        } else {
          body += `<path d="${strokePath(opts.variant === 'straight' ? kindForRow(i) : opts.variant, 64, y, pathLen)}" fill="none" stroke="${opts.inkFriendly ? '#555555' : '#267B70'}" stroke-width="${strokeW}" stroke-dasharray="2 10" stroke-linecap="round"/>`;
          body += `<circle cx="64" cy="${y}" r="8" fill="#173C35"/><text x="82" y="${y - 10}" font-size="11" font-weight="800" fill="#267B70">→</text>`;
          body += glyph('star', 64 + pathLen + 26, y, ink, opts.inkFriendly);
        }
      }
      const es = opts.language === 'es';
      return {
        svg: frameSvg(opts, es ? 'Trazos de Preescritura' : 'Prewriting Strokes', es ? 'Empieza en el punto y sigue el camino.' : 'Start at the dot and trace to the star.', '#267B70', body),
        stimuliCount: count,
      };
    },
  },

  /* 2. River Maze (Verified Solvable DFS Maze) */
  {
    id: 'river-maze',
    title: 'River Path Maze',
    titleEs: 'Laberinto del Río',
    discipline: 'OT',
    skillCategory: 'Visual Motor',
    functionalGoal: 'Visual-motor planning and boundary control',
    functionalGoalEs: 'Planificación visomotora y control de límites',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'visual',
    minutes: 8,
    materialCategory: 'pencil-paper',
    materials: ['Pencil or fine marker'],
    materialsEs: ['Lápiz o marcador fino'],
    format: 'print',
    physicalObservationOnly: false,
    therapistDirections: 'Encourage scanning the full path before drawing.',
    therapistDirectionsEs: 'Anime al niño a mirar el camino antes de trazar.',
    childInstructions: 'Draw a path from Start to Finish without crossing the walls.',
    childInstructionsEs: 'Dibuja un camino desde el Inicio hasta la Meta sin cruzar las paredes.',
    adaptations: {
      simplify: 'Pre-trace the first turn with a highlighter.',
      simplifyEs: 'Marca el primer giro con un resaltador.',
      challenge: 'Complete with a thin pencil without touching any wall.',
      challengeEs: 'Completa con lápiz fino sin tocar las paredes.',
    },
    measurableTrial: 'Navigates maze with ≤2 wall crossings.',
    measurableTrialEs: 'Completa el laberinto con ≤2 cruces de pared.',
    handsOnAlternative: 'Walk a masking-tape path on the floor.',
    handsOnAlternativeEs: 'Camina por un camino de cinta adhesiva en el suelo.',
    variants: [
      { value: 'corridor', label: 'Wide Corridor', labelEs: 'Camino Amplio' },
      { value: 'turns', label: 'River Bends', labelEs: 'Curvas del Río' },
      { value: 'bridge', label: 'Bridge Crossing', labelEs: 'Cruce del Puente' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const cols = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const rows = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const cell = Math.floor(420 / cols);
      const ox = 96;
      const oy = 180;
      const seedBase = (opts.seed ?? 1) + (opts.variant === 'turns' ? 7 : opts.variant === 'bridge' ? 13 : 3);
      let s = seedBase;
      const nextRand = () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };

      type Cell = { t: boolean; r: boolean; b: boolean; l: boolean; v: boolean };
      const grid: Cell[][] = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => ({ t: true, r: true, b: true, l: true, v: false }))
      );
      const dirs: [number, number, 't' | 'r' | 'b' | 'l', 't' | 'r' | 'b' | 'l'][] = [
        [-1, 0, 't', 'b'],
        [0, 1, 'r', 'l'],
        [1, 0, 'b', 't'],
        [0, -1, 'l', 'r'],
      ];
      const carve = (r: number, c: number) => {
        grid[r][c].v = true;
        const order = [...dirs].sort(() => nextRand() - 0.5);
        for (const [dr, dc, w1, w2] of order) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].v) {
            grid[r][c][w1] = false;
            grid[nr][nc][w2] = false;
            carve(nr, nc);
          }
        }
      };
      carve(0, 0);

      // Solve via BFS from (0,0) to (rows-1, cols-1)
      const queue: [number, number, [number, number][]][] = [[0, 0, [[0, 0]]]];
      const seen = new Set<string>(['0,0']);
      let solution: [number, number][] = [[0, 0]];
      while (queue.length > 0) {
        const [r, c, path] = queue.shift()!;
        if (r === rows - 1 && c === cols - 1) {
          solution = path;
          break;
        }
        for (const [dr, dc, w] of dirs) {
          if (!grid[r][c][w]) {
            const nr = r + dr;
            const nc = c + dc;
            const k = `${nr},${nc}`;
            if (!seen.has(k)) {
              seen.add(k);
              queue.push([nr, nc, [...path, [nr, nc]]]);
            }
          }
        }
      }

      let walls = '';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + c * cell;
          const y = oy + r * cell;
          const q = grid[r][c];
          if (q.t && !(r === 0 && c === 0)) walls += `<line x1="${x}" y1="${y}" x2="${x + cell}" y2="${y}" stroke="#173C35" stroke-width="3" stroke-linecap="round"/>`;
          if (q.l) walls += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + cell}" stroke="#173C35" stroke-width="3" stroke-linecap="round"/>`;
          if (r === rows - 1 && q.b && !(r === rows - 1 && c === cols - 1)) walls += `<line x1="${x}" y1="${y + cell}" x2="${x + cell}" y2="${y + cell}" stroke="#173C35" stroke-width="3" stroke-linecap="round"/>`;
          if (c === cols - 1 && q.r) walls += `<line x1="${x + cell}" y1="${y}" x2="${x + cell}" y2="${y + cell}" stroke="#173C35" stroke-width="3" stroke-linecap="round"/>`;
        }
      }

      const es = opts.language === 'es';
      const labels = `<text x="${ox + cell / 2}" y="${oy - 10}" font-size="13" font-weight="800" fill="#267B70" text-anchor="middle">${es ? 'INICIO' : 'START'}</text><text x="${ox + (cols - 0.5) * cell}" y="${oy + rows * cell + 22}" font-size="13" font-weight="800" fill="#267B70" text-anchor="middle">${es ? 'META' : 'FINISH'}</text>`;
      const keyPts = solution.map(([r, c]) => `${ox + (c + 0.5) * cell},${oy + (r + 0.5) * cell}`).join(' ');
      const keyLine = `<polyline points="${keyPts}" fill="none" stroke="#CB785F" stroke-width="4" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round"/>`;
      return {
        svg: frameSvg(opts, es ? 'Laberinto del Río' : 'River Path Maze', es ? 'Encuentra la salida.' : 'Find the open path from Start to Finish.', '#267B70', walls + labels),
        answerKeySvg: frameSvg(opts, es ? 'Laberinto del Río' : 'River Path Maze', es ? 'Ruta verificada.' : 'Verified solution path.', '#267B70', walls + labels + keyLine, true),
        stimuliCount: cols * rows,
      };
    },
  },

  /* 3. Visual Closure & Figure-Ground */
  {
    id: 'figure-ground',
    title: 'Figure-Ground & Visual Closure',
    titleEs: 'Figura-Fondo y Cierre Visual',
    discipline: 'OT',
    skillCategory: 'Visual Perception',
    functionalGoal: 'Locate target shapes amidst competing visual clutter',
    functionalGoalEs: 'Identificar figuras objetivo entre distractores visuales',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'pencil-paper',
    materials: ['Pencil or highlighter'],
    materialsEs: ['Lápiz o resaltador'],
    format: 'hybrid',
    physicalObservationOnly: false,
    therapistDirections: 'Cue systematic left-to-right, top-to-bottom visual scanning.',
    therapistDirectionsEs: 'Guíe el escaneo visual de izquierda a derecha y de arriba hacia abajo.',
    childInstructions: 'Circle every matching target shape and write how many you found.',
    childInstructionsEs: 'Encierra cada figura igual al modelo y escribe cuántas encontraste.',
    adaptations: {
      simplify: 'Cover the bottom half of the page with a blank card.',
      simplifyEs: 'Cubre la mitad inferior de la hoja con una tarjeta.',
      challenge: 'Scan without using a finger pointer.',
      challengeEs: 'Busca sin usar el dedo para señalar.',
    },
    measurableTrial: 'Identifies all target shapes with 0–1 omissions.',
    measurableTrialEs: 'Identifica todas las figuras objetivo con 0–1 omisiones.',
    handsOnAlternative: 'Find matching buttons hidden inside a bowl of dry pasta.',
    handsOnAlternativeEs: 'Busca botones iguales escondidos en un tazón con pasta.',
    variants: [
      { value: 'star', label: 'Find Stars', labelEs: 'Buscar Estrellas' },
      { value: 'triangle', label: 'Find Triangles', labelEs: 'Buscar Triángulos' },
      { value: 'heart', label: 'Find Hearts', labelEs: 'Buscar Corazones' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const cols = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 8;
      const rows = opts.level === 'beginner' ? 4 : opts.level === 'standard' ? 6 : 7;
      const others = ['circle', 'square', 'triangle', 'star', 'heart'].filter((x) => x !== opts.variant);
      let items = '';
      let keyMarks = '';
      let targetCount = 0;
      const seed = opts.seed ?? 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const isTarget = ((r * 7 + c * 5 + seed) % 4) === 0;
          const kind = isTarget ? opts.variant : others[(r + c + seed) % others.length];
          const cx = 84 + c * Math.floor(440 / cols);
          const cy = 225 + r * Math.floor(440 / rows);
          items += glyph(kind, cx, cy, '#073D32', opts.inkFriendly);
          if (isTarget) {
            targetCount++;
            keyMarks += `<circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#E85A4F" stroke-width="2.5"/>`;
          }
        }
      }
      const es = opts.language === 'es';
      const header = `<rect x="32" y="132" width="548" height="48" rx="10" fill="#F8F6EF" stroke="#B8C4C2" stroke-width="1.5"/>
        <text x="50" y="162" font-size="14" font-weight="800" fill="#073D32">${es ? 'Busca esta figura:' : 'Find this shape:'}</text>
        ${glyph(opts.variant, 200, 156, '#073D32', opts.inkFriendly)}
        <text x="260" y="162" font-size="14" font-weight="800" fill="#073D32">${es ? 'Total encontrado: ____' : 'Total found: ____'}</text>`;
      const keyAnswer = `<text x="415" y="162" font-size="15" font-weight="900" fill="#E85A4F">${targetCount}</text>`;
      return {
        svg: frameSvg(opts, es ? 'Figura-Fondo Visual' : 'Figure-Ground Scan', es ? 'Escanea fila por fila.' : 'Scan row by row and circle each match.', '#006B60', header + items),
        answerKeySvg: frameSvg(opts, es ? 'Figura-Fondo Visual' : 'Figure-Ground Scan', `${es ? 'Total:' : 'Total:'} ${targetCount}`, '#006B60', header + keyAnswer + items + keyMarks, true),
        stimuliCount: cols * rows,
      };
    },
  },

  /* 4. Left/Right & Spatial Relations */
  {
    id: 'spatial-relations',
    title: 'Left, Right & Spatial Relations',
    titleEs: 'Izquierda, Derecha y Espacio',
    discipline: 'OT',
    skillCategory: 'Visual Perception',
    functionalGoal: 'Discriminate directional orientation and spatial position',
    functionalGoalEs: 'Discriminar dirección y relaciones espaciales',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 8,
    materialCategory: 'pencil-paper',
    materials: ['Pencil or colored pencils'],
    materialsEs: ['Lápiz o lápices de colores'],
    format: 'hybrid',
    physicalObservationOnly: false,
    therapistDirections: 'Verify body-scheme left/right awareness before abstract arrows.',
    therapistDirectionsEs: 'Verifique la noción izquierda/derecha en el cuerpo antes de la hoja.',
    childInstructions: 'Circle the arrows or shapes that point in the direction asked.',
    childInstructionsEs: 'Encierra las flechas que apuntan en la dirección indicada.',
    adaptations: {
      simplify: 'Place a green sticker on the left edge of the paper.',
      simplifyEs: 'Coloca una calcomanía verde en el borde izquierdo.',
      challenge: 'Add timed alternating left/right rows.',
      challengeEs: 'Alterna filas de izquierda y derecha.',
    },
    measurableTrial: 'Correctly identifies directional orientation across ≥80% of items.',
    measurableTrialEs: 'Identifica correctamente la dirección en ≥80% de los ítems.',
    handsOnAlternative: 'Play "Simon Says" stepping left, right, forward, and behind.',
    handsOnAlternativeEs: 'Juega a dar pasos a la izquierda, derecha, adelante y atrás.',
    variants: [
      { value: 'left-right', label: 'Left vs. Right Arrows', labelEs: 'Flechas Izquierda / Derecha' },
      { value: 'above-below', label: 'Above vs. Below', labelEs: 'Arriba y Abajo' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const rows = LEVEL_COUNT[opts.level];
      const es = opts.language === 'es';
      let body = '';
      let keyMarks = '';
      for (let r = 0; r < rows; r++) {
        const y = 168 + r * Math.floor(520 / rows);
        const wantRight = r % 2 === 0;
        const prompt = opts.variant === 'above-below'
          ? (wantRight ? (es ? 'Toca ARRIBA' : 'Circle ABOVE') : (es ? 'Toca ABAJO' : 'Circle BELOW'))
          : (wantRight ? (es ? 'Apunta DERECHA →' : 'Point RIGHT →') : (es ? 'Apunta IZQUIERDA ←' : 'Point LEFT ←'));
        body += `<text x="42" y="${y + 6}" font-size="13" font-weight="800" fill="#073D32">${prompt}</text>`;
        for (let c = 0; c < 4; c++) {
          const x = 230 + c * 85;
          const isMatch = (c + r) % 2 === 0;
          const arrowDir = isMatch ? (wantRight ? '→' : '←') : (wantRight ? '←' : '→');
          body += `<rect x="${x - 22}" y="${y - 20}" width="44" height="38" rx="8" fill="#FFFDF8" stroke="#B8C4C2" stroke-width="1.5"/>`;
          body += `<text x="${x}" y="${y + 7}" font-size="22" font-weight="900" fill="#073D32" text-anchor="middle">${arrowDir}</text>`;
          if (isMatch) keyMarks += `<circle cx="${x}" cy="${y - 1}" r="22" fill="none" stroke="#E85A4F" stroke-width="2.5"/>`;
        }
      }
      return {
        svg: frameSvg(opts, es ? 'Relaciones Espaciales' : 'Left, Right & Spatial', es ? 'Lee cada fila con atención.' : 'Circle every match in each row.', '#006B60', body),
        answerKeySvg: frameSvg(opts, es ? 'Relaciones Espaciales' : 'Left, Right & Spatial', es ? 'Respuestas marcadas.' : 'Correct matches circled.', '#006B60', body + keyMarks, true),
        stimuliCount: rows * 4,
      };
    },
  },

  /* 5. Handwriting (Non-Name Based) */
  {
    id: 'handwriting-lines',
    title: 'Handwriting & Letter Sizing',
    titleEs: 'Escritura y Tamaño de Letras',
    discipline: 'OT',
    skillCategory: 'Handwriting',
    functionalGoal: 'Consistent letter formation on three-line guides',
    functionalGoalEs: 'Formación y tamaño consistente de letras en renglón',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'model',
    minutes: 8,
    materialCategory: 'pencil-paper',
    materials: ['Standard #2 pencil', 'Printed lined sheet'],
    materialsEs: ['Lápiz #2', 'Hoja con renglones'],
    format: 'print',
    physicalObservationOnly: true,
    therapistDirections: 'Observe pencil pressure, finger positioning, and baseline alignment. Never infer handwriting mastery from screen taps.',
    therapistDirectionsEs: 'Observe la presión del lápiz y la alineación en la línea base.',
    childInstructions: 'Trace the dotted letters, then write each letter on your own.',
    childInstructionsEs: 'Traza las letras punteadas y luego escríbelas por tu cuenta.',
    adaptations: {
      simplify: 'Highlight the bottom baseline in green.',
      simplifyEs: 'Resalta la línea base inferior en verde.',
      challenge: 'Write a short 3-word phrase using finger spaces.',
      challengeEs: 'Escribe una frase de 3 palabras dejando espacios.',
    },
    measurableTrial: 'Maintains baseline contact on ≥80% of letters written.',
    measurableTrialEs: 'Mantiene contacto con la línea base en ≥80% de las letras.',
    handsOnAlternative: 'Form letters using playdough snakes before writing.',
    handsOnAlternativeEs: 'Forma las letras con plastilina antes de escribir.',
    variants: [
      { value: 'tall', label: 'Tall Letters (b, d, h, k, l, t)', labelEs: 'Letras Altas (b, d, h, k, l, t)' },
      { value: 'small', label: 'Small Letters (a, c, e, m, n, o)', labelEs: 'Letras Pequeñas (a, c, e, m, n, o)' },
      { value: 'fall', label: 'Descending Letters (g, j, p, q, y)', labelEs: 'Letras Bajas (g, j, p, q, y)' },
    ],
    hasAnswerKey: false,
    render: (opts) => {
      const sets: Record<string, string[]> = {
        tall: ['b', 'd', 'h', 'k', 'l', 't'],
        small: ['a', 'c', 'e', 'm', 'n', 'o'],
        fall: ['g', 'j', 'p', 'q', 'y', 'p'],
      };
      const letters = sets[opts.variant] ?? sets.tall;
      const rows = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 6;
      let body = '';
      for (let r = 0; r < rows; r++) {
        const y = 160 + r * Math.floor(540 / rows);
        const ch = letters[r % letters.length];
        body += `<line x1="40" y1="${y}" x2="560" y2="${y}" stroke="#7AA5D2" stroke-width="1.5"/>
          <line x1="40" y1="${y + 24}" x2="560" y2="${y + 24}" stroke="#9BBCE0" stroke-width="1.3" stroke-dasharray="5 4"/>
          <line x1="40" y1="${y + 48}" x2="560" y2="${y + 48}" stroke="#006B60" stroke-width="1.8"/>
          <text x="56" y="${y + 44}" font-size="44" font-weight="800" fill="#073D32">${ch}</text>
          <text x="128" y="${y + 44}" font-size="44" font-weight="800" fill="none" stroke="#6B8A84" stroke-width="1.4" stroke-dasharray="3 3">${ch}  ${ch}  ${ch}</text>`;
      }
      const es = opts.language === 'es';
      return {
        svg: frameSvg(opts, es ? 'Escritura y Renglón' : 'Handwriting & Sizing', es ? 'Traza y practica cada letra en la línea verde.' : 'Trace each letter and keep it on the green baseline.', '#006B60', body),
        stimuliCount: rows,
      };
    },
  },

  /* 6. Cut-and-Paste Sequencing */
  {
    id: 'cut-paste-seq',
    title: 'Cut-and-Paste Routine Sequencing',
    titleEs: 'Recortar y Pegar Secuencias',
    discipline: 'OT',
    skillCategory: 'Scissor Skills',
    functionalGoal: 'Bilateral scissor control and logical step sequencing',
    functionalGoalEs: 'Uso bilateral de tijeras y secuencia lógica',
    ageRange: '5–7',
    developmentalAbility: 'developing',
    defaultCueing: 'verbal',
    minutes: 10,
    materialCategory: 'scissors-glue',
    materials: ['Child-safe scissors', 'Glue stick', 'Printed sheet'],
    materialsEs: ['Tijeras escolares', 'Pegamento en barra', 'Hoja impresa'],
    format: 'print',
    physicalObservationOnly: true,
    therapistDirections: 'Observe thumbs-up scissor grasp and helper-hand paper rotation. Never assess scissor skill digitally.',
    therapistDirectionsEs: 'Observe el agarre con pulgar arriba y la mano auxiliar girando el papel.',
    childInstructions: 'Cut out the boxes at the bottom and glue them in order from Step 1 to the end.',
    childInstructionsEs: 'Recorta los cuadros de abajo y pégalos en orden del paso 1 al final.',
    adaptations: {
      simplify: 'Pre-cut the bottom strip so the child only makes single snips.',
      simplifyEs: 'Recorta la tira inferior previamente.',
      challenge: 'Retell each step in a full sentence after gluing.',
      challengeEs: 'Explica cada paso en una oración completa.',
    },
    measurableTrial: 'Cuts along dashed borders and sequences steps with ≥80% accuracy.',
    measurableTrialEs: 'Recorta por la línea y ordena los pasos con ≥80% de precisión.',
    handsOnAlternative: 'Act out the steps physically with real objects.',
    handsOnAlternativeEs: 'Representa los pasos con objetos reales.',
    variants: [
      { value: 'handwash', label: 'Washing Hands', labelEs: 'Lavarse las Manos' },
      { value: 'plant', label: 'Planting a Seed', labelEs: 'Plantar una Semilla' },
    ],
    hasAnswerKey: true,
    render: (opts) => {
      const steps = opts.level === 'beginner' ? 3 : opts.level === 'standard' ? 4 : 5;
      const es = opts.language === 'es';
      const labels = opts.variant === 'plant'
        ? (es ? ['1. Maceta', '2. Tierra', '3. Semilla', '4. Agua', '5. Flor'] : ['1. Pot', '2. Soil', '3. Seed', '4. Water', '5. Sprout'])
        : (es ? ['1. Mojar', '2. Jabón', '3. Frotar', '4. Enjuagar', '5. Secar'] : ['1. Wet', '2. Soap', '3. Scrub', '4. Rinse', '5. Dry']);
      const boxW = Math.floor(510 / steps);
      let body = '';
      for (let i = 0; i < steps; i++) {
        const x = 42 + i * (boxW + 6);
        body += `<rect x="${x}" y="150" width="${boxW}" height="180" rx="12" fill="#FFFDF8" stroke="#006B60" stroke-width="2"/>
          <text x="${x + boxW / 2}" y="180" font-size="16" font-weight="900" fill="#073D32" text-anchor="middle">${es ? `Paso ${i + 1}` : `Step ${i + 1}`}</text>`;
        const shuffledIdx = (i + 2) % steps;
        body += `<rect x="${x}" y="460" width="${boxW}" height="160" rx="10" fill="#FFFFFF" stroke="#073D32" stroke-width="2" stroke-dasharray="6 5"/>
          <text x="${x + boxW / 2}" y="545" font-size="13" font-weight="800" fill="#073D32" text-anchor="middle">${labels[shuffledIdx].replace(/^\d+\.\s*/, '')}</text>`;
      }
      body += `<text x="306" y="438" font-size="13" font-weight="800" fill="#385750" text-anchor="middle">${es ? '--- Cortar por las líneas punteadas ---' : '--- Cut along dashed lines below ---'}</text>`;
      return {
        svg: frameSvg(opts, es ? 'Recortar y Pegar Secuencias' : 'Cut-and-Paste Sequencing', es ? 'Ordena los pasos.' : 'Cut out and glue in order.', '#FF8A3D', body),
        answerKeySvg: frameSvg(opts, es ? 'Recortar y Pegar Secuencias' : 'Cut-and-Paste Sequencing', labels.slice(0, steps).join(' → '), '#FF8A3D', body, true),
        stimuliCount: steps,
      };
    },
  },
];

export const ALL_WORKSHEET_TEMPLATES: WorksheetTemplate[] = [
  ...WORKSHEET_TEMPLATES,
  ...MORE_WORKSHEET_TEMPLATES,
];

export function getTotalVariationCount(templates: WorksheetTemplate[] = ALL_WORKSHEET_TEMPLATES): number {
  return templates.reduce((sum, t) => sum + t.variants.length * 3, 0);
}

