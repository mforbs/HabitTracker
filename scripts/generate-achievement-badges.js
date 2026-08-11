// Generator for every achievement badge SVG (see lib/habits/achievements.ts
// for the full list). Each category gets its own simple motif — a medal for
// habit streaks, a star for perfect-day streaks, a checkmark seal for total
// completions, a trophy for lifetime perfect days, and a bespoke icon per
// "special" achievement — built mostly from circles, rounded rects and soft
// curves rather than sharp polygons, so they stay simple and friendly rather
// than looking like clip art. No numbers baked in — the achievement title
// already does that job in the UI.
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '../assets/achievements');
const CX = 50;
const CY = 65;
const R = 25; // shared "badge" radius baseline that ornamentation is sized off

function n(x) {
  return Math.round(x * 100) / 100;
}

function darken(hex, amount) {
  const v = parseInt(hex.replace('#', ''), 16);
  const r = (v >> 16) & 255;
  const g = (v >> 8) & 255;
  const b = v & 255;
  const mix = (c) => Math.round(c * (1 - amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

function lighten(hex, amount) {
  const v = parseInt(hex.replace('#', ''), 16);
  const r = (v >> 16) & 255;
  const g = (v >> 8) & 255;
  const b = v & 255;
  const mix = (c) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function pointsStr(points) {
  return points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
}

function starPoints(cx, cy, outerR, innerR, spikes) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(polar(cx, cy, r, (360 / (spikes * 2)) * i));
  }
  return pointsStr(pts);
}

function diamondPoints(cx, cy, size) {
  return pointsStr([
    [cx, cy - size],
    [cx + size * 0.7, cy],
    [cx, cy + size],
    [cx - size * 0.7, cy],
  ]);
}

function circle(cx, cy, r, fill, extra = '') {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" ${extra} />`;
}

function ring(cx, cy, r, color, opacity, w = 1.6) {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${n(opacity)}" />`;
}

function ringsStack(cx, cy, startR, count, color) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const r = startR - i * 6;
    if (r <= 6) break;
    out += `${ring(cx, cy, r, color, 0.5 - i * 0.1)}\n      `;
  }
  return out;
}

// a thick rounded-cap line reading as a soft ray instead of a sharp spike
function softRay(cx, cy, innerR, outerR, angle, color, width, opacity) {
  const [ix, iy] = polar(cx, cy, innerR, angle);
  const [ox, oy] = polar(cx, cy, outerR, angle);
  return `<line x1="${n(ix)}" y1="${n(iy)}" x2="${n(ox)}" y2="${n(oy)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${n(opacity)}" />`;
}

function raysSoft(cx, cy, baseR, count, color, len = 13, width = 3.2, opacity = 0.55) {
  if (!count) return '';
  let out = '';
  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i;
    out += `${softRay(cx, cy, baseR + 2, baseR + 2 + len, angle, color, width, opacity)}\n      `;
  }
  return out;
}

function gemDots(cx, cy, radius, count, color, size = 2.6, startAngle = 0) {
  if (!count) return '';
  let out = '';
  for (let i = 0; i < count; i++) {
    const angle = startAngle + (360 / count) * i;
    const [gx, gy] = polar(cx, cy, radius, angle);
    out += `${circle(gx, gy, size, color)}\n      `;
  }
  return out;
}

// small rounded-cross sparkles — softer than a pointed 4-star polygon
function sparkleDots(cx, cy, radius, count, color, size = 2.4) {
  if (!count) return '';
  let out = '';
  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i + 360 / count / 2;
    const [sx, sy] = polar(cx, cy, radius, angle);
    out += `<g stroke="${color}" stroke-width="1.8" stroke-linecap="round">
        <line x1="${n(sx - size)}" y1="${n(sy)}" x2="${n(sx + size)}" y2="${n(sy)}" />
        <line x1="${n(sx)}" y1="${n(sy - size)}" x2="${n(sx)}" y2="${n(sy + size)}" />
      </g>\n      `;
  }
  return out;
}

