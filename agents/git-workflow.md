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

## Starting work

- Before any new change, be on an up-to-date `develop`, or create the typed branch from `develop`.
- Do not continue on a finished feature branch. A merged task branch is history; new work starts from `develop`.
- Update local `develop` first: `git fetch origin` and `git checkout develop && git pull`.
- Then create the branch: `git checkout -b <type>/<short-name> develop`.
- If the working tree has unrelated drafts, leave them out of the new branch commit.

## Change summary

Before every commit, and again before opening a pull request, write a summary. Do this before `git add`, `git commit`, or `gh pr create`. When the commit and the PR are the same change, one summary covers both.

The summary states:

- **Files:** every path that will be committed or included in the PR.
- **Branch:** the typed branch name.
- **Target:** the base branch. Pull requests target `develop`.
- **Description:** what the branch changes and why, in one or two sentences.

## Commits

- Keep commit messages short and descriptive.
- Prefer imperative mood: `Add todolist domain`, `Fix postgres connection`.
- One logical change per commit when practical.
- Write the change summary before the commit.

## Pull requests

- Every new feature must land through a pull request.
- Do not push commits directly to `develop` or `main`.
- Open the PR from a typed branch into `develop`.
- Keep PRs focused; one feature or fix per PR when possible.
- Write the change summary before opening the PR. The PR title and body match that description.
