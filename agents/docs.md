# Documentation updates

Keep docs in sync with the system.

## When to update docs

Update documentation whenever a change adds, removes, or alters behavior that affects:

- Architecture or system boundaries
- Folder structure or app layout
- Tech stack, dependencies, or runtime services
- Public APIs, routes, or contracts
- Setup, bootstrap, or operational workflows
- Domains, backlog meaning, or product behavior described in docs

## Required actions

1. Identify which docs are impacted (`docs/architecture.md`, `docs/backlog.md`, `README.md`, `agents/*`, env samples, compose files, and related notes).
2. Update those docs in the same change set as the code.
3. Prefer precise edits over rewriting everything.
4. If architecture diagrams or stack tables become wrong, fix them immediately.
5. Do not leave stale docs after a behavior or structure change.

## Do not skip

- "Small" changes that still change how the system works
- Renames, removals, or replacements of services, domains, or entrypoints
- New bootstrap commands or environment variables
