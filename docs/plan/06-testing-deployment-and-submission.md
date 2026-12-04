# 06 — Testing, CI, Deployment and Submission

## 1. Testing philosophy

The comprehensive test suite is intentionally scheduled after the feature sprints. However, every earlier sprint must still run its available lint, typecheck and build checks, plus focused manual smoke checks. Do not postpone basic correctness verification until the end.

## 2. Backend unit tests

Cover:
- Source JSON schema validation.
- Explicit snake_case to camelCase mapping.
- Canonical service normalization.
- Exact duplicate detection.
- Conflicting normalized key detection/quarantine.
- Missing P95 remains null.
- Negative cost exclusion and quality reporting.
- Out-of-order date sorting.
- Weighted error-rate calculation.
- Date range filtering (inclusive boundaries).
- Service and region filtering.
- Search semantics.
- Stable sorting and tie-breaking.
- Insight threshold and minimum-volume behaviour.
- Insufficient baseline handling.

## 3. API integration tests

Using Supertest:
- Health endpoint success.
- Summary endpoint success.
- Trends endpoint success and date order.
- Service list/search/sort.
- Service filter.
- Date filter.
- Invalid date and reversed date range.
- Unsupported service/sort key.
- Consistent error response shape.
- Data-quality endpoint counts and exclusions.
- No internal stack trace in production response.

## 4. Frontend component tests

Using React Testing Library:
- Dashboard renders loading state.
- Dashboard renders API error state.
- Empty filter result is explained.
- KPI labels and values are accessible.
- Service filter updates the dashboard query.
- Date filter updates query parameters.
- Search debounce works.
- Reset clears filters.
- Applied filter chip can be removed.
- Insight selection opens the correct service detail.
- Mobile navigation and filter sheet are keyboard operable.

## 5. End-to-end tests

Using Playwright, cover only critical user journeys:
1. Load dashboard and view KPI cards.
2. Filter by one service and verify dependent sections update.
3. Change date range and verify chart/table update.
4. Search for a service.
5. Open an insight and inspect its service detail.
6. Reset filters.
7. Verify no horizontal page overflow at representative viewport sizes.
8. Verify the mobile navigation/filter interaction.

## 6. Responsive verification matrix

Test at minimum:
- 320 × 720
- 375 × 812
- 430 × 932
- 768 × 1024
- 1024 × 768
- 1280 × 800
- 1440 × 900

Check:
- No page-level horizontal scrolling.
- No clipped text or controls.
- Chart canvas fits its container.
- Table adapts intentionally.
- Menus/popovers stay within viewport.
- Touch targets remain usable.
- Drawer becomes a mobile full-screen panel when required.

## 7. Accessibility and quality

- Keyboard navigation through all interactive controls.
- Visible focus indicator.
- Correct labels and accessible names.
- Semantic headings and landmarks.
- Status not communicated by colour alone.
- Contrast checked for primary and secondary text.
- Reduced-motion preference tested.
- Automated accessibility scan can be used as a smoke test, not as proof of full accessibility.

## 8. Git hooks and CI

Recommended:
- Pre-commit: ESLint and Prettier on staged files via lint-staged.
- Commit-msg: Conventional Commit validation if practical.
- Pre-push: typecheck, lint and tests once test suite exists.
- GitHub Actions: install from lockfile, lint, format check, typecheck, tests and build on pull requests and main branch pushes.

Hooks are convenience checks, not security boundaries. CI must repeat the required checks because local hooks can be bypassed.

## 9. Deployment

Preferred low-cost deployment shape:
- One Node web service.
- Express serves `/api/v1/*`, `/health` and the Vite production build.
- Relative API base URL `/api/v1`.
- No database.
- No secrets required for the static dataset.

A free hosting tier may sleep or have cold starts and terms can change. Before choosing a provider, verify current free-tier limits, inactivity behaviour, build/runtime support and public URL availability. Do not promise uninterrupted uptime.

Docker is optional. Do not make Docker a prerequisite if `pnpm dev` and the production start command are sufficient.

## 10. README requirements

README must include:
- Product purpose and screenshots (only after real app screenshots exist).
- Feature list.
- Tech stack.
- Architecture summary.
- Prerequisites.
- One-command local startup.
- Build and quality commands.
- Data source and known data-quality limitations.
- API endpoints.
- Deployment URL if available.
- Public repository URL.
- One thing that would be improved with more time.

## 11. Final submission checklist

- [ ] Public Git repository.
- [ ] One-command local development.
- [ ] API and frontend both run.
- [ ] Dashboard values derive from source data.
- [ ] Filters/search work consistently.
- [ ] Responsive desktop/tablet/mobile.
- [ ] Data-quality anomalies disclosed.
- [ ] No paid dependencies/assets.
- [ ] Lint, format, typecheck, tests and build pass.
- [ ] Deployment works, if deployed.
- [ ] README complete.
- [ ] “One thing I would change” included in submission notes.
