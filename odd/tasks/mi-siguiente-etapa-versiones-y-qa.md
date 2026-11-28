# Mi siguiente etapa: organizar versiones, mejorar el flujo y QA

## Objective

Turn the uncommitted `/mi-siguiente-etapa` tool (spec `specs/reconversion-laboral-50-mas-spec.md`) into reviewable versioned commits, fix the usability defects found in the flow, and run the QA required by spec §10.

## Problem

- The whole tool (Next page, planner component, rules library, tests) and its wiring in both landings (Vite and Next) exist only in the working tree. Nothing is committed, so no build of the branch contains it.
- The working tree also holds unrelated changes (auth callback, RIASECTest, Textarea, dates, riasec-scoring test, elevenlabs demo) that must not be mixed into these commits.
- Income inputs use `type="number"`. A person who types `1.500.000` (Chilean thousands format) gets an empty value from the browser and the amount silently becomes "Sin informar".
- The progress counter hard-codes "de 9 acciones" instead of deriving it from the plan.
- "Borrar y comenzar de nuevo" only exists after a plan is generated; a half-filled form cannot be cleared (spec §10: "Borrar limpia formulario y resultado").

## Why

Users 50+ are the target audience; silently dropping an amount breaks the core promise of the income comparison. Commits per work unit make the feature deliverable apart from the mobile API work on this branch.

## Scope

- In: `frontend/lib/reconversion/next-stage.ts(+test)`, `frontend/components/reconversion/NextStagePlanner.tsx`, `frontend/app/mi-siguiente-etapa/page.tsx`, landing wiring files (Next and Vite) listed in T2.
- Out: unrelated working-tree changes listed above (left uncommitted), production deploy, pilot.

## Constraints

- Branch: `feat/vocari-mobile-api` (not default). Commits stay isolated per feature so they can be cherry-picked onto a dedicated branch from `origin/main` for a PR.
- TDD: enabled (user global config, "Strict TDD Mode: enabled"). Runner: `npx vitest run` in `frontend/`.
- Machine under severe memory pressure (swap ~7.4/8 GB, uptime 23 days): git and builds are slow; hangs are environmental.

## Tasks

- [x] T1 — Commit baseline tool v1 (lib, tests, planner, page) after its tests pass. Route: inline (mechanical commit). Commit `2b9b258`.
- [x] T2 — Commit landing wiring (Next: page.tsx, siteLinks.ts, Hero, CareerPaths, PublicHeader, refresh.ts, NextStageSection.tsx; Vite: LandingPage, Header, Hero, CareerPaths, siteLinks.js, translations.js, NextStageSection.jsx). Route: inline (mechanical commit). Commit `b678e19`.
- [x] T3 — Flow improvements with TDD: tolerant CLP parsing (`parseIncomeInput`), text inputs with `inputMode="numeric"`, per-field invalid-amount message with `aria-invalid` and focus, derived action total (`countPlanActions`), "Borrar respuestas" available before a plan exists. Route: delegated writer (writer trigger: lib + test + component); parent fixed a TS2352 cast found by the type-check and moved placeholders into `INCOME_FIELDS`. Commit `04b7be7`.
- [x] T4 — QA: vitest, tsc, eslint on affected files, `next build`, `vite build`, browser QA from spec §10; record pre-existing blockers apart. Route: inline (bounded checks) in a worktree outside iCloud.
- [x] T5 — Fix QA findings with TDD: the income difference renders as `$-300.000 (-20.0 %)` (sign after `$`, dot as decimal separator, ambiguous in es-CL), also in the Markdown export; the page title shows "| Vocari | Vocari" because the layout template already appends it. Route: delegated writer (writer trigger: lib + test + component + page). New `describeIncomeChange` renders `$300.000 menos al mes (−20,0 %)` on screen and in the export. Commit `f097f0b`.

## Acceptance criteria

- `1.500.000`, `$1.500.000`, `1 500 000` and `1500000` all parse to 1500000; `-1`, `1,5`, `abc` produce a visible error naming the field; empty stays `null`.
- Action counter equals the number of actions in the plan.
- Form can be cleared without generating a plan.
- All existing tests keep passing.

## Progress

- 2026-11-26: Exploration done. Document created.
- 2026-11-26: T1, T2 and T3 done. T4 partially blocked.
- 2026-11-27: The 4 commits were replayed onto `origin/main` (`b377169`) as branch `feat/mi-siguiente-etapa`, without conflicts: `2b9b258`→`5679312`, `b678e19`→`6e6f546`, `04b7be7`→`c3ef232`, `aefbdce`→`e25d2f1`. PR devjaime/orienta-ai#56 opened. T4 done in a worktree outside iCloud (`~/Projects/orienta-ai-worktrees/mi-siguiente-etapa`). T5 opened for the QA findings.

