# Testing and linting

Commands and tools used to test and standardize code in upLive.

## Backend (`apps/api`)

| Tool | Command | What it covers |
| --- | --- | --- |
| RSpec | `cd apps/api && bundle exec rspec` | Request/API specs, including OpenAPI examples |
| RSpec (one file) | `cd apps/api && bundle exec rspec spec/requests/health_spec.rb` | Health endpoint behavior and swagger path docs |
| RuboCop | `cd apps/api && bin/rubocop` | Ruby style and Rails conventions (`rubocop-rails-omakase`) |
| RuboCop autofix | `cd apps/api && bin/rubocop -A` | Auto-correct safe style offenses |
| OpenAPI generate | `cd apps/api && bundle exec rake rswag:specs:swaggerize` | Builds `swagger/v1/swagger.yaml` from request specs |

### What backend tests check today

- `spec/requests/health_spec.rb`: `GET /up` returns 200 and is documented in Swagger.
- `spec/models/task_spec.rb`: ActiveRecord validations, planner enums, completion timestamps, per-user position.
- `spec/tasks/*_spec.rb`: use cases, `ListQuery`, and repository filters/sort scoped by `user_id`.
- `spec/requests/tasks_spec.rb`: task CRUD + filters + reorder for the signed-in user (cross-user ids → 404) and OpenAPI docs.
- `spec/requests/auth_spec.rb`: sign-up/sign-in/sign-out, `/me`, verification, password flows.
- `spec/auth/sign_in_spec.rb`: sign-in use case with repository doubles.
- `spec/requests/auth_swagger_spec.rb`: Auth OpenAPI paths for sign-up, sign-in, `/me`, and sign-out.
- `spec/requests/auth_account_swagger_spec.rb`: Auth OpenAPI paths for email verification, password reset, password change, and account deletion.
- `spec/requests/habits_swagger_spec.rb`: Habits OpenAPI paths for CRUD, reorder, and overview.
- `spec/requests/habit_logs_swagger_spec.rb`: Habit check-in and stats OpenAPI paths.
- `spec/requests/exercises_swagger_spec.rb`: Exercise OpenAPI paths.
- `spec/requests/routines_swagger_spec.rb`: Routine OpenAPI paths.
- `spec/requests/routine_covers_swagger_spec.rb`: Routine cover upload and image OpenAPI paths.
- `spec/requests/workout_sessions_swagger_spec.rb`: Workout session OpenAPI paths.
- `spec/habits/streak_calculator_spec.rb`: habit streak pure rules.
- `spec/habits/history_builder_spec.rb`: month day statuses (completed/missed/skipped/pending/upcoming).
- `spec/habits/completion_rate_calculator_spec.rb`: rolling scheduled-day completion rates.
- `spec/requests/habits_spec.rb`: habit CRUD, category, ownership, check-ins, local `today` counts, archive filter, stats, overview.
- `spec/requests/workouts_spec.rb`: exercises/routines (GIF, muscle group, how-to, show, cover upload), starter cardio libraries with character demo GIFs, sports without a demo GIF, a known custom exercise name filled with a matching GIF, starter edits kept on the next list, deleting a session-history exercise, start session from routine, previous/suggested load, auto-complete a set when required numbers are filled (weight/reps or intensity/time), complete with routine target sync, ownership, and account deletion after a routine and session exist.
- `spec/workouts/last_performance_spec.rb`: pure domain rules for per-set previous maps and next-load snapshots.
- `spec/workouts/session_habit_link_spec.rb`: pure use-case tests for `CompleteSession` and `CancelSession` interacting with `HabitCheckInPort` doubles.
- `spec/requests/workout_session_finish_spec.rb`: zero reps are rejected and Finish still completes an in-progress session without writing an invalid routine target.
- `spec/requests/workout_session_previous_spec.rb`: per-set previous values scoped to the same routine while new session sets stay empty.
- `spec/requests/workout_habit_link_spec.rb`: linking a routine to a habit, auto check-in respecting `schedule_days` and `target_per_day`, extra same-day sessions, safe undo on cancel, foreign habit rejection, and habit deletion nullification.
- `spec/requests/workout_plan_spec.rb`: rest days, rest cleared when a session starts, and next-load suggestions that do not auto-apply.
- `spec/requests/workout_plan_swagger_spec.rb`: rest-day and next-load OpenAPI paths.

## Frontend (`apps/web`)

| Tool | Command | What it covers |
| --- | --- | --- |
| Vitest (watch) | `cd apps/web && npm test` | Unit/component tests in watch mode |
| Vitest (CI) | `cd apps/web && npm run test:run` | One-shot test run |
| ESLint | `cd apps/web && npm run lint` | TypeScript/React style and hooks rules |
| Typecheck | `cd apps/web && npm run typecheck` | TypeScript types via React Router + `tsc` |

### What frontend tests check today

- `app/tasks/infrastructure/http-task-gateway.test.ts`: Axios gateway list/create/reorder calls.
- `app/tasks/application/create-task.test.ts`: use case delegates to a fake `TaskGateway`.
- `app/tasks/domain/task-input-schema.test.ts`: Zod task input validation.
- `app/tasks/ui/task-form.test.tsx`: form submit and Zod field errors.
- `app/auth/domain/auth-schemas.test.ts`: sign-up/sign-in Zod rules.
- `app/habits/domain/habit-input-schema.test.ts`: habit title and weekday schedule validation.
- `app/habits/domain/habit-schedule.test.ts`: short schedule labels for every day, weekdays, and custom days.
- `app/habits/domain/habit-templates.test.ts`: ready habit catalog is unique, validates, detects an already added title, and filters by title and category.
- Habits UI routes: `/habits` lists habits; `/habits/new` shows a ready-habit gallery with up to 5 cards per column, search, category filter, and a "Create custom habit" modal (`app/habits/ui/habit-create-page.test.tsx`).
- `app/habits/domain/habit-stats.test.ts`: habit stats DTO Zod parsing.
- `app/workouts/domain/workout.test.ts`: exercise, routine, and session DTO Zod parsing, including routine `cover_url`.
- `app/workouts/ui/cover-file.test.ts`: cover upload rejects files over 2 MB and non PNG/JPEG/WebP types.
- `app/workouts/ui/routine-schedule.test.ts`: today scheduling and planned weekdays for the home week strip.
- `app/workouts/domain/workout.test.ts` also parses rest-day and next-load DTOs.
- `app/workouts/domain/rest-timer.test.ts`: pure rest timer countdown, pause/resume, `±15s` adjustments, preset durations, and per-set previous formatting.
- `app/workouts/ui/session-logger.test.tsx`: read-only per-set previous hints with empty inputs, rest timer auto-start on set completion, and reload restoration from `localStorage`.
- `app/workouts/ui/completed-today-card.test.tsx`: undo confirmation on completed workout sessions.
- `app/components/paginator.test.tsx`: shared page range and next navigation.
- `app/components/back-button.test.tsx`: back navigation uses in-app history when present and falls back to `fallbackTo` otherwise.

## Suggested local checklist

```bash
# API
cd apps/api && bundle exec rspec && bin/rubocop

# Web
cd apps/web && npm run test:run && npm run lint && npm run typecheck
```

## CI

GitHub Actions runs the same checks on pull requests and pushes to `main` via `.github/workflows/ci.yml`:

- **API tests**: PostgreSQL service, `bin/rubocop`, `bundle exec rspec`
- **Web tests**: `npm run lint`, `npm run test:run`, `npm run typecheck`
