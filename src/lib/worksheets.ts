/* Printable worksheet generators. All content is procedural and original; sheets
   render as SVG (612x792, letter aspect) and print via the browser. */

export interface Worksheet {
  id: string;
  title: string;
  emoji: string;
  color: string;
  areas: Partial<Record<DisciplineKey, string[]>>;
  minutes: number;
  description: string;
  variants?: { value: string; label: string }[];
  generate: (variant: string) => string;
}

export type DisciplineKey = 'OT' | 'SLP' | 'PT' | 'ABA';

const INK = '#27424f';
const FONT = 'font-family="Nunito, Arial, sans-serif"';

const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const MINI_OLLIE = `<g transform="translate(526, 20) scale(0.46)">
  <circle cx="60" cy="60" r="56" fill="#DDF1DB" stroke="#006B60" stroke-width="5"/>
  <path d="M12 76 Q60 62 108 76 A56 56 0 0 1 12 76 Z" fill="#91C9B5" opacity="0.6"/>
  <circle cx="34" cy="36" r="10" fill="#B58562" stroke="#5A3D28" stroke-width="3"/>
  <circle cx="86" cy="36" r="10" fill="#B58562" stroke="#5A3D28" stroke-width="3"/>
  <ellipse cx="60" cy="58" rx="32" ry="26" fill="#B58562" stroke="#5A3D28" stroke-width="3"/>
  <ellipse cx="60" cy="65" rx="20" ry="13" fill="#FAF0E2"/>
  <circle cx="46" cy="52" r="4.5" fill="#073D32"/><circle cx="74" cy="52" r="4.5" fill="#073D32"/>
  <circle cx="47.5" cy="50.5" r="1.4" fill="#FFFFFF"/><circle cx="75.5" cy="50.5" r="1.4" fill="#FFFFFF"/>
  <ellipse cx="60" cy="61" rx="5" ry="3.4" fill="#4A2F21"/>
  <path d="M52 67 Q60 73 68 67" fill="none" stroke="#5A3D28" stroke-width="2.5" stroke-linecap="round"/>
</g>`;