## Verification evidence

- Root cause of every hang in this and the previous session: the repo lives in `~/Documents`, which is synced to iCloud Drive (`~/Library/Mobile Documents/com~apple~CloudDocs/Documents -> ~/Documents`). `fileproviderd` was at ~40% CPU. `sample` showed vitest blocked in a synchronous `read` of a 1.4 KB file in `node_modules`. `git commit` refreshing the index took over 8 minutes, and `vite build` and `vitest` made no progress in 10 minutes.
- Workaround for commits: `git write-tree` + `git commit-tree` + `git update-ref` (same result, without a working-tree refresh).
- Unit tests: real test files run with Node 22 `--experimental-strip-types --test` and a minimal vitest API shim over `node:test`, in the scratchpad, outside iCloud. Baseline: 13/13 pass. After T3: 29/29 pass. Shim sanity check: 2 deliberately broken assertions reported as 2 failures.
- RED (writer): the new tests failed because `parseIncomeInput`/`countPlanActions` did not exist. GREEN: 29/29.
- Type-check: the project's TypeScript 5.9.3 compiler, run with tsconfig options (strict, react-jsx, bundler, ES2017, DOM libs) against copied `@types/react` 19.2.14, plus a declared stub for 3 `lucide-react` icons. First run found TS2352 (fixed). Final result: 0 diagnostics. Sanity check: an injected type error was reported.
- Native review (RDD on, global): `gentle-ai review assess --base-ref 53dc832 --committed-only --untracked-scope=exclude` → risk `medium` (`executable_change`), `review_due: false`, reason `under_budget`. The slice stays pending; the last reviewed boundary stays at `53dc832`.
- Engram mirror: pending. Auto mode refused `mem_save` because a hook rewrites its input.
- 2026-11-26 (superseded by the T4 evidence below): real vitest, full-project `tsc`, eslint, builds and browser QA could not run inside the iCloud-synced checkout.
- T4, PR #56 CI on `e25d2f1`: Frontend CI (lint, `tsc --noEmit`, `next build`), Lint & Build (Vite), Backend CI and Backend Tests pass; Netlify deploy preview ready. CI does not run `vitest`.
- T4, local worktree outside iCloud: `npx vitest run` → 2 files, 34/34 pass. `npx eslint` on the affected Next files → 0 problems. `npx tsc --noEmit` → 0 errors. `npx vite build` → built (only the existing chunk-size warning).
- Pre-existing blocker (not caused by this feature): root `npm ci` fails on `main` because `package-lock.json` is out of sync with `package.json` after the netlify-cli bump (`@netlify/blobs`, `@netlify/otel` and others missing). The Vite build was run after `npm install --no-package-lock`.
- T4, browser QA on `next dev` (`/mi-siguiente-etapa`):
  - `1,5` in the scenario field shows the alert naming the field, sets `aria-invalid`, and moves focus to the field.
  - `1.500.000`, `1 300 000` and `$1.200.000` are accepted. Gap is $100.000; difference is −$300.000 (−20 %).
  - The constraint appears in the plan. The counter reads "0 de 9 acciones" and follows check/uncheck (2, then 1).
  - Editing a field hides the plan and announces "Actualizaste tus respuestas…"; rebuilding uses the new values.
  - "Borrar respuestas" clears every field (hours back to the default 2), hides the plan and focuses the first field. `localStorage` and `sessionStorage` stay empty.
  - Network: only GET requests for the page and static assets; no request carries answers.
  - Narrow screen at 320 px (equivalent to 400 % zoom at 1280 px): no horizontal overflow.
- T4 findings: see T5.
- T5: RED 6 failed / 29 passed (`describeIncomeChange is not a function` and the export assertion). GREEN: `npx vitest run` 40/40, `npx tsc --noEmit` 0 errors, eslint 0 problems; parent re-ran vitest (40/40). Browser: "Diferencia frente al ingreso actual: $300.000 menos al mes (−20,0 %)."; tab title "Mi siguiente etapa · Reconversión laboral después de los 50 | Vocari"; Enter submits the form.
- Native review (RDD on): `gentle-ai review assess --base-ref origin/main --committed-only` on `f097f0b` → risk `medium`, `review_due: false`, reason `under_budget`.

## Next step

Decide the next spec phase (§7): the P1 "three comparable scenarios" is the only one that needs no authentication, storage or pilot.
