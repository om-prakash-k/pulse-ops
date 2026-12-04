# 01 — Architecture, Technology Stack and Repository Structure

## 1. Recommended architecture

Use a **pnpm monorepo** with a React/Vite frontend and an Express API in one repository. Deploy as one web service where the Express process serves `/api/*` and the built frontend static assets.

```text
Browser
  |
  | HTTPS
  v
Express application
  |-- /api/v1/*  -> routes -> controllers -> services -> repository
  |-- /health
  |-- static frontend build + SPA fallback
                    |
                    v
              React + Vite UI
```

The API remains a real backend boundary even though the application is deployed as one service. This satisfies the assignment's API + page requirement without creating separate infrastructure.

## 2. Stack

Choose stable, compatible, actively maintained releases at implementation time. Pin exact versions in `pnpm-lock.yaml`; do not assume every package has an LTS release channel.

| Area | Choice | Reason |
|---|---|---|
| Runtime | Node.js 26 LTS | Active LTS since 2026-10-28; pinned in `.nvmrc` and `engines.node` |
| Package manager | pnpm | Workspace support and reproducible installs |
| Frontend | React + Vite + TypeScript | Fast SPA build, suited to interactive dashboard |
| Backend | Express + TypeScript | Small, explicit API server |
| Validation | Zod | Runtime schemas and inferred types |
| Styling | Tailwind CSS | Responsive utilities and design tokens |
| Accessible primitives | Radix UI; shadcn/ui patterns/components | Accessible interactions, source-owned components |
| Charts | Apache ECharts | Rich interactive charts and responsive sizing |
| Table | TanStack Table | Headless sorting/filtering/table state |
| API state | TanStack Query | Request lifecycle, caching and invalidation |
| Icons | Lucide | Consistent open-source icon set |
| Unit tests | Vitest | Vite/TypeScript-friendly test runner |
| UI tests | React Testing Library | User-facing component behaviour |
| API tests | Supertest | HTTP endpoint tests |
| E2E | Playwright | Critical browser workflows |
| Quality | ESLint + Prettier | Lint and formatting |
| Git hooks | Husky + lint-staged | Fast staged-file checks |
| CI | GitHub Actions | Repeatable checks on push and pull request |

Use current compatible stable versions when the project is scaffolded. Verify package peer dependencies before pinning. Avoid `latest` in committed manifests.

### TypeScript across the repository

Write the Express backend, React frontend, shared contracts, tests and project scripts in strict TypeScript. Use `.tsx` for JSX. Use typed configurations wherever a tool supports them, including Vite, ESLint, Prettier, Commitlint and lint-staged. Run `pnpm typecheck` to check the root tool configurations and all workspaces.

Use each tool's required format for declarative files, including JSON for package manifests and compiler options, YAML for pnpm and GitHub Actions, and shell entry points for Husky.

Prefer named `const` arrow functions for React components, callbacks, and module helpers. Use method syntax for class methods and constructors. Use destructuring, object shorthand, and other modern JavaScript syntax where they make the code easier to read.

Use interfaces for named object contracts and component props, and type aliases for unions and derived types. Model finite choices with literal unions, `as const` values, or Zod enums when runtime validation is needed. Native TypeScript enums require an emitted runtime representation, so the API's Node type-stripping workflow uses these erasable forms.

Keep component-owned user-facing copy, including accessible labels and state messages, in a colocated `constant.ts` module exported as `CONSTANT` with `as const`. Put shared primitive copy alongside the primitives. Static HTML metadata belongs in the HTML entry point.

### Component and service boundaries

Keep each major component in its own file. Colocate prop interfaces in `interface.ts`. Destructure props at the component that consumes them and use composition or a query hook to avoid passing data through unrelated layout components. Put reusable UI in `apps/web/src/shared/ui/` and shared route constants in the respective app's `src/shared/constants/`. Scope feature-specific copy to its owner.

Frontend services under `apps/web/src/service/` own Axios requests, cancellation, response validation and error normalization. TanStack Query owns server state and its typed pending, success and error states. Use stable resource keys including any filters. Explicit refreshes and successful mutations invalidate affected keys. The fixed snapshot stays fresh until invalidated.

Define wire DTOs in `packages/contracts` using JSON-compatible values. Backend handlers construct typed DTOs and serialize them with Express `response.json()`. Keep dates on the wire as ISO strings and preserve nulls for missing values. Axios parses the JSON on receipt. Validate the fields a frontend service consumes with Zod in `service/dto/`, then map the validated DTO to a frontend model in `models/`. For the snapshot, the mapper converts calendar dates to UTC `Date` values and the query cache holds the model. Components consume the model and format it for display. Use explicit mapping for outgoing request DTOs when a write endpoint needs one. The current JSON flow uses Axios, Express, and Zod for serialization, parsing, and validation.

