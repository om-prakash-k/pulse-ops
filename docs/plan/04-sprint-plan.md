# 04 — Sprint-by-Sprint Development Plan

## Working agreement

- Execute one sprint at a time.
- Do not begin the next sprint until the current sprint is reviewed and committed.
- Keep changes scoped to the sprint.
- At the end of each sprint, provide a concise completion report: files changed, decisions, commands run, results, known issues and suggested commit message.
- Do not add the full test suite before the final testing sprint. Earlier sprints must still run build, lint and typecheck checks and use small manual acceptance checks.
- Do not fabricate completion or test results.

## Sprint 0 — Requirements and data discovery

**Goal:** Resolve data and product decisions before scaffolding.

Tasks:
1. Fetch/copy source JSON to `data/service-usage.json`.
2. Preserve source unchanged; record retrieval timestamp and SHA-256 checksum.
3. Inspect field types, date coverage, service IDs and regions.
4. Produce the [data quality report](../engineering/data/data-quality.md) with observed anomalies and the chosen conflict policy.
5. Confirm KPI formulas, search fields, filter semantics and insight thresholds.
6. Define API DTOs and shared contracts at a conceptual level.
7. Record unresolved decisions; do not silently guess.

Acceptance:
- Source file is unchanged from downloaded bytes.
- Data schema and 8 canonical services are documented.
- Duplicate, conflicting key, missing latency, invalid cost and out-of-order records are accounted for.
- KPI formulas and exclusions are explicit.
- No application implementation yet.

Commit: `docs: document dataset and product requirements`

## Sprint 1 — Repository and engineering foundation

**Goal:** Create a clean, reproducible workspace.

Tasks:
1. Initialise pnpm workspace and root scripts.
2. Add React/Vite web workspace and Express API workspace.
3. Configure TypeScript strict mode and shared base config.
4. Configure ESLint and Prettier.
5. Add `.env.example`, ignore rules and local scripts.
6. Add minimal health endpoint and minimal frontend shell only.
7. Add Husky + lint-staged for fast staged lint/format checks.
8. Add README with setup and one-command development instructions.

Acceptance:
- `pnpm install` works from clean checkout.
- `pnpm dev` starts frontend and API.
- Health endpoint responds.
- `pnpm lint`, `pnpm format:check`, `pnpm typecheck` and `pnpm build` pass.
- No unnecessary dependency or empty abstraction.

Commit: `chore: initialise monorepo and engineering standards`

## Sprint 2 — Backend data and API

**Goal:** Deliver accurate API data before dashboard visualisation.

Tasks:
1. Implement source loader and Zod schema.
2. Implement explicit mapper to normalized model.
3. Implement exact deduplication and conflicting-key quarantine.
4. Implement repository interface and JSON repository.
5. Implement service layer for filters, aggregation and sorting.
6. Implement validated API routes/controllers.
7. Implement summary, trends, services, insights and quality endpoints as justified by the UI.
8. Add central error middleware and health endpoint.
9. Add a manual API smoke-test collection or documented curl commands.

Acceptance:
- API values match independently calculated expected values.
- No raw source mutation.
- Invalid query returns consistent 400.
- Missing latency and invalid cost handled as documented.
- Search/service/date filters behave consistently.
- Backend builds and typechecks.

Commit: `feat(api): add validated usage analytics endpoints`

## Sprint 3 — Frontend shell and design system

**Goal:** Implement the approved visual foundation and responsive shell.

Tasks:
1. Set up Tailwind tokens and CSS variables.
2. Implement typography, spacing, colour and surface tokens.
3. Implement dark ambient background and restrained heartbeat motif.
4. Implement sidebar/header/navigation.
5. Implement reusable cards, buttons, inputs, selects, badges, tooltips and drawer/sheet primitives.
6. Implement desktop/tablet/mobile shell.
7. Add reduced-motion and keyboard focus behaviour.
8. Add skeleton, empty and error state primitives.

Acceptance:
- Matches `02-design-system-responsive-ui.md`.
- Background effects do not reduce text/chart readability.
- Layout adapts at agreed viewport widths.
- No horizontal page overflow.
- No empty navigation pages.
- Build and typecheck pass.

