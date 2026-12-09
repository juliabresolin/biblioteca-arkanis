/*
  Reading settings of the reader page. Shared by ReadingSettings.astro (buttons),
  the inline script that applies them before the first paint, and src/scripts/reader.ts.
  Stored in localStorage under STORAGE_KEY.
*/
export const STORAGE_KEY = 'ba:reader';
export const PROGRESS_KEY = 'ba:progress';

export const SIZE_MIN = 17;
export const SIZE_MAX = 29;
export const SIZE_DEFAULT = 21;

export const PAPERS = [
  { key: 'pergaminho', label: 'Pergaminho', swatch: '#F3E6C4', swatchBorder: '#000' },
  { key: 'claro', label: 'Claro', swatch: '#FBFAF7', swatchBorder: '#000' },
  { key: 'noite', label: 'Noite', swatch: '#1C1726', swatchBorder: '#000' },
  { key: 'contraste', label: 'Alto contraste', swatch: '#000000', swatchBorder: '#FFF' },
] as const;

export const READING_FONTS = [
  { key: 'serif', label: 'Serifada' },
  { key: 'legivel', label: 'Legível' },
] as const;

export const LEADINGS = [
  { key: 'compacto', label: 'Compacto' },
  { key: 'normal', label: 'Normal' },
  { key: 'amplo', label: 'Amplo' },
] as const;

export interface ReadingSettings {
  size: number;
  paper: (typeof PAPERS)[number]['key'];
  font: (typeof READING_FONTS)[number]['key'];
  leading: (typeof LEADINGS)[number]['key'];
}

export const DEFAULT_SETTINGS: ReadingSettings = {
  size: SIZE_DEFAULT,
  paper: 'pergaminho',
  font: 'serif',
  leading: 'normal',
};

/** Reads saved settings, ignoring anything invalid. */
export function loadSettings(): ReadingSettings {
  const settings = { ...DEFAULT_SETTINGS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (typeof saved.size === 'number' && saved.size >= SIZE_MIN && saved.size <= SIZE_MAX) {
      settings.size = saved.size;
    }
    if (PAPERS.some((p) => p.key === saved.paper)) settings.paper = saved.paper;
    if (READING_FONTS.some((f) => f.key === saved.font)) settings.font = saved.font;
    if (LEADINGS.some((l) => l.key === saved.leading)) settings.leading = saved.leading;
  } catch {
    // Storage unavailable or corrupt: use the defaults.
  }
  return settings;
}

export function saveSettings(settings: ReadingSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage unavailable: settings last until the page closes.
  }
}
