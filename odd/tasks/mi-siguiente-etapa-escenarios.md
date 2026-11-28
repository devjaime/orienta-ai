# Mi siguiente etapa: tres escenarios de ingreso comparables (P1)

## Objective

Implement the P1 phase "Tres escenarios comparables con ofertas verificables" from `specs/reconversion-laboral-50-mas-spec.md` §7. A person can compare up to three income scenarios, and each amount states where it comes from.

## Problem

- The MVP accepts a single "scenario income". It cannot tell a personal guess from a received offer or a published figure.
- A gross amount compared with a net current income produces a misleading gap.
- Old or unsourced figures look as reliable as a recent written offer.

## Why

The spec acceptance criterion for this phase: each amount distinguishes hypothesis, offer or published data, currency, net/gross, working hours, location, source and date. This keeps the tool's promise of verifiable, non-predictive comparisons for 50+ users.

## Scope

- In: `frontend/lib/reconversion/next-stage.ts(+test)`, `frontend/components/reconversion/NextStagePlanner.tsx`, spec §5 and §7 wording for the new fields.
- Out: persistence, accounts, market data lookups, currency conversion, salary estimation, the Vite landing.

## Product decisions (taken by the orchestrator, from the spec's deterministic rules)

- The single `scenarioIncome` becomes `scenarios`: 1 visible row by default, up to 3, each removable. An empty row is ignored.
- Fields per scenario:
  - Name (required when an amount is entered, up to 80 characters).
  - Monthly amount in CLP, parsed with `parseIncomeInput`.
  - Origin: `hipotesis` (my own estimate), `oferta` (offer received) or `publicado` (published figure).
  - Basis: `neto` or `bruto`.
  - Working hours: `completa`, `parcial` or `por_proyecto`.
  - Location or modality (optional, up to 80 characters).
  - Source (up to 200 characters).
  - Date (`YYYY-MM-DD`).
- Currency: CLP only, shown explicitly. There is no conversion.
- `oferta` and `publicado` require a source and a date; the date cannot be in the future. A `hipotesis` needs neither.
- Only `neto` scenarios are compared arithmetically with the net current and minimum income. A `bruto` scenario shows no gap and no difference, and asks for the estimated net amount.
- A dated scenario older than 180 days is flagged as possibly outdated. `today` is injected for deterministic tests.
- The 61–90 day income action uses the comparable scenarios:
  - None comparable: ask for a verifiable net reference.
  - At least one reaches the minimum: name it and ask to verify conditions.
  - Otherwise: name the scenario with the smallest gap and state the gap.
- No ranking or recommendation of a scenario. Vocari does not estimate any amount.

## Constraints

- Branch `feat/mi-siguiente-etapa-escenarios`, stacked on `feat/mi-siguiente-etapa` (PR devjaime/orienta-ai#56). Pull request strategy is decided by the user after implementation.
- Worktree outside iCloud: `~/Projects/orienta-ai-worktrees/mi-siguiente-etapa`.
- TDD: enabled (user global config, Strict TDD Mode). Runner: `npx vitest run` in `frontend/`.
- State stays in React memory only. No requests, storage or analytics.

## Tasks

- [x] S1 — Scenario rules with TDD: types, validation, per-scenario comparison (net only, staleness), plan income action, Markdown export. Route: delegated writer (writer trigger: lib + test, then component). Commit `74efea6` (lib and test only; the component compiles again from S2 on).
- [x] S2 — UI: scenario rows (add, remove, up to 3), labelled native controls in a fieldset, per-field errors with `aria-invalid` and focus, result cards per scenario, spec wording. Route: same delegated writer. Commit `2dbf74d`. QA follow-up (dates shown as ISO while the input reads dd-mm-aaaa) fixed inline with TDD in `1176281`.
- [x] S3 — QA: vitest, tsc, eslint, `next build`, browser QA (keyboard, 320 px, no network requests with answers, export content). Route: inline.

## Acceptance criteria

- Each scenario shows origin, basis, hours, location, source, date and currency.
- An offer or published scenario without a source or date shows an error naming the scenario and the field.
- A gross scenario never produces a gap or difference.
- Gap and difference for net scenarios follow the existing rules (absent values stay `null`).
- A scenario dated more than 180 days before today is flagged.
- The export lists every scenario with all its attributes.
- Existing tests keep passing, adapted to `scenarios`.

## Progress

- 2026-11-27: Scope defined. Document created.
- 2026-11-27: S1, S2 and S3 done.

## Verification evidence

- S1 RED (writer): 25 failed / 29 passed (missing exports, old plan shape). GREEN: 59/59.
- After S2 (writer): `npx vitest run` 59/59, `npx tsc --noEmit` clean, eslint clean, `npx next build` OK with `/mi-siguiente-etapa` static.
- Date fix: RED 3 failed (`formatScenarioDate` missing, export line). GREEN: `npx vitest run` 61/61, `npx tsc --noEmit` clean, eslint clean, `npx next build` OK (parent).
- Browser QA on `next dev`:
  - Adding rows moves focus to the new name field. "Agregar escenario" is disabled at 3; "Quitar" is disabled with a single row.
  - An offer without a source shows the alert naming the scenario and field, with `aria-invalid` and focus.
  - A future date is blocked by the native `max` constraint, which focuses the field.
  - With 3 scenarios: the net hypothesis shows gap $100.000 and −20,0 %; the gross offer shows no gap and the gross note; the published figure dated 2026-03-01 shows the outdated note and −6,7 %.
  - The 61–90 day action names the scenario that reaches the minimum, or the one with the smallest gap ($50.000).
  - Removing a row keeps the other values and focuses the neighbouring row. "Borrar respuestas" leaves one empty row, and storage stays empty.
  - No network requests besides page assets. At 320 px with 3 rows there is no horizontal overflow.
- Known minor behaviour: when native date validation blocks a submit, an alert from the previous attempt stays visible until the next submit.
- Native review (RDD on): `gentle-ai review assess --base-ref origin/feat/mi-siguiente-etapa --committed-only` on `1176281` → risk `medium`, `review_due: false`, reason `under_budget`.
- Engram mirror: pending; auto mode refuses `mem_save` because a hook rewrites its input.

## Delivery

- 2026-11-28: Branch pushed. Stacked PR devjaime/orienta-ai#57 opened with base `feat/mi-siguiente-etapa` (PR #56). CI and the Netlify preview only run on PRs to `main`, so #57 has no checks until its base changes.

## Next step

After #56 merges, change the base of #57 to `main` and read its CI.
