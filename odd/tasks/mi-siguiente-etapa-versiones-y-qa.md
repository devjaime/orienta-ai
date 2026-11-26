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

- [ ] T1 — Commit baseline tool v1 (lib, tests, planner, page) after its tests pass. Route: inline (mechanical commit).
- [ ] T2 — Commit landing wiring (Next: page.tsx, siteLinks.ts, Hero, CareerPaths, PublicHeader, refresh.ts, NextStageSection.tsx; Vite: LandingPage, Header, Hero, CareerPaths, siteLinks.js, translations.js, NextStageSection.jsx). Route: inline (mechanical commit).
- [ ] T3 — Flow improvements with TDD: tolerant CLP parsing (`parseIncomeInput`), text inputs with `inputMode="numeric"`, per-field invalid-amount message, derived action total, reset available before a plan exists. Route: delegated writer (2+ non-trivial files).
- [ ] T4 — QA: vitest, tsc, eslint on affected files, `next build`, `vite build`; record pre-existing blockers apart.

## Acceptance criteria

- `1.500.000`, `$1.500.000`, `1 500 000` and `1500000` all parse to 1500000; `-1`, `1,5`, `abc` produce a visible error naming the field; empty stays `null`.
- Action counter equals the number of actions in the plan.
- Form can be cleared without generating a plan.
- All existing tests keep passing.

## Progress

- 2026-11-26: Exploration done. Document created.

## Verification evidence

(pending)

## Next step

T1.