// rounded ribbon tabs instead of the old notched-polygon ribbon
function ribbonTabs(cx, cy, baseR, color) {
  const y = cy + baseR - 4;
  return `<rect x="${cx - 20}" y="${y}" width="10" height="24" rx="5" fill="${color}" transform="rotate(-16 ${cx - 15} ${y + 12})" />
      <rect x="${cx + 10}" y="${y}" width="10" height="24" rx="5" fill="${color}" transform="rotate(16 ${cx + 15} ${y + 12})" />`;
}

// a simple tiara (rounded band + three pearls) standing in for a crown —
// reads the same as "royalty/top tier" without the jagged zigzag
function tiara(cx, cy, baseR, bandColor, pearlColor) {
  const y = cy - baseR - 10;
  return `<rect x="${cx - 15}" y="${y}" width="30" height="7" rx="3.5" fill="${bandColor}" />
      ${circle(cx - 9, y - 4, 3.6, pearlColor)}
      ${circle(cx, y - 7, 4.6, pearlColor)}
      ${circle(cx + 9, y - 4, 3.6, pearlColor)}`;
}

function svgWrap(inner) {
  return `<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">
  <g>
    ${inner}
  </g>
</svg>
`;
}

// --- Habit streaks: medal + ribbon ---

const MEDAL_COLORS = {
  'streak-1': '#EF5350',
  'streak-3': '#FB8C4A',
  'streak-7': '#FDD835',
  'streak-14': '#66BB6A',
  'streak-21': '#26C6DA',
  'streak-30': '#42A5F5',
  'streak-60': '#7E57C2',
  'streak-100': '#EC407A',
  'streak-365': '#FFB300',
};

const MEDAL_TIERS = [
  { id: 'streak-1', rings: 0, gems: 0, rays: 0, sparkles: 0, tiara: false },
  { id: 'streak-3', rings: 1, gems: 0, rays: 0, sparkles: 0, tiara: false },
  { id: 'streak-7', rings: 1, gems: 0, rays: 0, sparkles: 2, tiara: false },
  { id: 'streak-14', rings: 1, gems: 2, rays: 0, sparkles: 3, tiara: false },
  { id: 'streak-21', rings: 2, gems: 3, rays: 0, sparkles: 4, tiara: false },
  { id: 'streak-30', rings: 2, gems: 3, rays: 8, sparkles: 4, tiara: false },
  { id: 'streak-60', rings: 2, gems: 4, rays: 10, sparkles: 5, tiara: false },
  { id: 'streak-100', rings: 3, gems: 5, rays: 12, sparkles: 5, tiara: false },
  { id: 'streak-365', rings: 3, gems: 5, rays: 14, sparkles: 6, tiara: true },
];

function buildMedal(tier) {
  const color = MEDAL_COLORS[tier.id];
  const accent = darken(color, 0.35);
  return svgWrap(`
    ${raysSoft(CX, CY, R, tier.rays, lighten(color, 0.35))}
    ${ribbonTabs(CX, CY, R, accent)}
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="${color}" stroke="${accent}" stroke-width="3" />
    ${ringsStack(CX, CY, R - 6, tier.rings, '#FFFFFF')}
    ${gemDots(CX, CY, R + 4, tier.gems, '#FFFFFF')}
    ${sparkleDots(CX, CY, R + 13, tier.sparkles, lighten(color, 0.25))}
    ${tier.tiara ? tiara(CX, CY, R, '#FFD700', '#EF5350') : ''}
  `);
}

// --- Perfect day streaks: star ---

const STAR_OUTER = 29;
const STAR_INNER = 15; // rounder ratio than a classic sharp star

const STAR_COLORS = {
  'perfect-streak-1': '#4DB6AC',
  'perfect-streak-3': '#29B6F6',
  'perfect-streak-7': '#5C6BC0',
  'perfect-streak-14': '#26A69A',
  'perfect-streak-30': '#42A5F5',
  'perfect-streak-60': '#7E57C2',
  'perfect-streak-100': '#EC407A',
  'perfect-streak-180': '#FF7043',
  'perfect-streak-365': '#FFD700',
};