function svgGlyph(kind: string, cx: number, cy: number, s = 1): string {
  const g = (inner: string) => `<g transform="translate(${cx}, ${cy}) scale(${s})">${inner}</g>`;
  switch (kind) {
    case 'fish':
      return g(`<path d="M-12 0l-9-7v14z" fill="#FF9F43" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="4" cy="0" rx="14" ry="9" fill="#54A0FF" stroke="${INK}" stroke-width="2"/><circle cx="11" cy="-2" r="2" fill="${INK}"/>`);
    case 'scissors':
      return g(`<circle cx="-8" cy="-7" r="5" fill="none" stroke="#E85A4F" stroke-width="2.5"/><circle cx="-8" cy="7" r="5" fill="none" stroke="#E85A4F" stroke-width="2.5"/><path d="M-3 -4L14 6M-3 4L14 -6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`);
    case 'otter':
      return g(`<circle cx="-9" cy="-9" r="4" fill="#B58562" stroke="${INK}" stroke-width="1.8"/><circle cx="9" cy="-9" r="4" fill="#B58562" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="13" ry="11" fill="#B58562" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="3" rx="8" ry="5" fill="#FAF0E2"/><circle cx="-5" cy="-2" r="1.8" fill="${INK}"/><circle cx="5" cy="-2" r="1.8" fill="${INK}"/><ellipse cx="0" cy="1" rx="2.5" ry="1.6" fill="#4A2F21"/>`);
    case 'star':
      return g(`<path d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFC438" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    case 'moon':
      return g(`<path d="M5-13A13 13 0 1 0 13 7 10 10 0 1 1 5-13z" fill="#A5B4FC" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    case 'sun':
      return g(`<circle cx="0" cy="0" r="8" fill="#FFD166" stroke="${INK}" stroke-width="2"/><path d="M0-14v3M0 11v3M-14 0h3M11 0h3M-10-10l2 2M8 8l2 2M10-10l-2 2M-8 8l-2 2" stroke="#F4A261" stroke-width="2.2" stroke-linecap="round"/>`);
    case 'heart':
      return g(`<path d="M0 12C-14 3-15-11-6-12c4 0 6 4 6 4s2-4 6-4c9 1 8 15-6 24z" fill="#ECA99B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    case 'diamond':
      return g(`<polygon points="0,-14 12,0 0,14 -12,0" fill="#91C9B5" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    default:
      return '';
  }
}

export function sheet(title: string, subtitle: string, color: string, body: string, withName = true): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 612 792" ${FONT}>
<rect width="612" height="792" fill="#FFFFFF"/>
<rect x="14" y="14" width="584" height="764" rx="22" fill="#FFFDF8" stroke="${color}" stroke-width="3"/>
<rect x="20" y="20" width="572" height="752" rx="18" fill="none" stroke="#E2DCCB" stroke-width="1.2" stroke-dasharray="6 4"/>
<path d="M14 36 Q14 14 36 14 L576 14 Q598 14 598 36 L598 92 L14 92 Z" fill="${color}" opacity="0.14"/>
${MINI_OLLIE}
<text x="36" y="54" font-size="25" font-weight="900" fill="#073D32">${esc(title)}</text>
${subtitle ? `<text x="36" y="76" font-size="12" font-weight="700" fill="#3D5A54">${esc(subtitle)}</text>` : ''}
${withName ? `<rect x="34" y="96" width="268" height="24" rx="8" fill="#FFFFFF" stroke="#D8D1C0" stroke-width="1.2"/><text x="44" y="112" font-size="11.5" font-weight="800" fill="#4F6B66">NAME:</text><rect x="314" y="96" width="204" height="24" rx="8" fill="#FFFFFF" stroke="#D8D1C0" stroke-width="1.2"/><text x="324" y="112" font-size="11.5" font-weight="800" fill="#4F6B66">DATE:</text>` : ''}
${body}
<path d="M22 746 Q156 734 306 746 T590 746" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.35"/>
<text x="306" y="766" font-size="9" font-weight="700" fill="#7D928E" text-anchor="middle">DoodleRaft Studio Printable · Supplements hands-on therapy; does not replace clinical judgment.</text>
</svg>`;
}

const T = (x: number, y: number, size: number, text: string, anchor = 'middle', fill = INK) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${esc(text)}</text>`;

function dottedPath(kind: string, x: number, y: number, w: number): string {
  const s = w / 12;
  let d = `M${x} ${y}`;
  for (let i = 0; i < 12; i++) {
    if (kind === 'straight') d += ` h${s}`;
    else if (kind === 'zigzag') d += ` l${s} ${i % 2 ? -26 : 26}`;
    else if (kind === 'wavy') d += ` q${s / 2} ${i % 2 ? 30 : -30} ${s} 0`;
    else d += ` a${s / 2} ${s / 2} 0 0 1 ${s} 0`;
  }
  return d;
}

const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const traceLine = (kind: string) => {
  let b = '';
  for (let i = 0; i < 7; i++) {
    const y = 170 + i * 88;
    b += `<path d="${dottedPath(kind, 70, y, 456)}" fill="none" stroke="#6fb8d6" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/><circle cx="70" cy="${y}" r="10" fill="#35b886" stroke="#FFFFFF" stroke-width="2"/>${svgGlyph('fish', 558, y, 1.05)}`;
  }
  return sheet('Trace the River', 'Start at the green dot and trace to the fish. Take your time.', '#3aa0ff', b);
};

const scissors = () => {
  let b = '';
  ['straight', 'zigzag', 'wavy', 'bumps'].forEach((k, i) => {
    const y = 160 + i * 78;
    b += `<path d="${dottedPath(k, 80, y, 456)}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="9 7"/>${svgGlyph('scissors', 46, y, 1)}`;
  });
  b += `<circle cx="110" cy="590" r="70" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="9 7"/><rect x="236" y="520" width="140" height="140" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="9 7"/><polygon points="502,520 572,660 432,660" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="9 7"/>`;
  return sheet('Snip and Cut', 'Cut along the dashed lines. Use a helper hand to turn the paper.', '#ff8a3d', b);
};

function shape(n: number, x: number, y: number, s: number): string {
  const c = x + s / 2, d = s * 0.36;
  const A = `fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
  return [
    `<circle cx="${c}" cy="${y + s / 2}" r="${d}" ${A}/>`,
    `<path d="M${c} ${y + s / 2 - d}V${y + s / 2 + d}M${c - d} ${y + s / 2}H${c + d}" ${A}/>`,
    `<rect x="${c - d}" y="${y + s / 2 - d}" width="${2 * d}" height="${2 * d}" ${A}/>`,
    `<path d="M${c - d} ${y + s / 2 - d}L${c + d} ${y + s / 2 + d}M${c + d} ${y + s / 2 - d}L${c - d} ${y + s / 2 + d}" ${A}/>`,
    `<polygon points="${c},${y + s / 2 - d} ${c + d},${y + s / 2 + d} ${c - d},${y + s / 2 + d}" ${A}/>`,
    `<polygon points="${c},${y + s / 2 - d} ${c + d},${y + s / 2} ${c},${y + s / 2 + d} ${c - d},${y + s / 2}" ${A}/>`,
  ][n];
}

const copyShapes = () => {
  let b = '';
  for (let i = 0; i < 6; i++) {
    const y = 130 + i * 107;
    b += `<rect x="44" y="${y}" width="96" height="96" rx="14" fill="#fff4d6"/>${shape(i, 44, y, 96)}<path d="M150 ${y + 48}h14m-6 -6l6 6l-6 6" stroke="#9aa9b3" fill="none" stroke-width="3"/>`;
    [0, 1, 2].forEach((j) => {
      b += `<rect x="${176 + j * 130}" y="${y}" width="112" height="96" rx="14" fill="none" stroke="#c9d6dd" stroke-width="2" stroke-dasharray="6 6"/>`;
    });
  }
  return sheet('Copy the Shapes', 'Look at the shape in the yellow box. Draw it in each empty box.', '#ffd23f', b);
};

const maze = () => {
  const C = 12, R = 14, S = 40, ox = 66, oy = 140;
  const vis: number[][] = Array.from({ length: R }, () => Array(C).fill(0));
  const w = Array.from({ length: R }, () => Array.from({ length: C }, () => ({ t: 1, l: 1, b: 1, r: 1 })));
  const st: [number, number][] = [[0, 0]];
  vis[0][0] = 1;
  while (st.length) {
    const [r, c] = st[st.length - 1];
    const n: [number, number, 't' | 'b' | 'l' | 'r', 't' | 'b' | 'l' | 'r'][] = [
      [r - 1, c, 't', 'b'], [r + 1, c, 'b', 't'], [r, c - 1, 'l', 'r'], [r, c + 1, 'r', 'l'],
    ].filter(([a, b2]) => typeof a === 'number' && typeof b2 === 'number' && a >= 0 && a < R && b2 >= 0 && b2 < C && !vis[a][b2]) as Array<[number, number, 't' | 'b' | 'l' | 'r', 't' | 'b' | 'l' | 'r']>;
    if (!n.length) { st.pop(); continue; }
    const [a, b2, d1, d2] = n[rnd(0, n.length - 1)];
    w[r][c][d1] = 0;
    w[a][b2][d2] = 0;
    vis[a][b2] = 1;
    st.push([a, b2]);
  }
  let p = '';
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      const x = ox + c * S, y = oy + r * S, q = w[r][c];
      if (q.t && !(r === 0 && c === 0)) p += `M${x} ${y}h${S}`;
      if (q.l) p += `M${x} ${y}v${S}`;
      if (r === R - 1 && q.b && c !== C - 1) p += `M${x} ${y + S}h${S}`;
      if (c === C - 1 && q.r) p += `M${x + S} ${y}v${S}`;
    }
  return sheet('River Maze', 'Help the otter swim to the fish.', '#35b886', `<path d="${p}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>${svgGlyph('otter', ox + 20, oy - 16, 1.05)}${svgGlyph('fish', ox + C * S - 20, oy + R * S + 22, 1.05)}`, false);
};

const starHunt = () => {
  const all = ['star', 'moon', 'sun', 'heart', 'diamond'];
  const tg = all[rnd(0, 4)];
  const oth = all.filter((x) => x !== tg);
  let b = `
    <rect x="34" y="132" width="544" height="58" rx="14" fill="#F1F9F6" stroke="#91C9B5" stroke-width="1.8"/>
    <text x="52" y="167" font-size="16" font-weight="800" fill="#073D32">Circle every:</text>
    ${svgGlyph(tg, 184, 161, 1.15)}
    <text x="240" y="167" font-size="15" font-weight="800" fill="#073D32">How many did you find?</text>
    <rect x="448" y="143" width="96" height="36" rx="10" fill="#FFFFFF" stroke="#006B60" stroke-width="1.8"/>
    <rect x="34" y="204" width="544" height="520" rx="22" fill="#FFFDF8" stroke="#D8D1C0" stroke-width="2"/>
    <path d="M34 520 Q180 465 320 525 T578 500 L578 702 Q578 724 556 724 L56 724 Q34 724 34 702 Z" fill="#DDF1DB" opacity="0.55"/>
    <path d="M34 585 Q200 545 360 595 T578 575 L578 702 Q578 724 556 724 L56 724 Q34 724 34 702 Z" fill="#DDF2FC" opacity="0.7"/>
  `;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isT = Math.random() < 0.2;
      const jitterX = rnd(-8, 8);
      const jitterY = rnd(-7, 7);
      b += svgGlyph(isT ? tg : oth[rnd(0, 3)], 76 + c * 65 + jitterX, 244 + r * 58 + jitterY, 1.12);
    }
  }
  return sheet('River Picture Find', 'Scan left to right, top to bottom. Circle every matching picture.', '#006B60', b);
};

