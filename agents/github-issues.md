# GitHub issues from backlog

Use `docs/backlog.md` as the single source of truth for product work.

## Rules

1. Every backlog task must have a stable ID (`BL-001`, `BL-002`, ...).
2. When creating a GitHub issue, use the same title as the backlog task.
3. Put the backlog task link in the issue body as the description source.
4. Do not copy the full requirements into the issue when the backlog already has them.
5. Keep one truth: change requirements in `docs/backlog.md`, then update the issue link/title if needed.

## Issue body template

```markdown
## Backlog

- ID: BL-XXX
- Source: https://github.com/<org>/<repo>/blob/main/docs/backlog.md#<anchor>

Requirements live in the backlog. Use that file as the only description source.
```

## Workflow

1. Read `docs/backlog.md`.
2. Ensure the task has an ID and a clear heading.
3. Create the GitHub issue with the same name.
4. Link the issue back to the backlog task section.
5. Prefer project board issues tied to that backlog ID.
