# PulseOps

PulseOps is a Service Intelligence Dashboard for operations leads reviewing traffic, reliability and latency across eight services. The current application includes a responsive overview shell, a dataset details panel, and an Express analytics API with shared TypeScript contracts.

## Run locally

Install Node.js 26 LTS and pnpm 11.25.0, then run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the [frontend](http://localhost:5173) or the [API health endpoint](http://localhost:3000/health). Vite prints the effective frontend URL at startup. To work on one application, use `pnpm dev:web` or `pnpm dev:api`.

The API listens on port 3000 by default. To override it, set `PORT` in your shell or copy [.env.example](.env.example) to `.env` at the root and edit it. Shell values take precedence. Vite uses the same port setting to proxy `/api` in development. Run both apps to load the dataset details in the overview.

## Workspace

| Path                 | Responsibility                                                    |
| -------------------- | ----------------------------------------------------------------- |
| `apps/web`           | React entry point, app component and base styles, bundled by Vite |
| `apps/api`           | Express application, HTTP listener, health route and controller   |
| `packages/contracts` | Type-only exports shared at compile time                          |
| `docs/plan`          | Approved architecture, API conventions and delivery plan          |
| `docs/design/ui`     | Design reference screens and source assets                        |

`GET /health` returns HTTP 200 with `{"status":"ok"}`. It reports that the API can serve requests. The listener is separate from the Express application so tests can bind an ephemeral port.

The versioned usage API serves summary, trend, service, insight, and data quality responses from the bundled dataset. See the [API documentation](docs/engineering/api/usage-api.md) for supported filters and smoke-test commands.

## Commands

| Command                            | Action                                                      |
| ---------------------------------- | ----------------------------------------------------------- |
| `pnpm dev`                         | Run the Vite and API watchers together                      |
| `pnpm dev:web`, `pnpm dev:api`     | Run one application                                         |
| `pnpm typecheck`                   | Check every workspace with strict TypeScript                |
| `pnpm lint`                        | Run ESLint                                                  |
| `pnpm format`, `pnpm format:check` | Apply or check Prettier formatting                          |
| `pnpm test`                        | Run the HTTP health contract test                           |
| `pnpm build`                       | Build the web bundle and compile the API                    |
| `pnpm start`                       | Serve the compiled API and built frontend from the API port |
| `pnpm check`                       | Run lint, formatting, type checks, tests and builds         |
| `pnpm prepare`                     | Install the repository's Husky hooks                        |

Run `pnpm build` before `pnpm start`. The default production entry page is available at [localhost:3000](http://localhost:3000).

## Development workflow

Husky runs lint-staged before commits and Commitlint validates Conventional Commit messages. GitHub Actions installs from the lockfile and runs the same quality gates on pull requests and pushes to `develop` and `main`.

The [project plan](docs/plan/README.md) describes the source dataset and planned dashboard features. See the [architecture](docs/plan/01-architecture-and-stack.md) for package boundaries and the [design system](docs/plan/02-design-system-responsive-ui.md) for UI conventions.

[Repository](https://github.com/om-prakash-k/pulse-ops) · [MIT license](LICENSE)
