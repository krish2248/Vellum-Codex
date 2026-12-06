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
export function ink(hex: string | null): string {
  if (!hex) return '#f6ecd6';
  const n = parseInt(hex.slice(1), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.6 ? '#1d140c' : '#f6ecd6';
}

/** Deterministic fallback colour for books without a cover. */
export function fallbackColor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const palette = ['#6b2d2d', '#2d4a6b', '#3d5a3a', '#6b5a2d', '#4a2d6b', '#2d5f5f', '#7a3e1d', '#3a3a5a'];
  return palette[h % palette.length];
}

export const genres = [...new Set(books.map((b) => b.genre))].sort();