const lazyEight = () => {
  const d = 'C 360 250 520 240 520 330 C 520 420 360 410 306 330 C 252 250 92 240 92 330 C 92 420 252 410 306 330';
  const a = `fill="none" stroke="#ff8fab" stroke-width="6" stroke-dasharray="1 14" stroke-linecap="round"`;
  return sheet('Lazy Eight Glide', 'Start in the middle, go up and to the right. Trace 3 times with 3 colors.', '#ff6f91', `<path d="M306 330 ${d}" ${a}/><circle cx="306" cy="330" r="10" fill="#35b886"/><g transform="translate(306 620) scale(.7) translate(-306 -330)"><path d="M306 330 ${d}" ${a}/><circle cx="306" cy="330" r="10" fill="#35b886"/></g>`);
};

const zones = () => {
  const Z: [string, string, string][] = [
    ['#cfe6ff', '😴', 'Slow and Low'], ['#d4f4dd', '😊', 'Calm and Ready'],
    ['#fff1b8', '😬', 'Wiggly and Worried'], ['#ffd2d2', '😠', 'Big and Loud'],
  ];
  let b = '';
  Z.forEach((z, i) => {
    const x = 36 + (i % 2) * 280, y = 130 + Math.floor(i / 2) * 300;
    b += `<rect x="${x}" y="${y}" width="260" height="280" rx="26" fill="${z[0]}"/>${T(x + 130, y + 88, 72, z[1])}${T(x + 130, y + 130, 22, z[2])}${T(x + 20, y + 175, 14, 'What helps my body:', 'start')}<line x1="${x + 20}" y1="${y + 210}" x2="${x + 240}" y2="${y + 210}" stroke="${INK}"/><line x1="${x + 20}" y1="${y + 245}" x2="${x + 240}" y2="${y + 245}" stroke="${INK}"/>`;
  });
  return sheet('Feelings Check-In', 'Point to how your body feels. All feelings are okay.', '#35b886', b + T(306, 745, 15, 'Circle the box that matches how I feel right now.'));
};

const letterTrace = (L: string) => {
  let b = '';
  for (let r = 0; r < 8; r++) {
    const t = 130 + r * 79, base = t + 52, ch = r < 4 ? L.toUpperCase() : L.toLowerCase();
    b += `<line x1="36" y1="${t}" x2="576" y2="${t}" stroke="#9fc3d3"/><line x1="36" y1="${t + 26}" x2="576" y2="${t + 26}" stroke="#c7dbe4" stroke-dasharray="5 5"/><line x1="36" y1="${base}" x2="576" y2="${base}" stroke="#e08a8a"/>`;
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 88;
      if (i === 0) b += `<text x="${x}" y="${base}" font-size="70" text-anchor="middle" fill="${INK}">${ch}</text>`;
      else if (i < 4) b += `<text x="${x}" y="${base}" font-size="70" text-anchor="middle" fill="none" stroke="#7f98a6" stroke-width="1.6" stroke-dasharray="3 3">${ch}</text>`;
    }
  }
  return sheet(`Letter Tracing: ${L.toUpperCase()} ${L.toLowerCase()}`, 'Trace the dotted letters, then write your own on the empty spaces.', '#ff8a3d', b);
};

