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

- [ ] S1 — Scenario rules with TDD: types, validation, per-scenario comparison (net only, staleness), plan income action, Markdown export. Route: delegated writer (writer trigger: lib + test, then component).
- [ ] S2 — UI: scenario rows (add, remove, up to 3), labelled native controls in a fieldset, per-field errors with `aria-invalid` and focus, result cards per scenario, spec wording. Route: same delegated writer.
- [ ] S3 — QA: vitest, tsc, eslint, `next build`, browser QA (keyboard, 320 px, no network requests with answers, export content). Route: inline.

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

## Verification evidence

- Pending.

## Next step

S1.
