export const APPEARANCE_KEY = 'researchnest.appearance.v1';
export const DEFAULT_APPEARANCE = { color: 'forest', font: 'jakarta', size: 'standard' };
export const COLOR_THEMES = [
  { id: 'forest', name: 'Forest', hue: 155, saturation: 36, swatch: '#28634f' },
  { id: 'ocean', name: 'Ocean', hue: 215, saturation: 67, swatch: '#2462a8' },
  { id: 'violet', name: 'Violet', hue: 265, saturation: 53, swatch: '#7540b5' },
  { id: 'rose', name: 'Rose', hue: 340, saturation: 52, swatch: '#ae3560' },
  { id: 'clay', name: 'Clay', hue: 22, saturation: 55, swatch: '#a85532' },
  { id: 'graphite', name: 'Graphite', hue: 220, saturation: 12, swatch: '#4b5563' },
];
export const FONT_FAMILIES = [
  { id: 'jakarta', name: 'Plus Jakarta Sans', description: 'Clean & contemporary', value: '"Plus Jakarta Sans", sans-serif' },
  { id: 'inter', name: 'Inter', description: 'Clear & familiar', value: '"Inter", sans-serif' },
  { id: 'system', name: 'System', description: 'Your device’s native font', value: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
  { id: 'serif', name: 'Newsreader', description: 'Editorial & thoughtful', value: '"Newsreader", Georgia, serif' },
];
export const FONT_SIZES = [
  { id: 'small', name: 'Small', value: 14 },
  { id: 'standard', name: 'Standard', value: 16 },
  { id: 'large', name: 'Large', value: 18 },
  { id: 'extra-large', name: 'Extra large', value: 20 },
];
export function normalizeAppearance(value) {
  return {
    color: COLOR_THEMES.some(t => t.id === value?.color) ? value.color : DEFAULT_APPEARANCE.color,
    font: FONT_FAMILIES.some(t => t.id === value?.font) ? value.font : DEFAULT_APPEARANCE.font,
    size: FONT_SIZES.some(t => t.id === value?.size) ? value.size : DEFAULT_APPEARANCE.size,
  };
}
export function readAppearance() {
  try { return normalizeAppearance(JSON.parse(localStorage.getItem(APPEARANCE_KEY))); }
  catch { return { ...DEFAULT_APPEARANCE }; }
}
export function applyAppearance(value) {
  const prefs = normalizeAppearance(value);
  const theme = COLOR_THEMES.find(t => t.id === prefs.color);
  const font = FONT_FAMILIES.find(t => t.id === prefs.font);
  const root = document.documentElement;
  const shades = [97, 93, 85, 75, 61, 43, 29, 24, 20, 16, 10];
  const levels = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  for (const family of ['violet', 'purple', 'fuchsia']) {
    levels.forEach((level, index) => root.style.setProperty(`--color-${family}-${level}`, `hsl(${theme.hue} ${theme.saturation}% ${shades[index]}%)`));
  }
  root.style.setProperty('--color-primary', `hsl(${theme.hue} ${theme.saturation}% 29%)`);
  root.style.setProperty('--color-primary-light', `hsl(${theme.hue} ${theme.saturation}% 43%)`);
  root.style.setProperty('--color-accent', `hsl(${theme.hue} ${theme.saturation}% 75%)`);
  root.style.setProperty('--font-sans', font.value);
  root.style.setProperty('--font-serif', prefs.font === 'jakarta' ? '"Newsreader", Georgia, serif' : font.value);
  root.style.fontSize = `${FONT_SIZES.find(t => t.id === prefs.size).value}px`;
  root.dataset.appearanceColor = prefs.color;
  return prefs;
}
export function saveAppearance(value) {
  const prefs = applyAppearance(value);
  // Applying an appearance is still useful when browser storage is unavailable.
  try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(prefs)); return true; }
  catch { return false; }
}
