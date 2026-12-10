# Wheel of Fortune

**Live demo:** https://samborvadym.github.io/wheel-of-fortune/

A small React app: add your own options, spin the wheel, and share the result.

- Fair spin: the winner is picked with `crypto.getRandomValues`, then the wheel is animated onto it.
- The animation is time-based, so it looks the same on 60 Hz and 120 Hz screens.
- Two steps: set up the sections on the settings screen (at least 3), then go to the wheel. "Switch to settings" goes back to edit them.
- At most 24 sections; empty, too long and duplicate names are rejected.
- Buttons are locked while the wheel spins.
- Sections are saved in `sessionStorage`: they survive a reload but are cleared when the tab is closed.

## Stack

React 19, TypeScript, Vite, Jest (SWC) + React Testing Library, oxlint.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:3000/wheel-of-fortune/
```

## Scripts

| Command              | What it does                          |
| -------------------- | ------------------------------------- |
| `npm run dev`        | Start the dev server                  |
| `npm run build`      | Type-check and build into `dist/`     |
| `npm run preview`    | Serve the production build locally    |
| `npm test`           | Run the tests once                    |
| `npm run test:watch` | Run the tests in watch mode           |
| `npm run test:coverage` | Tests with a coverage report (fails below the thresholds in `jest.config.js`) |
| `npm run lint`       | Lint with oxlint                      |
| `npm run typecheck`  | Type-check without building           |

## Project structure

```
src/
  App.tsx                  page layout and state
  components/              SettingsScreen, WheelScreen, Wheel (canvas), AddSectionForm, SectionList, ShareButtons
  hooks/useSpin.ts         spin animation
  hooks/useSections.ts     sections state + sessionStorage
  hooks/useScreen.ts       settings ↔ wheel screen switching
  hooks/useWinner.ts       last spin result
  hooks/useWheelCanvas.ts  redraws the canvas when the wheel changes
  utils/wheelMath.ts       angle math and the random pick (pure, unit-tested)
  utils/wheelCanvas.ts     canvas drawing (pure, unit-tested)
  utils/sections.ts        validation rules and limits
  utils/share.ts           share links (URL-encoded)
  utils/storage.ts         sessionStorage persistence
test/                      tests, same folders as src/ (+ helpers/, setup.ts)
```

## Deployment

Every push to `main` is tested, built and deployed to GitHub Pages by `.github/workflows/deploy.yml`. The Vite `base` is `/wheel-of-fortune/` to match the Pages URL. In the repo settings, Pages → Source must be **GitHub Actions**.

## Tests

Jest with `@swc/jest` (fast TypeScript/JSX transform), jsdom and React Testing Library. Tests live in the top-level `test/` folder, which mirrors `src/` (for example `src/utils/wheelCanvas.ts` → `test/utils/wheelCanvas.test.ts`). Shared helpers are in `test/helpers/`, global setup in `test/setup.ts`. Import `describe`, `it`, `expect` and `jest` from `@jest/globals`.

- `test/utils/` — pure functions, unit tests
- `test/hooks/` — `renderHook` with fake timers for the spin animation
- `test/components/` and `test/App.test.tsx` — user-facing behaviour

CI fails if coverage drops below 95% statements/lines/functions or 90% branches.

## Code style

All functions, React components included, are arrow functions. oxlint enforces this with `func-style`.
