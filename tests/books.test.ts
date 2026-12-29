import { describe, expect, it } from 'vitest';
import { books, cover, spineColors, yearLabel } from '../src/lib/books';

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe('book data', () => {
  it('has unique, URL-safe ids', () => {
    expect(new Set(books.map((b) => b.id)).size).toBe(books.length);
    expect(books.filter((b) => !/^[a-z0-9-]+$/.test(b.id)).map((b) => b.id)).toEqual([]);
  });
  it('has a title, author and genre for every book', () => {
    expect(books.filter((b) => !b.title || !b.author || !b.genre).map((b) => b.id)).toEqual([]);
  });
  it('has no publication year in the future', () => {
    expect(books.filter((b) => b.year !== null && b.year > new Date().getFullYear()).map((b) => b.id)).toEqual([]);
  });
});

describe('book helpers', () => {
  it('labels ancient and unknown years', () => {
    expect(yearLabel(-750)).toBe('c. 750 BCE');
    expect(yearLabel(null)).toBe('unknown');
    expect(yearLabel(1984)).toBe('1984');
  });
  it('has no cover link without a cover id', () => {
    expect(cover({ ...books[0], coverId: null })).toBeNull();
  });
  it('keeps spine text readable on every spine (WCAG AA)', () => {
    for (const color of [null, '#808080', '#ffffff', '#000000', ...books.map((b) => b.color)]) {
      const { c, ink } = spineColors(color);
      const [hi, lo] = [lum(c), lum(ink)].sort((a, b) => b - a);
      expect((hi + 0.05) / (lo + 0.05), String(color)).toBeGreaterThanOrEqual(4.45);
    }
  });
});