const STAR_TIERS = [
  { id: 'perfect-streak-1', rings: 0, gems: 0, rays: 0, sparkles: 0, doubleStar: false, tiara: false },
  { id: 'perfect-streak-3', rings: 1, gems: 0, rays: 0, sparkles: 0, doubleStar: false, tiara: false },
  { id: 'perfect-streak-7', rings: 1, gems: 0, rays: 0, sparkles: 3, doubleStar: false, tiara: false },
  { id: 'perfect-streak-14', rings: 1, gems: 2, rays: 0, sparkles: 4, doubleStar: false, tiara: false },
  { id: 'perfect-streak-30', rings: 2, gems: 3, rays: 8, sparkles: 4, doubleStar: false, tiara: false },
  { id: 'perfect-streak-60', rings: 2, gems: 4, rays: 10, sparkles: 5, doubleStar: false, tiara: false },
  { id: 'perfect-streak-100', rings: 2, gems: 5, rays: 12, sparkles: 5, doubleStar: true, tiara: false },
  { id: 'perfect-streak-180', rings: 3, gems: 5, rays: 14, sparkles: 6, doubleStar: true, tiara: false },
  { id: 'perfect-streak-365', rings: 3, gems: 5, rays: 16, sparkles: 6, doubleStar: true, tiara: true },
];

function buildStar(tier) {
  const color = STAR_COLORS[tier.id];
  const accent = darken(color, 0.35);
  const outline = tier.doubleStar
    ? `<polygon points="${starPoints(CX, CY, STAR_OUTER + 6, STAR_INNER + 4, 5)}" fill="none" stroke="${lighten(color, 0.2)}" stroke-width="1.6" stroke-linejoin="round" opacity="0.5" />`
    : '';
  return svgWrap(`
    ${raysSoft(CX, CY, STAR_OUTER, tier.rays, lighten(color, 0.35))}
    ${outline}
    <polygon points="${starPoints(CX, CY, STAR_OUTER, STAR_INNER, 5)}" fill="${color}" stroke="${accent}" stroke-width="3" stroke-linejoin="round" />
    ${ringsStack(CX, CY, STAR_INNER - 1, tier.rings, '#FFFFFF')}
    ${gemDots(CX, CY, STAR_OUTER - 4, tier.gems, '#FFFFFF')}
    ${sparkleDots(CX, CY, STAR_OUTER + 12, tier.sparkles, lighten(color, 0.25))}
    ${tier.tiara ? tiara(CX, CY, STAR_OUTER, '#FFD700', '#EF5350') : ''}
  `);
}

// --- Total completions: checkmark seal ---

const TOTAL_COLORS = {
  'total-1': '#B0BEC5',
  'total-10': '#80CBC4',
  'total-25': '#4FC3F7',
  'total-50': '#7986CB',
  'total-100': '#9575CD',
  'total-250': '#BA68C8',
  'total-500': '#F06292',
  'total-1000': '#FF8A65',
  'total-5000': '#FFD700',
};

const TOTAL_TIERS = [
  { id: 'total-1', rings: 0, gems: 0, rays: 0, sparkles: 0 },
  { id: 'total-10', rings: 1, gems: 0, rays: 0, sparkles: 0 },
  { id: 'total-25', rings: 1, gems: 0, rays: 0, sparkles: 3 },
  { id: 'total-50', rings: 1, gems: 2, rays: 0, sparkles: 3 },
  { id: 'total-100', rings: 2, gems: 2, rays: 8, sparkles: 4 },
  { id: 'total-250', rings: 2, gems: 3, rays: 10, sparkles: 4 },
  { id: 'total-500', rings: 2, gems: 4, rays: 12, sparkles: 5 },
  { id: 'total-1000', rings: 3, gems: 4, rays: 14, sparkles: 5 },
  { id: 'total-5000', rings: 3, gems: 6, rays: 18, sparkles: 6 },
];

function checkmark(cx, cy, r, color) {
  return `<path d="M ${n(cx - r * 0.42)} ${n(cy + r * 0.02)} L ${n(cx - r * 0.08)} ${n(cy + r * 0.38)} L ${n(cx + r * 0.48)} ${n(cy - r * 0.32)}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />`;
}

function buildTotal(tier) {
  const color = TOTAL_COLORS[tier.id];
  const accent = darken(color, 0.35);
  return svgWrap(`
    ${raysSoft(CX, CY, R, tier.rays, lighten(color, 0.35))}
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="${color}" stroke="${accent}" stroke-width="3" />
    ${ringsStack(CX, CY, R - 6, tier.rings, '#FFFFFF')}
    ${checkmark(CX, CY, R, '#FFFFFF')}
    ${gemDots(CX, CY, R + 9, tier.gems, '#FFFFFF')}
    ${sparkleDots(CX, CY, R + 15, tier.sparkles, lighten(color, 0.25))}
  `);
}

