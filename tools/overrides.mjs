// Corrections applied on top of the Open Library lookup. Open Library's first match is often a
// modern reprint, so its "first_publish_year" can be wrong; these are original publication
// years (first edition, original language). Ancient works use negative years (BCE).
// Page counts that came back as omnibus/odd editions are corrected or set to null.
import { readFileSync, writeFileSync } from 'node:fs';
const YEAR = {
  'the-stranger': 1942, 'robinson-crusoe': 1719, 'the-count-of-monte-cristo': 1844, 'crime-and-punishment': 1866, 'anna-karenina': 1878,
  'the-great-gatsby': 1925, 'a-tale-of-two-cities': 1859, 'don-quixote': 1605, 'war-and-peace': 1869, night: 1956, 'small-things-like-these': 2021,
  'the-rise-and-fall-of-the-third-reich': 1960, 'the-leopard': 1958, 'the-metamorphosis': 1915, 'white-nights': 1848, 'the-ice-dragon': 1980,
  'my-journey': 2013, 'the-crimson-moth': 2024, mistborn: 2006, candide: 1759, 'forest-of-the-hanged': 1922, 'the-brothers-karamazov': 1880,
  'journey-by-moonlight': 1937, dubliners: 1914, 'the-diary-of-a-nobody': 1892, 'trojan-odyssey': 2003, 'letters-to-a-young-poet': 1929,
  'the-iliad': -750, 'the-odyssey': -725, 'tess-of-the-d-urbervilles': 1891, 'the-communist-manifesto': 1848, 'deceits-of-time': null,
};
const PAGES = { mistborn: 541, 'the-communist-manifesto': null };
const books = JSON.parse(readFileSync('data/books.json', 'utf8'));
for (const b of books) {
  if (b.id in YEAR) b.year = YEAR[b.id];
  if (b.id in PAGES) b.pages = PAGES[b.id];
  b.yearSource = b.id in YEAR ? 'manual' : b.year ? 'openlibrary' : null;
}
writeFileSync('data/books.json', JSON.stringify(books, null, 2) + '\n');
console.log(`applied ${Object.keys(YEAR).length} year and ${Object.keys(PAGES).length} page corrections`);