Commit: `feat(ui): add responsive shell and approved design system`

## Sprint 4 — Dashboard core

**Goal:** Connect real API data to the main decision-making dashboard.

Tasks:
1. Implement API client and TanStack Query hooks.
2. Implement global service/date/search/sort filter state.
3. Sync shareable filters to URL query parameters where practical.
4. Implement three KPI cards with definitions/tooltips.
5. Implement main trend chart.
6. Implement service health/comparison panel.
7. Implement searchable/sortable service overview.
8. Implement service detail drawer / mobile detail panel.
9. Ensure all widgets use consistent filter context.

Acceptance:
- No hard-coded metrics.
- All filters update relevant widgets consistently.
- Search is debounced and case-insensitive.
- Loading/error/empty/partial-data states work.
- Charts resize.
- Mobile interactions are usable.

Commit: `feat(dashboard): implement filtered service analytics`

## Sprint 5 — Insights and polish

**Goal:** Make the dashboard decision-oriented and complete its interaction details.

Tasks:
1. Implement deterministic deterioration insights. This answers the brief's "something the page points out on its own".
2. Show metric, baseline, comparison window and severity.
3. Link insight to the relevant service detail.
4. Implement data-quality summary.
5. CSV export: dropped. The [assignment brief](../requirement/assignment-brief.md) does not ask for it.
6. Polish chart tooltips, responsive layouts and interaction states.
7. Verify reduced-motion behaviour and performance.

Placement:
- Dashboard: an "Attention needed" card with the top insight, a service health panel, and a compact data-quality card.
- `#/insights` page: severity summary (Critical, Warning, Not enough data) and evidence rows.
- Services table: a status badge per service.
- Services with no alert are labelled "Stable", not "Healthy".

Acceptance:
- Insights derive from data and documented thresholds.
- No unsupported causal claims.
- Data-quality limitations are visible.
- No fake live state.
- No major visual regressions.

Commit: `feat(insights): add explainable service health insights`

## Sprint 6 — Comprehensive testing and quality verification

**Goal:** Add and run the full automated test suite after feature completion.

Tasks:
1. Backend unit tests for data processing and metric calculations.
2. API integration tests with Supertest.
3. Frontend component tests with React Testing Library.
4. Critical E2E tests with Playwright.
5. Responsive viewport verification.
6. Accessibility smoke checks.
7. Add GitHub Actions CI to run install, lint, format check, typecheck, tests and build.
8. Add `pnpm check` aggregate command.
9. Fix regressions and document any justified test exclusions.

Acceptance:
- Data-quality edge cases covered.
- Weighted error rate tested.
- Filter and search behaviour tested.
- Critical dashboard flows tested.
- CI passes from a clean checkout.
- No claims of coverage percentage unless measured.

Commit: `test: add data api ui and end-to-end coverage`

## Sprint 7 — Deployment and submission

**Goal:** Publish a working, documented application.

Tasks:
1. Configure production build and Express static serving.
2. Verify health check and SPA fallback.
3. Configure environment variables.
4. Deploy one service on a free tier if available and suitable.
5. Confirm current free-tier limits and sleep/cold-start behaviour before choosing provider.
6. Update README with architecture, features, setup, commands, data limitations, deployment link and one improvement to make with more time.
7. Verify public repository and deployment access.

Acceptance:
- One documented local command works.
- Production build serves frontend and API.
- No secrets committed.
- Public repository and demo link are accessible.
- README explains one thing that would be improved with more time.

Commit: `chore(deploy): prepare production deployment and submission`

## Sprint dependency map

```text
Sprint 0: discovery
    |
Sprint 1: foundation
    |
Sprint 2: backend API
    |
Sprint 3: frontend shell
    |
Sprint 4: dashboard
    |
Sprint 5: insights/polish
    |
Sprint 6: comprehensive tests/CI
    |
Sprint 7: deployment/submission
```

Sprints 2 and 3 may be developed in parallel only after Sprint 1 contracts and design decisions are stable. Integrate and verify before Sprint 4.