// --- Perfect days (lifetime total): trophy ---

const PERFECT_DAYS_COLORS = {
  'perfect-days-1': '#A5D6A7',
  'perfect-days-7': '#4DD0E1',
  'perfect-days-30': '#64B5F6',
  'perfect-days-100': '#BA68C8',
  'perfect-days-365': '#FFD700',
};

const PERFECT_DAYS_TIERS = [
  { id: 'perfect-days-1', sparkles: 0, rays: 0, gems: 0, tiara: false },
  { id: 'perfect-days-7', sparkles: 2, rays: 0, gems: 0, tiara: false },
  { id: 'perfect-days-30', sparkles: 3, rays: 0, gems: 2, tiara: false },
  { id: 'perfect-days-100', sparkles: 4, rays: 10, gems: 3, tiara: false },
  { id: 'perfect-days-365', sparkles: 5, rays: 14, gems: 4, tiara: true },
];

function trophy(cx, cy, color, accent) {
  const bowlTop = cy - 20;
  const bowlBottom = cy - 2;
  return `<path d="M ${cx - 15} ${bowlTop} Q ${cx - 15} ${bowlBottom + 4} ${cx} ${bowlBottom + 4} Q ${cx + 15} ${bowlBottom + 4} ${cx + 15} ${bowlTop} Z" fill="${color}" stroke="${accent}" stroke-width="2.4" />
      <circle cx="${cx - 19}" cy="${bowlTop + 5}" r="6" fill="none" stroke="${color}" stroke-width="3.4" />
      <circle cx="${cx + 19}" cy="${bowlTop + 5}" r="6" fill="none" stroke="${color}" stroke-width="3.4" />
      <rect x="${cx - 3}" y="${bowlBottom + 4}" width="6" height="9" fill="${color}" />
      <rect x="${cx - 15}" y="${bowlBottom + 13}" width="30" height="8" rx="4" fill="${accent}" />`;
}

function buildPerfectDays(tier) {
  const color = PERFECT_DAYS_COLORS[tier.id];
  const accent = darken(color, 0.35);
  return svgWrap(`
    ${raysSoft(CX, CY - 4, R, tier.rays, lighten(color, 0.35))}
    ${trophy(CX, CY, color, accent)}
    ${gemDots(CX, CY - 10, 15, tier.gems, '#FFFFFF')}
    ${sparkleDots(CX, CY - 4, R + 11, tier.sparkles, lighten(color, 0.25))}
    ${tier.tiara ? tiara(CX, CY - 4, R, '#FFD700', '#EF5350') : ''}
  `);
}

// --- Special achievements: one bespoke icon each ---

function bed(cx, cy, color, accent) {
  return `<rect x="${cx - 20}" y="${cy - 2}" width="40" height="15" rx="5" fill="${color}" stroke="${accent}" stroke-width="2" />
      <rect x="${cx - 20}" y="${cy - 11}" width="15" height="11" rx="4" fill="${accent}" />
      <line x1="${cx - 23}" y1="${cy + 13}" x2="${cx - 23}" y2="${cy + 19}" stroke="${accent}" stroke-width="3" stroke-linecap="round" />
      <line x1="${cx + 23}" y1="${cy + 13}" x2="${cx + 23}" y2="${cy + 19}" stroke="${accent}" stroke-width="3" stroke-linecap="round" />
      ${circle(cx + 15, cy - 15, 2.2, accent)}
      ${circle(cx + 21, cy - 21, 3, accent)}
      ${circle(cx + 28, cy - 28, 3.6, accent)}`;
}

function lightningBolt(cx, cy, color, accent) {
  return `<polygon points="${pointsStr([
    [cx + 4, cy - 22],
    [cx - 9, cy + 2],
    [cx - 1, cy + 2],
    [cx - 6, cy + 22],
    [cx + 11, cy - 4],
    [cx + 2, cy - 4],
  ])}" fill="${color}" stroke="${accent}" stroke-width="1.5" stroke-linejoin="round" />`;
}

