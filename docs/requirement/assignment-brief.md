# Assignment brief — source requirements

This is the original take-home brief that PulseOps answers. It is the **top-level source of requirements** for the project. The plan documents in [`docs/plan/`](../plan/README.md) expand it into scope, architecture, design and sprints. If they conflict with this brief, this brief wins, after the user's latest explicit instruction.

## Original brief (verbatim)

> **Your take-home: A dashboard someone can act on**
> About 60 min
>
> Full-stack work here is mostly turning imperfect data into a screen someone can decide from.
>
> An operations lead has thirty days of usage data for eight services, and ten minutes each morning. Build the page they open first.
>
> Heads up: the data has a few rough edges. Handle the ones you notice and tell us what you did; you don't need to find them all.
>
> **The core** — all we need
>
> - A small API that serves the data and a page that shows it
> - Two or three numbers that would help someone decide something
> - A filter by service
>
> **Stretches** — optional
>
> - A date range filter and search
> - Something the page points out on its own, like a service that's getting worse
> - A test for the data handling
>
> **Good to know**
>
> - Any stack
> - One command to run it
>
> The core is all we need. The stretches are optional, and skipping them does not count against you.
>
> Use Codex to build it. If you're unsure where to start, ask it to read the brief and propose a plan, then push back on the plan.
>
> Aim for about an hour. If you get stuck or run out of time, submit what you have and tell us where you stopped.
>
> Put it in a public Git repository, with no secrets or employer code in it.
>
> Download `service-usage.json`
>
> **A good submission**
>
> - It runs with one command
> - It has a test or two
> - We can follow what you did
> - You tell us one thing you'd change
>
> **What we read for**
>
> - Does it run?
> - Can we follow it?
> - Did you check your own work?
> - Can you tell us what you'd do differently?

## Requirement traceability

Status is relative to the sprint plan in [`04-sprint-plan.md`](../plan/04-sprint-plan.md).

| Requirement                                         | Kind         | Where PulseOps meets it                                                                                         | Status                                |
| --------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| The page the operations lead opens first            | Core         | `#/dashboard` is the default route. Filters, KPIs and the attention card come first.                            | Done (Sprints 4 and 5)                |
| Small API that serves the data                      | Core         | Express API under `/api/v1` ([usage API](../engineering/api/usage-api.md))                                      | Done (Sprint 2)                       |
| Page that shows it                                  | Core         | React dashboard, services and data source pages                                                                 | Done (Sprint 4)                       |
| Two or three decision numbers                       | Core         | Total requests, weighted error rate and mean daily P95, with definitions                                        | Done (Sprint 4)                       |
| Filter by service                                   | Core         | Shared filter bar, synced to the URL                                                                            | Done (Sprint 4)                       |
| Handle the data's rough edges and say what was done | Core         | Data-quality policy in the [data quality report](../engineering/data/data-quality.md), shown on `#/data-source` | Done (Sprints 0, 2 and 4)             |
| Date range filter and search                        | Stretch      | 7, 14 and 30-day presets, custom range and debounced search                                                     | Done (Sprint 4)                       |
| Something the page points out on its own            | Stretch      | Deterministic deterioration insights: attention card, service health and Insights page                          | Done (Sprint 5)                       |
| A test for the data handling                        | Stretch      | API tests reconcile the documented acceptance values                                                            | Done (Sprint 2); expanded in Sprint 6 |
| One command to run it                               | Good to know | `pnpm dev` (development) and `pnpm start` (production)                                                          | Done (Sprint 1); verified in Sprint 7 |
| Public Git repository, no secrets                   | Submission   | Repository hygiene and `.env.example`                                                                           | Sprint 7                              |
| We can follow what you did                          | Submission   | README, plan docs, engineering docs and conventional commits                                                    | Ongoing; README in Sprint 7           |
| One thing you'd change                              | Submission   | README "What I'd change" section                                                                                | Sprint 7                              |

## Scope decisions taken from this brief

- **Stretch boundaries.** Features that the brief does not ask for are left out unless they make a requirement clearer. For example, CSV export was considered for Sprint 5 and dropped because the brief does not mention exporting.
- **"Getting worse" is the insight focus.** Insights flag deterioration in error rate and P95 latency only. A service without an alert is labelled **Stable**, not "Healthy", because the rules do not prove overall health.
- **Ten-minute review.** The highest-priority insight sits near the top of the dashboard, so the answer to "what needs attention?" needs no navigation.
