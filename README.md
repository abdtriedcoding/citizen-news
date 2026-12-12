# Citizen News — rebuilt

![Next.js 15](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8) ![Playwright](https://img.shields.io/badge/Playwright-E2E-2ead33)

A modern rebuild of a Next.js news reader first built in college in 2022. The 2026 version keeps
the same idea — top headlines by section for a country edition — and rebuilds everything
underneath it.

> ### 🧪 One-shot experiment with Muse Ember
>
> This entire rebuild was executed autonomously by **Muse Ember 1.1 Free**
> (`opencode/muse-ember-1.1-free`) — a free AI model — in a single end-to-end session:
> cloning and exploring the original college project, running it, evaluating what was outdated,
> redesigning and rewriting the whole application, then verifying the result locally with
> Playwright (10/10 tests, screenshots below) before pushing. The human (repo owner) set the
> brief and reviewed the result; the free model made the technical/design decisions and wrote
> the code. This README's before/after screenshots are the receipts.

## Before / After

Same idea, same sections — four years apart. Both screenshots are 1440×900 viewports captured
with Playwright.

### ❌ Before — the 2022 original (commit `7deb26c`, run as-is in Dec 2026)

![Citizen News before the rebuild — 2022 version](docs/before-2022.png)

*Bootstrap navbar, animated rainbow background, and an empty story grid: the original fetched
`country=in` headlines from the browser with a hardcoded key, and that feed now returns zero
stories — so the homepage rendered nothing. Note "General" in white on green, and the footer
floating mid-page.*

### ✅ After — the 2026 rebuild (this codebase, production build)

![Citizen News after the rebuild — 2026 version](docs/after-2026.png)

*Editorial masthead with live dateline, search + country editions, sticky section nav, a scrolling
headline ticker, a hero top story with an "also developing" rail, and real headlines — served by a
server-side NewsAPI → RSS fallback chain so the page never blanks out. The "Wire edition" badge and
notice honestly label the fallback source.*

<table>
  <tr>
    <td width="50%"><img src="docs/after-reader-brief.png" alt="Story brief reader modal"></td>
    <td width="50%"><img src="docs/after-dark-mode.png" alt="Citizen News in dark mode"></td>
  </tr>
  <tr>
    <td align="center"><b>Story briefs</b> — key points + direct link to the publisher, never republished text</td>
    <td align="center"><b>Dark mode</b> — persisted, no flash on load</td>
  </tr>
</table>

## Run it

```powershell
npm install
npm run dev        # http://localhost:3000
```

Production check: `npm run build` then `npm start`.

No API key is required to run. Optional: copy `.env.example` to `.env.local` and set
`NEWS_API_KEY` (free at https://newsapi.org) for the NewsAPI country editions.

End-to-end tests (Playwright, takes screenshots into `test-results/`):

```powershell
npx playwright install chromium   # first time only
npm run test:e2e
```

## What the original did (2022)

- Next.js 12 pages-router app, class components, Bootstrap 5 from CDN (repeated in every page).
- Seven sections (General, Business…, Technology) fetching `newsapi.org/v2/top-headlines?country=in`
  from the browser with a **hardcoded API key**, no loading/error/empty states.
- Animated rainbow gradient background, fixed-width cards, every nav link marked "active",
  every page titled "Create Next App", and a misspelled route: `/buisness`.
- It also silently broke when NewsAPI returned no articles for India (manual checks in 2026
  confirm `country=in` currently returns zero stories).

## What changed (2026)

| Area | Before | Now |
| --- | --- | --- |
| Framework | Next 12, pages router, class components | Next 15 App Router, TypeScript, functional components + hooks |
| Styling | Bootstrap CDN + ad-hoc CSS (broken `@import`, unreadable rainbow animation, white-on-white headings) | Tailwind CSS v4 design system: paper/ink editorial theme, dark mode, Newsreader + Inter type |
| Data | Browser fetch, exposed key, blank page on failure | Server-only proxy (`/api/news`) with validation; NewsAPI → public RSS wires (BBC/Al Jazeera) → labelled offline demo edition, so the app always renders |
| Routing | `/buisness` typo, seven near-identical page files | One page driven by `?category=&country=&q=`; old URLs (`/buisness`, `/technology`, …) redirect correctly |
| UX | Static cards, whole page reload per section | Live ticker, hero story + "also developing" rail, search, country editions (IN/US/GB/AU/CA), load-more pagination with de-duplication, skeleton loaders, error retry, empty states |
| Reading | "Read More" straight off-site | In-app **story brief** modal (key points, source, time) with a clear link to the full report at the publisher — Citizen never republishes articles |
| Saving/sharing | None | Bookmarks persisted in `localStorage`, Saved view, native share / copy-link with toast feedback |
| Accessibility/SEO | Invalid nested anchors, no alt text, generic titles | Semantic landmarks, skip link, focus states, `prefers-reduced-motion` support, per-section metadata |

## Architecture

```
src/
  app/
    page.tsx          SSR first page + per-section metadata
    layout.tsx        fonts, theme script (no dark-mode flash)
    globals.css       Tailwind v4 theme tokens
    api/news/route.ts validated server proxy — the API key never reaches the browser
  lib/
    news.ts           NewsAPI → RSS → demo-edition fallback chain
    sample-data.ts    offline demo stories (evergreen explainers)
    categories.ts     sections + country editions
    types.ts, utils.ts
  components/
    NewsApp.tsx       client orchestrator (filters, pagination, bookmarks, toasts)
    Header.tsx        masthead, search, edition picker, sticky section nav
    HeroStory.tsx / NewsCard.tsx / NewsImage.tsx
    ArticleReader.tsx story-brief modal
    Footer.tsx
e2e/news.spec.ts      Playwright visual + interaction tests with screenshots
```

## Honest limitations

- RSS fallback ignores the country edition (BBC World wires are global). When NewsAPI has
  regional stories they win; the UI labels which edition you're reading ("Wire edition").
- Briefs summarise only the publisher's own description — full text always lives at the source.
- Bookmarks are browser-local by design (no account system was in the original scope).
- The legacy demo API key fallback in `src/lib/news.ts` exists so a fresh clone runs with
  zero config; it was published in the original public repo — revoke/rotate it and set
  `NEWS_API_KEY` instead.
