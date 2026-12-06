// One-off enrichment: looks every book up on Open Library (title + author only) and records
// ISBN, first publication year, median page count, cover id and the cover's dominant colour.
// Output: data/books.json — committed, so the site never calls the API at runtime.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const legacy = JSON.parse(readFileSync(new URL('./legacy-books.json', import.meta.url), 'utf8'));
const TITLE_FIX = {
  Stranger: 'The Stranger', 'Count of Monte Cristo': 'The Count of Monte Cristo', 'To Kill a Mocking Bird': 'To Kill a Mockingbird',
  'Great Gatsby': 'The Great Gatsby', 'Kite Runner': 'The Kite Runner', 'Rise and Fall of the Third Reich': 'The Rise and Fall of the Third Reich',
  'Crimsom Moth': 'The Crimson Moth', 'Journey by moonlight': 'Journey by Moonlight', Metamorphosis: 'The Metamorphosis',
  'Mud, Sweat, and Tears': 'Mud, Sweat and Tears',
};
const COUNTRY = {
  'George Orwell': 'United Kingdom', 'Liz Moore': 'United States', 'Albert Camus': 'France', 'Richard Osman': 'United Kingdom', 'Daniel Defoe': 'United Kingdom',
  'Alexandre Dumas': 'France', 'Fyodor Dostoevsky': 'Russia', 'Haruki Murakami': 'Japan', 'Harper Lee': 'United States', 'Leo Tolstoy': 'Russia',
  'F. Scott Fitzgerald': 'United States', 'Brandon Sanderson': 'United States', 'J. L. Carr': 'United Kingdom', 'Charles Dickens': 'United Kingdom',
  'Miguel de Cervantes': 'Spain', 'Agatha Christie': 'United Kingdom', 'Khaled Hosseini': 'Afghanistan', 'Elie Wiesel': 'Romania', 'Bram Stoker': 'Ireland',
  'Claire Keegan': 'Ireland', 'William Shirer': 'United States', 'Tomasi di Lampedusa': 'Italy', 'Rafael Sabatini': 'Italy', 'Franz Kafka': 'Czechia',
  'George R. R. Martin': 'United States', 'Mihaly Csikszentmihalyi': 'Hungary', 'Antony Beevor': 'United Kingdom', 'G. J. Meyer': 'United States',
  'A. P. J. Abdul Kalam': 'India', 'Evan Winter': 'Canada', 'Kristen Ciccarelli': 'Canada', 'M. L. Rio': 'United States', 'Robert Jackson Bennett': 'United States',
  'M. L. Wang': 'United States', Voltaire: 'France', 'Liviu Rebreanu': 'Romania', 'Mikhail Bulgakov': 'Russia', 'Antal Szerb': 'Hungary', 'James Joyce': 'Ireland',
  'Oscar Wilde': 'Ireland', 'Bear Grylls': 'United Kingdom', 'Clive Cussler': 'United States', 'Mark Mazower': 'United Kingdom', 'William Shakespeare': 'United Kingdom',
  'George and Weedon Grossmith': 'United Kingdom', 'Alan Clark': 'United Kingdom', 'Isabel Allende': 'Chile', 'Virginia Woolf': 'United Kingdom',
  'Rainer Maria Rilke': 'Austria', Homer: 'Greece', 'Victor Hugo': 'France', 'Mary Shelley': 'United Kingdom', 'Thomas Hardy': 'United Kingdom', 'H. G. Wells': 'United Kingdom', 'Karl Marx': 'Germany',
};
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { 'User-Agent': 'VellumCodex/2.0 (personal reading-list site; github.com/krish2248/Vellum-Codex)' };

const out = [];
for (const b of legacy) {
  const title = TITLE_FIX[b.title] ?? b.title;
  const author = b.author;
  const q = new URLSearchParams({ title, author: author.split(' and ')[0], limit: '1', fields: 'key,title,author_name,first_publish_year,isbn,number_of_pages_median,cover_i' });
  let doc = null;
  try {
    const r = await fetch(`https://openlibrary.org/search.json?${q}`, { headers: UA });
    doc = (await r.json()).docs?.[0] ?? null;
  } catch {}
  let color = null;
  if (doc?.cover_i) {
    try {
      const img = await fetch(`https://covers.openlibrary.org/b/id/${doc.cover_i}-S.jpg`, { headers: UA });
      const buf = Buffer.from(await img.arrayBuffer());
      const { dominant } = await sharp(buf).stats();
      color = `#${[dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    } catch {}
  }
  const isbn13 = doc?.isbn?.find((i) => i.length === 13 && i.startsWith('978')) ?? null;
  out.push({
    id: slug(title),
    title,
    author,
    genre: b.genre,
    country: COUNTRY[author] ?? null,
    year: doc?.first_publish_year ?? null,
    pages: doc?.number_of_pages_median ?? null,
    isbn: isbn13,
    olKey: doc?.key ?? null,
    coverId: doc?.cover_i ?? null,
    color,
    status: 'shelf',
    favourite: false,
    rating: null,
    dateRead: null,
    notes: '',
    quotes: [],
  });
  console.log(`${doc ? '✓' : '✗'} ${title} — ${doc?.first_publish_year ?? '?'} · ${doc?.number_of_pages_median ?? '?'} pp · cover ${doc?.cover_i ?? '–'} ${color ?? ''}`);
  await sleep(350);
}
if (!existsSync('data')) mkdirSync('data');
writeFileSync('data/books.json', JSON.stringify(out, null, 2) + '\n');
console.log(`\n${out.length} books, ${out.filter((b) => b.coverId).length} with covers, ${out.filter((b) => b.year).length} with year, ${out.filter((b) => b.pages).length} with pages`);
