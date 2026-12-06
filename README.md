# Vellum Codex

![The shelf](docs/screenshot.png)

**Live:** https://krish2248.github.io/Vellum-Codex/

My bookshelf as a website — 67 books from 55 authors, from Homer to 2024 — and a tool to turn your own Goodreads or Letterboxd export into a shelf with stats.

## Features
- **Shelf view**: books as spines on wooden shelves; spine colour = the dominant colour of the cover, height and thickness from page count. **Cover view** with a 3D tilt on hover. Search, genre filter and sort (author, title, year, length, genre) with animated reordering. Personal ♥ / ✓ marks stored in your browser.
- **A page per book**: cover, first publication year, length, author's country, ISBN, links to Open Library and Goodreads, "similar on my shelf". Spine → page morph with cross-document View Transitions.
- **Stats**: genre donut, authors' countries, books by era of first publication, length distribution and average pages by genre — each with a one-line takeaway. Reading-pace charts appear once read dates are recorded.
- **Your shelf**: drop a Goodreads or Letterboxd CSV → books/films per year, pages per year, rating average, top authors, decades, yearly challenge with month streak, and a shareable year-in-review image. Nothing is uploaded.
- Themes: Vellum (parchment), Midnight library, Cinema (+ arcade themes).

## Data
`data/books.json` — built by `npm run enrich` (Open Library lookup of title + author → ISBN, pages, cover, cover colour) plus `tools/overrides.mjs` (original publication years: Open Library's first match is often a modern reprint). Add `rating`, `dateRead`, `notes`, `quotes` or `affiliateUrl` to any book and the site picks them up. Covers © their publishers, served by Open Library.

## Run
```bash
npm install
npm run dev
npm run build
```
MIT licence.