function camel(cx, cy, color, accent) {
  return `<path d="M ${cx - 22} ${cy + 14} Q ${cx - 22} ${cy - 6} ${cx - 12} ${cy - 6} Q ${cx - 10} ${cy - 18} ${cx - 2} ${cy - 8} Q ${cx + 2} ${cy - 18} ${cx + 10} ${cy - 6} Q ${cx + 20} ${cy - 6} ${cx + 20} ${cy + 14} Z" fill="${color}" stroke="${accent}" stroke-width="2" stroke-linejoin="round" />
      <line x1="${cx - 13}" y1="${cy + 14}" x2="${cx - 13}" y2="${cy + 20}" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" />
      <line x1="${cx + 13}" y1="${cy + 14}" x2="${cx + 13}" y2="${cy + 20}" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" />`;
}

function heart(cx, cy, color) {
  const size = 15;
  return `<path d="M ${cx} ${cy + size * 0.7} C ${cx - size * 1.3} ${cy - size * 0.4} ${cx - size * 0.5} ${cy - size * 1.2} ${cx} ${cy - size * 0.4} C ${cx + size * 0.5} ${cy - size * 1.2} ${cx + size * 1.3} ${cy - size * 0.4} ${cx} ${cy + size * 0.7} Z" fill="${color}" />`;
}

function partyPopper(cx, cy, color, accent) {
  return `<polygon points="${pointsStr([
    [cx - 4, cy + 18],
    [cx + 11, cy + 18],
    [cx + 2, cy - 10],
  ])}" fill="${color}" stroke="${accent}" stroke-width="1.5" stroke-linejoin="round" />
      ${gemDots(cx - 1, cy - 12, 17, 6, accent, 2.2)}`;
}

function checklistShield(cx, cy, color, accent) {
  return `<path d="M ${cx - 16} ${cy - 18} Q ${cx} ${cy - 25} ${cx + 16} ${cy - 18} L ${cx + 16} ${cy + 5} Q ${cx + 16} ${cy + 19} ${cx} ${cy + 25} Q ${cx - 16} ${cy + 19} ${cx - 16} ${cy + 5} Z" fill="${color}" stroke="${accent}" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M ${cx - 7} ${cy} L ${cx - 1} ${cy + 7} L ${cx + 9} ${cy - 8}" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />`;
}

function sunShape(cx, cy, r, rayCount, color) {
  let out = '';
  for (let i = 0; i < rayCount; i++) {
    const angle = (360 / rayCount) * i;
    out += `${softRay(cx, cy, r + 3, r + 11, angle, color, 3.4, 0.9)}\n      `;
  }
  return `${out}${circle(cx, cy, r, color)}`;
}

function dumbbell(cx, cy, color) {
  return `<rect x="${cx - 16}" y="${cy - 4}" width="32" height="8" rx="4" fill="${color}" />
      <rect x="${cx - 23}" y="${cy - 11}" width="9" height="22" rx="4" fill="${color}" />
      <rect x="${cx + 14}" y="${cy - 11}" width="9" height="22" rx="4" fill="${color}" />`;
}

function sprout(cx, cy, color, accent) {
  return `<line x1="${cx}" y1="${cy + 16}" x2="${cx}" y2="${cy - 6}" stroke="${accent}" stroke-width="3.4" stroke-linecap="round" />
      <path d="M ${cx} ${cy - 4} Q ${cx - 17} ${cy - 6} ${cx - 15} ${cy - 21} Q ${cx + 2} ${cy - 19} ${cx} ${cy - 4} Z" fill="${color}" />
      <path d="M ${cx} ${cy - 2} Q ${cx + 17} ${cy - 4} ${cx + 15} ${cy - 19} Q ${cx - 2} ${cy - 17} ${cx} ${cy - 2} Z" fill="${color}" />`;
}

function beachSun(cx, cy, color, accent) {
  return `${sunShape(cx, cy - 6, 13, 8, color)}
      <path d="M ${cx - 22} ${cy + 20} Q ${cx} ${cy + 10} ${cx + 22} ${cy + 20}" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" />`;
}

