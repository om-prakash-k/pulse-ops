# PulseOps — AI-Agent Development Pack

This folder contains the project specification and sprint instructions for building **PulseOps**, a responsive service-usage and operational analytics dashboard.

The instructions are deliberately **AI-agent agnostic**. They can be used with Claude Code, Codex, Antigravity, or another coding agent. Do not assume a particular agent CLI, IDE, memory feature, or proprietary workflow.

## Confirmed product direction

- Structured, information-hierarchical dashboard.
- Dark-first visual theme.
- Moderate glass finish: translucent surfaces, subtle borders and glossy highlights.
- Deep navy background with restrained cyan/violet ambient gradients.
- Decorative heartbeat/ECG motif, not fake live telemetry.
- Desktop, tablet and mobile responsiveness built in from the first UI sprint.
- Free/open-source dependencies and hosting where practical.
- No database or authentication for this fixed, read-only dataset.
- Sprint-by-sprint implementation with reviewable commits.
- Comprehensive test suite in the final testing sprint; earlier sprints still run lint, typecheck and build checks.

## Source requirements

The original assignment brief lives in [`docs/requirement/assignment-brief.md`](../requirement/assignment-brief.md), with a traceability table mapping each requirement to its sprint. Read it first. Everything in this folder elaborates that brief. When a plan document goes beyond the brief, treat the extra scope as optional.

## Document map

| File | Purpose |
|---|---|
| `../requirement/assignment-brief.md` | Original brief (source of truth for scope) and requirement traceability |
| `00-project-overview.md` | Product scope, user needs, functional and non-functional requirements |
| `01-architecture-and-stack.md` | Architecture, technology choices, project structure and engineering rules |
| `02-design-system-responsive-ui.md` | Exact visual tokens, layout, responsive behaviour, interactions and accessibility |
| `03-data-model-api-contracts.md` | Source data, data-quality rules, metrics, filters and API contract |
| `04-sprint-plan.md` | Sprint sequence, dependencies, deliverables, acceptance criteria and commit boundaries |
| `05-ai-agent-operating-guide.md` | General instructions for any AI coding agent; token-efficient execution protocol |
| `06-testing-deployment-and-submission.md` | Final test strategy, CI, deployment and submission checklist |

## How to use this pack

1. Give the agent `../requirement/assignment-brief.md`, `00-project-overview.md`, `01-architecture-and-stack.md`, `02-design-system-responsive-ui.md`, `03-data-model-api-contracts.md` and `05-ai-agent-operating-guide.md` for initial planning.
2. Ask it to execute **Sprint 0 only** from `04-sprint-plan.md`.
3. Review the output and commit it before starting the next sprint.
4. For each later sprint, provide the sprint section plus the relevant specification files. Do not ask the agent to implement all sprints at once.
5. Run the checks defined in the sprint and in `06-testing-deployment-and-submission.md`.

## Source dataset

`https://hiring.safeai.global/datasets/service-usage.json`

The source is a fixed JSON array. Copy it into the repository as `data/service-usage.json` during Sprint 0 and retain the original file unchanged. Record the retrieval date and checksum in the data-quality report. Do not edit source records to make charts look cleaner.

## Important accuracy rule

The mockup concepts previously reviewed are visual references only. Any example numbers, dates, service labels or insights shown in generated concept art are placeholders. The application must derive all displayed values from the source dataset and the agreed data-quality rules.
