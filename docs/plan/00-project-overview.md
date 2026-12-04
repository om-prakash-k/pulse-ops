# 00 — Project Overview and Requirements

## 1. Product summary

**Product name:** PulseOps  
**Descriptor:** Service Intelligence Dashboard  
**Purpose:** Help an operations lead understand service usage, spot deteriorating services and decide where to investigate during a short daily review.

The assignment describes 30 days of usage data across eight services, a small API and a page that displays decision-making information. The product should prioritise clarity and action over dashboard density.

The verbatim brief and a requirement-to-sprint traceability table are in [`docs/requirement/assignment-brief.md`](../requirement/assignment-brief.md). That brief is the source of truth for scope.

## 2. Primary user and job to be done

**Primary user:** Operations lead / service owner.

**Primary job:** In approximately ten minutes, answer:
1. How much traffic are the services handling?
2. Is service reliability or performance deteriorating?
3. Which service should be investigated first, and what evidence supports that decision?

## 3. Scope

### Must have
- A small backend API serving the supplied dataset.
- A responsive dashboard page.
- Three decision-making KPIs:
  - Total requests.
  - Weighted error rate.
  - Average/mean daily P95 latency, with the precise aggregation label explained.
- Filter by service.
- Search.
- Date range filter (include presets and custom range if practical).
- Request and latency trends.
- Service-level comparison.
- Searchable/sortable service overview.
- An attention/insight panel based on deterministic rules.
- Clear loading, empty, error and data-quality states.
- Desktop, tablet and mobile layouts.
- One-command local development.
- Public Git repository and README.

### Valuable if time permits
- Region filter.
- Sort selector.
- Shareable filter state through URL query parameters.
- Service detail drawer / mobile full-screen detail view.
- Data-quality summary.
- Light theme (dark remains the default and primary acceptance target).

### Explicitly out of scope
- Authentication or role management.
- Database, migrations or user-generated records.
- Real-time telemetry, WebSockets or streaming.
- Billing integration.
- Microservices or distributed deployment.
- Kubernetes.
- Paid APIs, paid UI kits or commercial chart libraries.
- Empty Reports, Settings or Help pages merely to fill navigation.
- CSV or report export. The brief does not ask for it.

## 4. Information architecture

Keep the application focused. Every route must show real content, never an empty page. Routes use hash routing (`#/dashboard?range=7d`), and filters live in the hash query so they carry across pages.

Primary navigation:
- Dashboard (`#/dashboard`, the default route and the page the lead opens first)
- Services (`#/services`)
- Insights (`#/insights`)
- Data source (`#/data-source`)

Dashboard content order:
1. Page heading and snapshot context.
2. Global filter toolbar.
3. KPI cards.
4. Attention needed: the highest-priority insight.
5. Main service performance trend.
6. Service health and service comparison.
7. Compact data-quality summary linking to the data source page.

The full service table lives on the services page. Insight evidence lives on the insights page. Audit records live on the data source page.

On narrow screens, reorder or collapse supporting content without hiding filters or the highest-priority insight.

## 5. Core interactions

- Service selection updates every affected KPI, chart, table and insight.
- Date range updates all date-dependent calculations.
- Search filters the service list and service table; document exactly which fields are searched.
- Sorting is explicit and stable.
- Reset restores the default filter state.
- Applied filters are visible and individually removable where practical.
- Selecting a service opens a detail view; on mobile this becomes a full-screen panel or route-like overlay.
- Clicking an insight focuses the relevant service and reveals the evidence behind it.
- No chart or KPI may display hard-coded sample values.

## 6. Non-functional requirements

### Responsiveness
- No unintended horizontal page scrolling at supported viewport widths.
- No clipped controls, labels, tooltips or chart legends.
- Charts resize with their containers.
- Touch targets should be approximately 44×44 CSS px where practical.
- Table behaviour must be intentionally adapted for mobile; do not simply shrink desktop columns until unreadable.

### Performance
- Load the small dataset once at API startup or through a cached repository.
- Avoid repeated file reads for each request.
- Avoid unnecessary frontend global state libraries.
- Avoid expensive animated blur/filter effects.
- Keep charts responsive and avoid rendering redundant chart instances.
- Debounce text search.

### Accessibility
- Keyboard-operable controls and navigation.
- Visible focus states.
- Semantic headings, labels and buttons.
- Adequate contrast.
- Do not communicate health status by colour alone; include text/icon.
- Respect `prefers-reduced-motion`.

### Maintainability
- TypeScript strict mode.
- Runtime validation for untrusted source data and API query parameters.
- Clear separation of routing, request handling, business logic and data access.
- Reusable design tokens and UI primitives.
- Shared API contracts between frontend and backend.
- Reproducible dependency installation through a committed lockfile.

## 7. Product principles

1. Data accuracy before visual polish.
2. Show fewer, more useful visualisations rather than every possible chart.
3. Every metric must have a documented definition.
4. Every insight must explain the evidence and comparison period.
5. Preserve source data and make data-quality limitations visible.
6. Responsive behaviour is part of each component's definition of done.
7. Do not build abstractions without a concrete use case.