const ROUTINES: Record<string, [string, string][]> = {
  Morning: [['🛏️', 'Wake up'], ['🪥', 'Brush teeth'], ['👕', 'Get dressed'], ['🥣', 'Eat breakfast'], ['🎒', 'Pack bag'], ['👟', 'Shoes on']],
  Bedtime: [['🛁', 'Take a bath'], ['🪥', 'Brush teeth'], ['👚', 'Put on pajamas'], ['📖', 'Read a book'], ['💡', 'Lights out'], ['😴', 'Sleep']],
  Handwashing: [['💧', 'Wet hands'], ['🧼', 'Add soap'], ['🙌', 'Scrub 20 seconds'], ['🚿', 'Rinse'], ['🧻', 'Dry hands'], ['✅', 'All done']],
};
const routine = (k: string) => {
  let b = '';
  ROUTINES[k].forEach((s, i) => {
    const y = 125 + i * 105;
    b += `<rect x="36" y="${y}" width="540" height="90" rx="22" fill="${['#e3f2fd', '#fff4d6', '#ffe5ec', '#e0f6ee', '#ece6ff', '#ffe9d6'][i]}"/><circle cx="76" cy="${y + 45}" r="20" fill="${INK}"/>${T(76, y + 53, 22, String(i + 1), 'middle', '#fff')}${T(150, y + 60, 46, s[0])}${T(220, y + 55, 26, s[1], 'start')}<rect x="520" y="${y + 27}" width="36" height="36" rx="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
  });
  return sheet(`${k} Routine`, 'Do each step, then check the box.', '#2fb5a8', b);
};

const patterns = () => {
  const C = ['#ff6f91', '#3aa0ff', '#ffd23f', '#35b886', '#7a5cff'], P = ['AB', 'AAB', 'ABB', 'ABC'];
  let b = '';
  for (let r = 0; r < 7; r++) {
    const p = P[rnd(0, 3)], cs = shuffle(C), y = 170 + r * 85;
    let s = '';
    for (let i = 0; i < 9; i++) s += p[i % p.length];
    for (let i = 0; i < 9; i++) {
      const x = 76 + i * 58;
      b += i < 6 ? `<circle cx="${x}" cy="${y}" r="23" fill="${cs['ABC'.indexOf(s[i])]}"/>` : `<circle cx="${x}" cy="${y}" r="23" fill="none" stroke="#9aa9b3" stroke-width="2.5" stroke-dasharray="5 5"/>`;
    }
  }
  return sheet('Pattern Pals', 'Color the empty circles to continue each pattern.', '#3aa0ff', b);
};

const SOUNDS: Record<string, [string, string][]> = {
  s: [['☀️', 'sun'], ['🧦', 'sock'], ['🧼', 'soap'], ['🦭', 'seal'], ['🥪', 'sandwich'], ['⭐', 'star'], ['🐍', 'snake'], ['🥄', 'spoon']],
  r: [['🐰', 'rabbit'], ['🌈', 'rainbow'], ['💍', 'ring'], ['🚀', 'rocket'], ['🤖', 'robot'], ['🌹', 'rose'], ['🌧️', 'rain'], ['🪨', 'rock']],
  l: [['🦁', 'lion'], ['🍃', 'leaf'], ['🍋', 'lemon'], ['🪜', 'ladder'], ['🍭', 'lollipop'], ['🔒', 'lock'], ['🦎', 'lizard'], ['🐞', 'ladybug']],
  k: [['🔑', 'key'], ['🐱', 'cat'], ['🍰', 'cake'], ['🐮', 'cow'], ['🚗', 'car'], ['🪁', 'kite'], ['🌽', 'corn'], ['🐫', 'camel']],
  g: [['🐐', 'goat'], ['🍇', 'grapes'], ['🎁', 'gift'], ['🦍', 'gorilla'], ['🎸', 'guitar'], ['👻', 'ghost'], ['🍬', 'gum'], ['🎮', 'game']],
  f: [['🐟', 'fish'], ['🍴', 'fork'], ['🐸', 'frog'], ['🌸', 'flower'], ['🔥', 'fire'], ['🦶', 'foot'], ['🪶', 'feather'], ['🍟', 'fries']],
  sh: [['👟', 'shoe'], ['🚢', 'ship'], ['🐑', 'sheep'], ['🐚', 'shell'], ['🦈', 'shark'], ['👕', 'shirt'], ['🚿', 'shower'], ['🛍️', 'shopping']],
  ch: [['🪑', 'chair'], ['🧀', 'cheese'], ['🍒', 'cherry'], ['🐔', 'chicken'], ['⛓️', 'chain'], ['🍟', 'chips'], ['🐥', 'chick'], ['⛪', 'church']],
  th: [['👍', 'thumb'], ['🌡️', 'thermometer'], ['🧵', 'thread'], ['3️⃣', 'three'], ['⛈️', 'thunder'], ['💭', 'think'], ['🤲', 'thanks'], ['🦃', 'Thanksgiving']],
};
const artic = (k: string) => {
  let b = '';
  SOUNDS[k].forEach((w, i) => {
    const x = 36 + (i % 3) * 184, y = 125 + Math.floor(i / 3) * 215;
    b += `<rect x="${x}" y="${y}" width="172" height="198" rx="20" fill="#f4f0ff"/>${T(x + 86, y + 80, 62, w[0])}${T(x + 86, y + 118, 23, w[1])}`;
    for (let j = 0; j < 5; j++) b += `<circle cx="${x + 26 + j * 30}" cy="${y + 158}" r="11" fill="#fff" stroke="#7a5cff" stroke-width="2.5"/>`;
  });
  return sheet(`Sound Practice: /${k}/`, 'Initial-position word cards. Say each word, then fill one circle per try.', '#7a5cff', b.replace('</svg>', ''), true);
};

const sentenceBuilder = () => {
  const G: [string, string[]][] = [
    ['Who', ['🐶 The dog', '👧 The girl', '🐱 The cat', '🤖 The robot']],
    ['Doing', ['🏃 runs', '🦘 jumps', '🍎 eats', '😴 sleeps']],
    ['Where', ['🌳 in the park', '🛏️ on the bed', '🦁 at the zoo', '🏊 in the pool']],
  ];
  let b = '';
  G.forEach((g, c) => {
    const x = 36 + c * 188;
    b += T(x + 84, 135, 19, g[0]);
    g[1].forEach((t, i) => {
      b += `<rect x="${x}" y="${150 + i * 62}" width="170" height="52" rx="12" fill="#fff4d6" stroke="${INK}" stroke-dasharray="7 5"/>${T(x + 85, 183 + i * 62, 16, t)}`;
    });
  });
  b += T(36, 445, 17, 'Cut out the tiles. Build a sentence. Say it out loud.', 'start');
  for (let i = 0; i < 3; i++) {
    const y = 470 + i * 85;
    [0, 1, 2].forEach((c) => {
      b += `<rect x="${36 + c * 176}" y="${y}" width="160" height="60" rx="12" fill="none" stroke="#9aa9b3" stroke-width="2" stroke-dasharray="6 5"/>`;
    });
    b += T(560, y + 50, 40, '.', 'start');
  }
  return sheet('Build a Sentence', 'Pick a Who, a Doing word, and a Where.', '#7a5cff', b);
};

const DIRS: [string, string, number, string, number][] = [
  ['Circle the BIG star.', '⭐', 54, '⭐', 24],
  ['Put an X on the SMALL fish.', '🐟', 22, '🐟', 50],
  ['Circle the one on the LEFT.', '🐱', 42, '🐶', 42],
  ['Draw a box around the one on the RIGHT.', '🍎', 42, '🍌', 42],
  ['Underline the BIG heart.', '❤️', 26, '❤️', 56],
  ['Put a check on the SMALL car.', '🚗', 50, '🚗', 24],
  ['Circle the one you can eat.', '🍪', 42, '🧸', 42],
  ['Circle the BIG star, then X the SMALL star.', '⭐', 56, '⭐', 22],
];
const directions = () => {
  let b = '';
  DIRS.forEach((d, i) => {
    const y = 150 + i * 76;
    b += T(36, y + 10, 16.5, `${i + 1}. ${d[0]}`, 'start') + T(470, y + 14, d[2], d[1]) + T(550, y + 14, d[4], d[3]) + `<line x1="36" y1="${y + 34}" x2="576" y2="${y + 34}" stroke="#e3ebef"/>`;
  });
  return sheet('Listen and Do', 'A grown-up reads each direction. Do what it says.', '#3aa0ff', b);
};

function matchSheet(title: string, sub: string, color: string, L: string[], R: string[]): string {
  const R2 = shuffle(R);
  let b = '';
  L.forEach((l, i) => {
    const y = 160 + i * 98;
    b += T(90, y + 16, 52, l) + `<circle cx="170" cy="${y}" r="9" fill="${INK}"/><circle cx="420" cy="${y}" r="9" fill="${INK}"/>` + (R2[i].length > 3 ? T(450, y + 8, 22, R2[i], 'start') : T(500, y + 16, 52, R2[i]));
  });
  return sheet(title, sub, color, b);
}

const matchFeelings = () => matchSheet('Match the Feeling', 'Draw a line from each face to its feeling word.', '#ff6f91', ['😀', '😢', '😠', '😮', '😴', '😨'], ['Happy', 'Sad', 'Mad', 'Surprised', 'Sleepy', 'Scared']);
const matchIdentical = () => matchSheet('Match It Up', 'Draw a line to the one that is the same.', '#35b886', shuffle(['🐶', '🍎', '⭐', '🚗', '🌸', '🐟', '🎈', '🧸']).slice(0, 6), shuffle(['🐶', '🍎', '⭐', '🚗', '🌸', '🐟', '🎈', '🧸']).slice(0, 6));

const tokenBoard = (n: string) => {
  const count = Number(n) || 5;
  let b = `<rect x="36" y="130" width="540" height="140" rx="26" fill="#fff4d6" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>${T(306, 170, 22, 'I am working for...')}${T(306, 240, 16, '(draw or place a picture of the reward here)', 'middle', '#9aa9b3')}`;
  const rows = Math.ceil(count / 5);
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < 5; i++) {
      if (r * 5 + i >= count) break;
      b += `<circle cx="${90 + i * 108}" cy="${360 + r * 118}" r="46" fill="#fff" stroke="#ffb703" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>`;
    }
  b += T(306, 610, 16, 'Cut out the stars. Stick one in a circle for each completed step.');
  for (let i = 0; i < 5; i++) b += `<rect x="${42 + i * 108}" y="630" width="96" height="96" rx="14" fill="none" stroke="${INK}" stroke-dasharray="6 5"/>${T(90 + i * 108, 697, 56, '⭐')}`;
  return sheet(`Token Board (${count})`, 'Reinforcement is chosen with the child and caregiver.', '#ffd23f', b);
};

const firstThen = () => sheet('First / Then Board', 'Show the task first, then the choice.', '#ff8a3d', `<rect x="36" y="140" width="240" height="440" rx="28" fill="#e3f2fd"/>${T(156, 205, 44, 'FIRST')}<rect x="76" y="260" width="160" height="160" rx="18" fill="#fff" stroke="#9aa9b3" stroke-dasharray="7 6"/><path d="M286 360h40m-12 -14l14 14l-14 14" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="336" y="140" width="240" height="440" rx="28" fill="#fff4d6"/>${T(456, 205, 44, 'THEN')}<rect x="376" y="260" width="160" height="160" rx="18" fill="#fff" stroke="#9aa9b3" stroke-dasharray="7 6"/>${T(306, 640, 16, 'Draw or stick a picture in each box.')}`);

const REQUESTS: [string, string][] = [['🍪', 'cookie'], ['💦', 'water'], ['🫧', 'bubbles'], ['🧸', 'toy'], ['🎵', 'music'], ['🙋', 'help']];
const mandCards = () => {
  let b = '';
  REQUESTS.forEach((m, i) => {
    const x = 36 + (i % 2) * 282, y = 125 + Math.floor(i / 2) * 200;
    b += `<rect x="${x}" y="${y}" width="258" height="184" rx="22" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>${T(x + 129, y + 36, 19, 'I want', 'middle', '#6b7f8c')}${T(x + 129, y + 110, 64, m[0])}${T(x + 129, y + 160, 26, m[1])}`;
  });
  return sheet('I Want Cards', 'Cut out cards. Use them for requesting with speech, signs, or pointing.', '#ff6f91', b);
};

const dataSheet = () => {
  let b = `<text x="36" y="104" font-size="13" fill="${INK}">Client (initials)</text><line x1="130" y1="105" x2="300" y2="105" stroke="${INK}"/><text x="320" y="104" font-size="13" fill="${INK}">Date</text><line x1="352" y1="105" x2="456" y2="105" stroke="${INK}"/><text x="470" y="104" font-size="13" fill="${INK}">By</text><line x1="488" y1="105" x2="576" y2="105" stroke="${INK}"/>`;
  b += `<rect x="36" y="125" width="540" height="34" fill="#e3f2fd"/>${T(46, 148, 13, 'Target / goal', 'start')}`;
  for (let i = 0; i < 10; i++) b += T(260 + i * 27 + 13, 148, 12, String(i + 1));
  b += T(550, 148, 12, '%');
  for (let r = 0; r < 9; r++) {
    const y = 159 + r * 52;
    b += `<line x1="36" y1="${y + 52}" x2="576" y2="${y + 52}" stroke="#c7dbe4"/>`;
    for (let i = 0; i < 10; i++) b += `<rect x="${262 + i * 27}" y="${y + 12}" width="24" height="28" rx="4" fill="none" stroke="#9aa9b3"/>`;
  }
  b += T(36, 655, 12.5, 'Codes: I = independent   M = model   VP = verbal prompt   GP = gesture prompt   PP = physical prompt   - = incorrect', 'start') + T(36, 680, 12.5, 'Therapist records every entry. Practice scores do not show real-world ability.', 'start');
  return sheet('Trial Data Sheet', 'Clinician-completed tracking for any discipline.', '#2fb5a8', b, false);
};

const CBN_SCENES: Record<string, { label: string; keys: { num: number; name: string; hex: string }[]; art: string }> = {
  dino: {
    label: 'Friendly Dino',
    keys: [
      { num: 1, name: 'Sky Blue', hex: '#5AAFD6' },
      { num: 2, name: 'Mint Green', hex: '#91C9B5' },
      { num: 3, name: 'Honey Gold', hex: '#F6CE75' },
      { num: 4, name: 'Coral', hex: '#ECA99B' },
    ],
    art: `
      <rect x="46" y="210" width="520" height="390" rx="18" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="82" y="255" font-size="24" font-weight="900" fill="#183F3B">1</text>
      <path d="M46 510 Q306 465 566 510 L566 600 L46 600 Z" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="90" y="566" font-size="24" font-weight="900" fill="#183F3B">3</text>
      <path d="M180 515 Q175 405 275 405 Q340 405 352 330 Q358 265 420 270 Q462 275 456 318 Q450 345 406 345 Q394 445 412 515 L366 515 L366 470 L312 470 L312 515 L258 515 L258 470 L218 470 L218 515 Z" fill="#FFFFFF" stroke="#183F3B" stroke-width="3" stroke-linejoin="round"/>
      <text x="280" y="452" font-size="26" font-weight="900" fill="#183F3B">2</text>
      <ellipse cx="336" cy="426" rx="38" ry="26" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="328" y="434" font-size="22" font-weight="900" fill="#183F3B">3</text>
      <polygon points="215,405 234,370 252,405" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <polygon points="262,403 282,366 302,403" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="275" y="396" font-size="16" font-weight="900" fill="#183F3B">4</text>
      <circle cx="424" cy="300" r="5" fill="#183F3B"/>
      <path d="M420 318 Q432 326 444 316" fill="none" stroke="#183F3B" stroke-width="2.5" stroke-linecap="round"/>
    `,
  },
  boat: {
    label: 'River Sailboat',
    keys: [
      { num: 1, name: 'Sky Blue', hex: '#5AAFD6' },
      { num: 2, name: 'Mint Hill', hex: '#91C9B5' },
      { num: 3, name: 'Honey Gold', hex: '#F6CE75' },
      { num: 4, name: 'Coral Sail', hex: '#ECA99B' },
    ],
    art: `
      <rect x="46" y="210" width="520" height="390" rx="18" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="84" y="258" font-size="24" font-weight="900" fill="#183F3B">1</text>
      <circle cx="476" cy="285" r="46" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.8"/>
      <text x="468" y="294" font-size="24" font-weight="900" fill="#183F3B">3</text>
      <path d="M46 470 Q200 415 360 470 L566 470 L566 600 L46 600 Z" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.8"/>
      <text x="108" y="544" font-size="24" font-weight="900" fill="#183F3B">2</text>
      <polygon points="306,272 306,434 432,434" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <text x="342" y="400" font-size="24" font-weight="900" fill="#183F3B">4</text>
      <path d="M220 448 L442 448 L406 508 L256 508 Z" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <text x="322" y="488" font-size="24" font-weight="900" fill="#183F3B">3</text>
    `,
  },
  rocket: {
    label: 'Space Rocket',
    keys: [
      { num: 1, name: 'Deep Sky', hex: '#5AAFD6' },
      { num: 2, name: 'Mint Body', hex: '#91C9B5' },
      { num: 3, name: 'Gold Window', hex: '#F6CE75' },
      { num: 4, name: 'Coral Fins', hex: '#ECA99B' },
    ],
    art: `
      <rect x="46" y="210" width="520" height="390" rx="18" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="82" y="255" font-size="24" font-weight="900" fill="#183F3B">1</text>
      <circle cx="140" cy="330" r="42" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.8"/>
      <text x="132" y="338" font-size="22" font-weight="900" fill="#183F3B">3</text>
      <polygon points="246,438 194,515 260,492" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.8"/>
      <polygon points="366,438 418,515 352,492" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.8"/>
      <text x="214" y="492" font-size="18" font-weight="900" fill="#183F3B">4</text>
      <path d="M306 245 Q382 325 366 492 L246 492 Q230 325 306 245 Z" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <text x="298" y="460" font-size="24" font-weight="900" fill="#183F3B">2</text>
      <circle cx="306" cy="365" r="34" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.8"/>
      <text x="298" y="374" font-size="22" font-weight="900" fill="#183F3B">3</text>
    `,
  },
  butterfly: {
    label: 'Happy Butterfly',
    keys: [
      { num: 1, name: 'Sky Blue', hex: '#5AAFD6' },
      { num: 2, name: 'Mint Body', hex: '#91C9B5' },
      { num: 3, name: 'Honey Wing', hex: '#F6CE75' },
      { num: 4, name: 'Coral Wing', hex: '#ECA99B' },
    ],
    art: `
      <rect x="46" y="210" width="520" height="390" rx="18" fill="#FFFFFF" stroke="#183F3B" stroke-width="2.5"/>
      <text x="82" y="255" font-size="24" font-weight="900" fill="#183F3B">1</text>
      <ellipse cx="212" cy="355" rx="82" ry="64" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <ellipse cx="400" cy="355" rx="82" ry="64" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <text x="202" y="365" font-size="26" font-weight="900" fill="#183F3B">4</text>
      <ellipse cx="228" cy="472" rx="64" ry="52" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <ellipse cx="384" cy="472" rx="64" ry="52" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <text x="218" y="480" font-size="26" font-weight="900" fill="#183F3B">3</text>
      <rect x="288" y="305" width="36" height="196" rx="18" fill="#FFFFFF" stroke="#183F3B" stroke-width="3"/>
      <text x="298" y="410" font-size="22" font-weight="900" fill="#183F3B">2</text>
    `,
  },
};

const colorByNumber = (k: string) => {
  const sc = CBN_SCENES[k] ?? CBN_SCENES.dino;
  const keyBoxes = sc.keys
    .map((item, idx) => {
      const x = 46 + idx * 132;
      return `<rect x="${x}" y="138" width="122" height="54" rx="12" fill="#FFFFFF" stroke="#D8D1C0" stroke-width="1.5"/>
        <circle cx="${x + 26}" cy="165" r="16" fill="${item.hex}" stroke="#183F3B" stroke-width="1.8"/>
        <text x="${x + 26}" y="171" font-size="16" font-weight="900" text-anchor="middle" fill="#183F3B">${item.num}</text>
        <text x="${x + 50}" y="169" font-size="12" font-weight="800" fill="#183F3B">${esc(item.name)}</text>`;
    })
    .join('');

  const body = `${keyBoxes}${sc.art}
    <text x="306" y="642" font-size="13" font-weight="800" text-anchor="middle" fill="#4F6B66">Tip: Use crayons or markers! Match each number to its color key above.</text>`;
  return sheet(`Color by Number · ${sc.label}`, 'Match each number to the color key and bring the picture to life.', '#ECA99B', body);
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const WORKSHEETS: Worksheet[] = [
  { id: 'trace', title: 'Trace the River', emoji: '🌊', color: '#3aa0ff', minutes: 8, description: 'Dotted lines to trace from start to finish.', areas: { OT: ['Pencil Control'], PT: ['Motor Planning'] }, variants: [{ value: 'straight', label: 'Straight' }, { value: 'zigzag', label: 'Zigzag' }, { value: 'wavy', label: 'Wavy' }, { value: 'bumps', label: 'Bumps' }], generate: traceLine },
  { id: 'scis', title: 'Snip and Cut', emoji: '✂️', color: '#ff8a3d', minutes: 8, description: 'Lines and shapes for cutting practice.', areas: { OT: ['Scissor Skills', 'Fine Motor'] }, generate: scissors },
  { id: 'copy', title: 'Copy the Shapes', emoji: '🔺', color: '#ffd23f', minutes: 8, description: 'Copy circle, cross, square, X, triangle, diamond.', areas: { OT: ['Visual Motor', 'Fine Motor'], ABA: ['Copying'] }, generate: copyShapes },
  { id: 'maze', title: 'River Maze', emoji: '🧭', color: '#35b886', minutes: 6, description: 'New random maze every time.', areas: { OT: ['Visual Perception'], PT: ['Problem Solving'] }, generate: maze },
  { id: 'scan', title: 'Star Hunt', emoji: '🔎', color: '#7a5cff', minutes: 6, description: 'Visual scanning with a new grid each time.', areas: { OT: ['Visual Perception', 'Visual Skills'] }, generate: starHunt },
  { id: 'lazy', title: 'Lazy Eight Glide', emoji: '♾️', color: '#ff6f91', minutes: 5, description: 'Cross the midline with big smooth strokes.', areas: { OT: ['Bilateral Coordination'], PT: ['Coordination'] }, generate: lazyEight },
  { id: 'letter', title: 'Letter Tracing', emoji: '🔤', color: '#ff8a3d', minutes: 8, description: 'Upper and lowercase tracing with guide lines.', areas: { OT: ['Handwriting'], SLP: ['Pre-writing'] }, variants: LETTERS.map((l) => ({ value: l, label: `Letter ${l}` })), generate: letterTrace },
  { id: 'zones', title: 'Feelings Check-In', emoji: '🌈', color: '#35b886', minutes: 5, description: 'Four feeling colors with space for coping ideas.', areas: { OT: ['Regulation'], SLP: ['Social Communication'], ABA: ['Social and Emotional'] }, generate: zones },
  { id: 'sched', title: 'Visual Routine', emoji: '📋', color: '#2fb5a8', minutes: 5, description: 'Step-by-step picture routine with check boxes.', areas: { OT: ['Self-Care'], ABA: ['Daily Living'] }, variants: Object.keys(ROUTINES).map((k) => ({ value: k, label: k })), generate: routine },
  { id: 'pat', title: 'Pattern Pals', emoji: '🔵', color: '#3aa0ff', minutes: 6, description: 'AB, AAB, ABB and ABC patterns to continue.', areas: { OT: ['Visual Perception'], ABA: ['Matching and Patterns'] }, generate: patterns },
  { id: 'artic', title: 'Sound Practice Cards', emoji: '🗣️', color: '#7a5cff', minutes: 8, description: 'Word cards with 5-try tally circles.', areas: { SLP: ['Articulation'] }, variants: Object.keys(SOUNDS).map((k) => ({ value: k, label: `/${k}/ words` })), generate: artic },
  { id: 'sent', title: 'Build a Sentence', emoji: '🧱', color: '#7a5cff', minutes: 8, description: 'Cut-and-build Who / Doing / Where tiles.', areas: { SLP: ['Sentences and Syntax'] }, generate: sentenceBuilder },
  { id: 'dirs', title: 'Listen and Do', emoji: '👂', color: '#3aa0ff', minutes: 6, description: 'Size, position and two-step directions.', areas: { SLP: ['Following Directions'], ABA: ['Receptive Language'] }, generate: directions },
  { id: 'feel', title: 'Match the Feeling', emoji: '😀', color: '#ff6f91', minutes: 5, description: 'Match faces to feeling words.', areas: { SLP: ['Social Communication'], ABA: ['Social and Emotional'] }, generate: matchFeelings },
  { id: 'mand', title: 'I Want Cards', emoji: '🙋', color: '#ff6f91', minutes: 5, description: 'Cut-out request cards.', areas: { SLP: ['Requesting'], ABA: ['Requesting (Mands)'] }, generate: mandCards },
  { id: 'match', title: 'Match It Up', emoji: '🧩', color: '#35b886', minutes: 5, description: 'Identical matching with new pictures each time.', areas: { ABA: ['Matching and Patterns'] }, generate: matchIdentical },
  { id: 'tok', title: 'Token Board', emoji: '⭐', color: '#ffb703', minutes: 3, description: 'Reward box plus cut-out star tokens.', areas: { ABA: ['Reinforcement'] }, variants: [{ value: '5', label: '5 tokens' }, { value: '10', label: '10 tokens' }], generate: tokenBoard },
  { id: 'ft', title: 'First / Then Board', emoji: '➡️', color: '#ff8a3d', minutes: 3, description: 'Simple visual support for transitions.', areas: { ABA: ['Reinforcement'], OT: ['Transitions'] }, generate: firstThen },
  { id: 'data', title: 'Trial Data Sheet', emoji: '📊', color: '#2fb5a8', minutes: 0, description: '10-trial grid with prompt codes.', areas: { OT: ['Data Collection'], SLP: ['Data Collection'], ABA: ['Data Collection'] }, generate: dataSheet },
  { id: 'cbn', title: 'Color by Number', emoji: '🎨', color: '#ECA99B', minutes: 8, description: 'Illustrated Color-by-Number scenes with numbered color keys.', areas: { OT: ['Visual Motor', 'Fine Motor'], ABA: ['Matching and Patterns'] }, variants: [{ value: 'dino', label: 'Friendly Dino' }, { value: 'boat', label: 'River Sailboat' }, { value: 'rocket', label: 'Space Rocket' }, { value: 'butterfly', label: 'Happy Butterfly' }], generate: colorByNumber },
];

export function goalAreas(ws: Worksheet): string[] {
  return [...new Set(Object.values(ws.areas).flat())];
}
