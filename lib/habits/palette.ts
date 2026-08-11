export const HABIT_COLOR_PALETTE = [
  '#EF5350', // red
  '#FFA726', // orange
  '#FFEE58', // yellow
  '#66BB6A', // green
  '#26C6DA', // cyan
  '#42A5F5', // blue
  '#7E57C2', // purple
  '#EC407A', // pink
  '#8D6E63', // brown
  '#78909C', // blue grey
];

export function nextAvailableColor(usedColors: string[]): string {
  const used = new Set(usedColors.map((c) => c.toLowerCase()));
  const unused = HABIT_COLOR_PALETTE.find((c) => !used.has(c.toLowerCase()));
  if (unused) {
    return unused;
  }
  return HABIT_COLOR_PALETTE[usedColors.length % HABIT_COLOR_PALETTE.length];
}

// Blends a hex color toward white by `amount` (0 = original color, 1 = white).
// Used instead of transparency so the square stays a fully opaque color and
// never lets whatever is behind it (e.g. a neighboring square while enlarged) show through.
export function lightenColor(hex: string, amount: number): string {
  const normalized = hex.replace('#', '');
  const value = parseInt(normalized, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const mix = (channel: number) => Math.round(channel + (255 - channel) * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

// Blends a hex color toward black by `amount` (0 = original color, 1 = black).
export function darkenColor(hex: string, amount: number): string {
  const normalized = hex.replace('#', '');
  const value = parseInt(normalized, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const mix = (channel: number) => Math.round(channel * (1 - amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}
