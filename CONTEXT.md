# CONTEXT — Vellum Codex

## What this is
Personal book library site + Goodreads/Letterboxd import tool. Live: https://krish2248.github.io/Vellum-Codex/

## History
- 2026-04: vanilla HTML/JS: `books.js` with 67 books (title, author, image, genre) and 9.8 MB of cover JPGs with spaces in filenames. README claimed 74+ books.
- Dec 2026 audit (brief 08): sort dropdown did nothing (sorted array discarded); stats dashboard empty; recommendation "Search" called a missing function; Read/Favourite broke on titles with apostrophes (inline onclick strings); card code copied 3×; forced 3 s and 2.5 s loaders; typo "Crimsom Moth".
- 2026-12-06 rebuild: Astro static site; data moved to `data/books.json` enriched from Open Library (59 covers, cover colours via sharp), original publication years corrected by hand (`tools/overrides.mjs`); hosted JPGs deleted; IDs + event delegation for marks; shelf + cover views; per-book pages; stats; CSV import; themes. Legacy source kept in `tools/legacy-books.json`.

## Notes
- "Deceits of Time" (listed under Isabel Allende) wasn't found on Open Library; no year/cover — please check the title/author.
- Movies: page is a placeholder. Plan: `data/movies.csv` (your watched list) + build-time TMDB lookup with `TMDB_API_KEY` (server/build only, never in client code); TMDB attribution; no ads on movie pages until TMDB approves commercial use.
- Supabase public shelves with accounts: later (arcade-hub accounts).
- Affiliate links: add `affiliateUrl` per book (Amazon.de / bookshop programmes).
- Browser e2e (outside repo) covered 67 spines, year sort (Iliad first), genre filter, apostrophe search + marks, favourites filter, grid view, spine → page, stats, Goodreads sample import + year card, cinema theme, phone overflow on 4 pages, zero console errors.