function pumpkin(cx, cy, color, accent) {
  return `<path d="M ${cx - 16} ${cy} Q ${cx - 16} ${cy + 18} ${cx} ${cy + 18} Q ${cx + 16} ${cy + 18} ${cx + 16} ${cy} Q ${cx + 16} ${cy - 14} ${cx} ${cy - 14} Q ${cx - 16} ${cy - 14} ${cx - 16} ${cy} Z" fill="${color}" stroke="${accent}" stroke-width="2" />
      <line x1="${cx - 8}" y1="${cy - 13}" x2="${cx - 8}" y2="${cy + 17}" stroke="${accent}" stroke-width="1.6" opacity="0.45" />
      <line x1="${cx + 8}" y1="${cy - 13}" x2="${cx + 8}" y2="${cy + 17}" stroke="${accent}" stroke-width="1.6" opacity="0.45" />
      <rect x="${cx - 2}" y="${cy - 22}" width="4" height="9" rx="2" fill="${accent}" />`;
}

function giftBox(cx, cy, color, accent) {
  return `<rect x="${cx - 16}" y="${cy - 4}" width="32" height="24" rx="3" fill="${color}" stroke="${accent}" stroke-width="2" />
      <rect x="${cx - 16}" y="${cy - 12}" width="32" height="10" rx="3" fill="${accent}" />
      <rect x="${cx - 3}" y="${cy - 12}" width="6" height="32" fill="#FFFFFF" opacity="0.85" />`;
}

function firework(cx, cy, color) {
  let out = '';
  for (let i = 0; i < 8; i++) {
    const angle = (360 / 8) * i;
    const [ox, oy] = polar(cx, cy, 17, angle);
    const [dx, dy] = polar(cx, cy, 21, angle);
    out += `<line x1="${cx}" y1="${cy}" x2="${n(ox)}" y2="${n(oy)}" stroke="${color}" stroke-width="2.6" stroke-linecap="round" />
      ${circle(dx, dy, 2, color)}\n      `;
  }
  return out;
}

function candyCorn(cx, cy) {
  return `<polygon points="${pointsStr([
    [cx - 13, cy + 17],
    [cx + 13, cy + 17],
    [cx, cy - 19],
  ])}" fill="#FFA726" stroke="${darken('#FFA726', 0.3)}" stroke-width="1.5" stroke-linejoin="round" />
      <polygon points="${pointsStr([
        [cx - 10, cy + 6],
        [cx + 10, cy + 6],
        [cx + 5, cy - 7],
        [cx - 5, cy - 7],
      ])}" fill="#FFEE58" />
      <polygon points="${pointsStr([
        [cx - 13, cy + 17],
        [cx + 13, cy + 17],
        [cx + 10, cy + 6],
        [cx - 10, cy + 6],
      ])}" fill="#FFFFFF" />`;
}

function birdSilhouette(cx, cy, color, accent) {
  return `<circle cx="${cx - 2}" cy="${cy}" r="13" fill="${color}" />
      <circle cx="${cx + 11}" cy="${cy - 9}" r="7.5" fill="${color}" />
      <polygon points="${pointsStr([
        [cx + 17, cy - 9],
        [cx + 25, cy - 7],
        [cx + 17, cy - 4],
      ])}" fill="${accent}" />
      <path d="M ${cx - 15} ${cy + 2} Q ${cx - 23} ${cy - 2} ${cx - 16} ${cy - 11}" fill="${color}" />
      ${circle(cx + 13, cy - 11, 1.7, '#000000')}`;
}

function owlSilhouette(cx, cy, color, accent) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="17" ry="19" fill="${color}" />
      ${circle(cx - 7, cy - 4, 6.4, '#FFFFFF')}
      ${circle(cx + 7, cy - 4, 6.4, '#FFFFFF')}
      ${circle(cx - 7, cy - 4, 2.8, accent)}
      ${circle(cx + 7, cy - 4, 2.8, accent)}
      <polygon points="${pointsStr([
        [cx - 3, cy + 3],
        [cx + 3, cy + 3],
        [cx, cy + 9],
      ])}" fill="#FFA726" />`;
}

