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
| Runtime | Node.js 24 LTS | Supported LTS runtime; verify current patch at setup |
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
