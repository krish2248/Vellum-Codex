import raw from '../../data/books.json';

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  country: string | null;
  year: number | null;
  pages: number | null;
  isbn: string | null;
  olKey: string | null;
  coverId: number | null;
  color: string | null;
  status: string;
  favourite: boolean;
  rating: number | null;
  dateRead: string | null;
  notes: string;
  quotes: string[];
  affiliateUrl?: string;
}
export const books = raw as Book[];
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (p: string) => `${BASE}/${p.replace(/^\//, '')}`;
export const cover = (b: Book, size: 'S' | 'M' | 'L' = 'M') => (b.coverId ? `https://covers.openlibrary.org/b/id/${b.coverId}-${size}.jpg` : null);
export const yearLabel = (y: number | null) => (y === null ? 'unknown' : y < 0 ? `c. ${-y} BCE` : String(y));

/** Readable text colour on top of a spine colour. */
const LIGHT = '#f6ecd6';
const DARK = '#1d140c';
const rgb = (hex: string) => [0, 1, 2].map((i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16));
const lum = (c: number[]) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const hex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** Spine colours with WCAG AA text contrast (4.5:1): picks the better of light/dark ink and, if
 *  neither is enough, darkens or lightens the cover colour just until it is. */
export function spineColors(color: string | null): { c: string; ink: string } {
  let c = rgb(color ?? '#5a4632');
  const L = rgb(LIGHT);
  const D = rgb(DARK);
  const useDark = contrast(c, D) > contrast(c, L);
  const target = useDark ? [255, 255, 255] : [0, 0, 0];
  for (let i = 0; i < 20 && contrast(c, useDark ? D : L) < 4.5; i++) c = c.map((v, k) => v + (target[k] - v) * 0.08);
  return { c: hex(c), ink: useDark ? DARK : LIGHT };
}

export function ink(hexColor: string | null): string {
  return spineColors(hexColor).ink;
}

/** Deterministic fallback colour for books without a cover. */
export function fallbackColor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const palette = ['#6b2d2d', '#2d4a6b', '#3d5a3a', '#6b5a2d', '#4a2d6b', '#2d5f5f', '#7a3e1d', '#3a3a5a'];
  return palette[h % palette.length];
}

export const genres = [...new Set(books.map((b) => b.genre))].sort();
