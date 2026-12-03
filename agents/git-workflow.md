# Git workflow

Follow standard Git hygiene for every change.

## Branch names

Use short, descriptive names with a type prefix:

- `feat/` new feature
- `fix/` bug fix
- `docs/` documentation only
- `chore/` maintenance, tooling, cleanup
- `ci/` pipelines and automation
- `refactor/` internal restructuring without behavior change
- `test/` tests only

Examples: `feat/todolist-crud`, `docs/architecture`, `chore/start-script`.

## Commits

- Keep commit messages short and descriptive.
- Prefer imperative mood: `Add todolist domain`, `Fix postgres connection`.
- One logical change per commit when practical.

## Pull requests

- Every new feature must land through a pull request.
- Do not push commits directly to `main`.
- Open the PR from a typed branch into `main`.
- Keep PRs focused; one feature or fix per PR when possible.