Lazy-load feature boundaries with a local Suspense fallback. Match a skeleton to the region awaiting data, keep existing content during refresh, and use an inline error with retry for an initial load failure. Use an accessible toast for a background refresh failure when cached content is still available.

## 3. Avoid unnecessary dependencies

- Do not add Zustand unless shared UI state becomes genuinely complex. React state/context plus TanStack Query should be enough initially.
- Do not add D3 in addition to ECharts unless a specific visualisation cannot be implemented cleanly in ECharts.
- Do not add a component library on top of shadcn/Radix without a clear need.
- Do not add a DI framework. Use constructor injection/manual composition.
- Do not add ORM or database drivers.
- Do not add a CSS animation library for the ambient background; CSS/SVG is sufficient.
- Avoid multiple date libraries. Select one small, actively maintained library only if native date handling becomes cumbersome.

## 4. Architecture patterns

Use patterns where they solve a real problem:

- **Layered architecture:** routes/controllers, services and repository.
- **Repository:** isolates JSON data access from business logic.
- **Service layer:** owns filtering, aggregations and insights.
- **Manual dependency injection:** compose repository and services in one application composition root.
- **DTO/schema validation:** validates API inputs and shapes responses.
- **Mapper:** converts external snake_case records to internal camelCase models.
- **Middleware:** central error handling, request logging and security headers.
- **Component composition + custom hooks:** reusable frontend behaviour.

Do not introduce factories, singletons, event buses, CQRS or microservice patterns without a demonstrated requirement.

## 5. Suggested repository structure

Keep this structure proportionate. Do not create empty folders solely to match the diagram.

```text
pulseops/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── charts/
│   │   │   │   ├── filters/
│   │   │   │   └── ui/
│   │   │   ├── features/
│   │   │   │   ├── overview/
│   │   │   │   ├── services/
│   │   │   │   └── insights/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   ├── styles/
│   │   │   └── main.tsx
│   │   └── package.json
│   └── api/
│       ├── src/
│       │   ├── config/
│       │   ├── routes/
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── repositories/
│       │   ├── middleware/
│       │   ├── validators/
│       │   ├── mappers/
│       │   ├── data/
│       │   ├── app.ts
│       │   └── server.ts
│       └── package.json
├── packages/
│   ├── contracts/
│   │   └── src/
│   └── config/
│       ├── eslint/
│       └── typescript/
├── data/
│   └── service-usage.json
├── docs/
│   ├── plan/
│   ├── design/ui/
│   └── engineering/data/data-quality.md
├── .github/workflows/
├── .husky/
├── .env.example
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.base.json
└── README.md
```

## 6. Backend responsibilities

- Load and validate the source JSON once.
- Keep the original source file immutable.
- Normalize external data through explicit mapping.
- Apply documented data-quality policy.
- Filter, sort and aggregate records.
- Generate deterministic insights.
- Validate query parameters.
- Return stable response DTOs.
- Centralise error handling.

Do not let controllers contain aggregation logic.

## 7. Frontend responsibilities

- Render responsive page shell and design system.
- Own transient UI state such as open drawer and selected chart metric.
- Keep server data in TanStack Query.
- Keep shareable filters in URL query parameters where practical.
- Derive visualisations from API responses; do not reimplement business calculations in components.
- Handle loading, error, empty and partial-data states.

## 8. Runtime and environment configuration

Use standard `NODE_ENV` values only: `development`, `test`, `production`.

If environment-specific deployment configuration is needed, use a separate `APP_ENV` such as `development`, `qa`, `staging`, `production`. Do not create four separate deployed environments for this assignment unless there is a real need.

Provide `.env.example` with documented variables. Never commit secrets. For a single-service deployment, configure the frontend API base path as relative `/api/v1` to avoid environment-specific hard-coded URLs.

## 9. Scripts and developer experience

Root scripts should provide predictable commands:

- `pnpm dev` — run web and API in development.
- `pnpm build` — build all workspaces.
- `pnpm lint` — lint all workspaces.
- `pnpm format:check` — verify formatting.
- `pnpm typecheck` — type-check all workspaces.
- `pnpm test` — run automated tests when introduced in final testing sprint.
- `pnpm check` — run all available quality gates.
- `pnpm start` — start production API/static server.

The exact workspace orchestration may use pnpm filters or a lightweight task runner only if needed. Avoid adding Turborepo/Nx for this small project unless the agent can justify the added complexity.
