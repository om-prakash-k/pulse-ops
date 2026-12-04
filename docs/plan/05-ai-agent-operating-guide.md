# 05 — General AI-Agent Operating Guide

## 1. Agent neutrality

These instructions apply to any AI coding agent, including Claude Code, Codex, Antigravity or another tool.

Do not assume:
- A specific CLI command.
- A specific IDE or editor.
- A specific agent memory mechanism.
- A proprietary planning or sub-agent feature.
- That the agent can see files not explicitly provided or available in the repository.

Use the agent's normal repository-aware workflow. Ask for confirmation before destructive operations.

## 2. Source of truth

Read the relevant project documents before implementation:
- `../requirement/assignment-brief.md` (the original brief and the source of truth for scope)
- `00-project-overview.md`
- `01-architecture-and-stack.md`
- `02-design-system-responsive-ui.md`
- `03-data-model-api-contracts.md`
- `04-sprint-plan.md`
- `06-testing-deployment-and-submission.md`

If instructions conflict:
1. User's latest explicit instruction.
2. The assignment brief, then project requirements and approved design. Design images use placeholder metrics, so follow the data where they disagree.
3. Data/API contracts.
4. Sprint scope.
5. Agent preference.

Do not silently change an agreed architectural or data policy. Explain the issue and propose the smallest correction.

## 3. Sprint execution protocol

For each sprint:

1. Inspect the current repository state, branch and existing changes.
2. Read the sprint scope and its dependencies.
3. Summarise the intended implementation in a short plan.
4. Identify any missing decisions. Ask only if the missing decision blocks correct implementation; otherwise choose the simplest documented option and record it.
5. Implement only the current sprint.
6. Run the checks required for that sprint.
7. Review the diff for unrelated changes, generated noise, secrets and accidental source-data edits.
8. Report completion with:
   - Summary.
   - Files changed.
   - Architectural decisions.
   - Commands run and actual results.
   - Known limitations.
   - Suggested conventional commit message.
9. Stop and wait for user review before the next sprint.

Do not execute multiple sprints in one request unless the user explicitly asks.

## 4. Token and context efficiency

- Read only the documents and source files relevant to the current sprint.
- Do not repeatedly print entire files or dependency trees.
- Inspect targeted files and concise diffs.
- Avoid re-explaining already approved decisions.
- Keep implementation plans short and task-oriented.
- Do not create redundant documentation.
- Group new engineering documents by subject under `docs/engineering/`, such as `data/` for dataset findings. Create a subject folder when its first document is needed. Keep private work-in-progress notes in the ignored `tmp/progress.md`.
- Do not generate broad speculative abstractions.
- Prefer a small number of cohesive files over excessive micro-files.
- Do not perform full test-suite implementation until Sprint 6; earlier work still needs basic quality checks.
- If context is running low, write a concise handoff note containing current sprint, completed work, changed files, commands/results, outstanding issues and next exact task.

## 5. Engineering rules

- TypeScript strict mode; do not silence errors with `any`, `@ts-ignore` or unsafe casts without a documented reason.
- Follow the [TypeScript and UI copy conventions](01-architecture-and-stack.md#typescript-across-the-repository) for new and modified code.
- Validate source data and external query parameters at runtime.
- Keep business logic out of route handlers and React components.
- Use explicit DTOs and mappers.
- Keep source JSON immutable.
- Do not hard-code dashboard metrics, service trends or insights.
- Do not duplicate business calculations in frontend.
- Use one shared filter contract and consistent filter semantics.
- Handle null, zero, missing and invalid values distinctly.
- Use accessible controls and semantic HTML.
- Keep responsive design in scope for every UI component.
- Respect `prefers-reduced-motion`.
- Avoid paid or proprietary dependencies.
- Verify licences and compatibility for new dependencies.
- Pin dependencies through the lockfile.
- Avoid adding packages without explaining why.

## 6. Git discipline

- Never overwrite or discard user changes.
- Check `git status` before editing and before committing.
- Do not force-push, amend published commits, reset hard or delete branches without explicit approval.
- Keep each sprint's changes logically grouped.
- Use Conventional Commit messages.
- Do not bypass hooks or CI to make a commit pass.
- Do not commit generated build output, local environment files or secrets.
- Do not commit the dataset after modifying it; it must remain the original downloaded source.

Suggested commit pattern:
- `docs: ...`
- `chore: ...`
- `feat(api): ...`
- `feat(ui): ...`
- `feat(dashboard): ...`
- `feat(insights): ...`
- `test: ...`

## 7. Definition of done for every sprint

- Scope completed or exceptions documented.
- Relevant checks actually run and pass.
- No unrelated changes.
- No unresolved TypeScript errors.
- No broken local run command.
- No fabricated data or test results.
- Diff reviewed.
- Completion report provided.
- User approval requested before next sprint.

## 8. Do not do

- Do not build the entire application in one pass.
- Do not add a database, authentication, microservices or Kubernetes without explicit approval.
- Do not create empty pages for navigation items.
- Do not add fake real-time indicators.
- Do not silently discard conflicting records.
- Do not turn missing measurements into zero.
- Do not use unverified placeholder metrics in the UI.
- Do not over-engineer dependency injection or state management.
- Do not introduce paid services or assets.
- Do not claim deployment, tests or commits succeeded unless the tool output confirms it.