function comebackArrow(cx, cy, color) {
  return `<path d="M ${cx - 15} ${cy} A 15 15 0 1 1 ${cx - 15} ${cy + 2}" fill="none" stroke="${color}" stroke-width="4.6" stroke-linecap="round" />
      <polygon points="${pointsStr([
        [cx - 15, cy - 10],
        [cx - 6, cy - 10],
        [cx - 15, cy - 19],
      ])}" fill="${color}" stroke-linejoin="round" />`;
}

function collectorSquares(cx, cy) {
  return `<rect x="${cx - 20}" y="${cy - 6}" width="17" height="17" rx="4" fill="#EF5350" transform="rotate(-8 ${cx - 11.5} ${cy + 2.5})" />
      <rect x="${cx - 8.5}" y="${cy - 11}" width="17" height="17" rx="4" fill="#42A5F5" />
      <rect x="${cx + 3}" y="${cy - 6}" width="17" height="17" rx="4" fill="#66BB6A" transform="rotate(8 ${cx + 11.5} ${cy + 2.5})" />`;
}

function perfectYearBadge(cx, cy, color, accent) {
  return `${ring(cx, cy, R, color, 0.9, 4)}
      ${gemDots(cx, cy, R, 10, lighten(color, 0.3), 2.2)}
      <polygon points="${diamondPoints(cx, cy, 10)}" fill="${color}" stroke="${accent}" stroke-width="2" stroke-linejoin="round" />
      ${tiara(cx, cy, R, accent, '#FFFFFF')}`;
}

const SPECIAL_COLORS = {
  'perfect-monday': '#90A4AE',
  'perfect-tuesday': '#FFB74D',
  'perfect-wednesday': '#C9A063',
  'perfect-thursday': '#EF5350',
  'perfect-friday': '#AB47BC',
  'perfect-saturday': '#42A5F5',
  'perfect-sunday': '#FFCA28',
  'weekend-warrior': '#546E7A',
  'fresh-start': '#66BB6A',
  'summer-lovin': '#26C6DA',
  'spooky-season': '#FB8C00',
  'holiday-cheer': '#43A047',
  'new-years-resolution': '#FFD54F',
  'halloween-treat': '#FFA726',
  'early-bird': '#4FC3F7',
  'night-owl': '#5C6BC0',
  'comeback-kid': '#66BB6A',
  'habit-collector': '#7E57C2',
  'perfect-year': '#FFD700',
};

const SPECIAL_ICONS = {
  'perfect-monday': bed,
  'perfect-tuesday': lightningBolt,
  'perfect-wednesday': camel,
  'perfect-thursday': (cx, cy, color) => heart(cx, cy, color),
  'perfect-friday': partyPopper,
  'perfect-saturday': checklistShield,
  'perfect-sunday': (cx, cy, color) => sunShape(cx, cy, 16, 8, color),
  'weekend-warrior': (cx, cy, color) => dumbbell(cx, cy, color),
  'fresh-start': sprout,
  'summer-lovin': beachSun,
  'spooky-season': pumpkin,
  'holiday-cheer': giftBox,
  'new-years-resolution': (cx, cy, color) => firework(cx, cy, color),
  'halloween-treat': (cx, cy) => candyCorn(cx, cy),
  'early-bird': birdSilhouette,
  'night-owl': owlSilhouette,
  'comeback-kid': (cx, cy, color) => comebackArrow(cx, cy, color),
  'habit-collector': (cx, cy) => collectorSquares(cx, cy),
  'perfect-year': perfectYearBadge,
};

function buildSpecial(id) {
  const color = SPECIAL_COLORS[id];
  const accent = darken(color, 0.35);
  const icon = SPECIAL_ICONS[id](CX, CY, color, accent);
  return svgWrap(icon);
}

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

function write(id, svg) {
  fs.writeFileSync(path.join(OUT_DIR, `${id}.svg`), svg);
  console.log(`Wrote ${id}.svg`);
}

MEDAL_TIERS.forEach((tier) => write(tier.id, buildMedal(tier)));
STAR_TIERS.forEach((tier) => write(tier.id, buildStar(tier)));
TOTAL_TIERS.forEach((tier) => write(tier.id, buildTotal(tier)));
PERFECT_DAYS_TIERS.forEach((tier) => write(tier.id, buildPerfectDays(tier)));
Object.keys(SPECIAL_ICONS).forEach((id) => write(id, buildSpecial(id)));
