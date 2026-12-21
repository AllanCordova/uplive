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
- `spec/requests/teacher_spec.rb`: teacher user list, 403 for members, creating a routine on another user, and access-link permission.
- `spec/requests/teacher_routines_spec.rb`: teacher list, show, and delete of a student's routines, 403 for members, and 404 for a missing user or a routine on another account.
- `spec/requests/access_links_spec.rb`: redeeming a teacher access link creates a persistent session, and an unknown token is rejected.
- `spec/teacher/create_user_routine_spec.rb`: teacher create-routine use case with repository doubles.
- `spec/teacher/user_routines_spec.rb`: teacher list, show, and delete routine use cases with doubles.
- `spec/teacher/create_access_link_spec.rb`: teacher access-link use case with repository doubles.
- `spec/auth/redeem_access_link_spec.rb`: access-link redeem use case with repository doubles.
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
- `spec/requests/workouts_spec.rb`: exercises/routines (GIF, muscle group, how-to, show, cover upload), starter cardio libraries with character demo GIFs (and `supports_distance: true` except `Jump Rope`), sports without a demo GIF, a known custom exercise name filled with a matching GIF, built-in starter exercises protected against edit/delete (`422`), custom exercise edit/delete, deleting a session-history exercise, start session from routine, previous/suggested load, auto-complete a set when required numbers are filled (weight/reps or intensity + time/distance), complete with routine target sync, ownership, and account deletion after a routine and session exist.
- `spec/requests/starter_catalog_spec.rb`: matching custom catalog names become built-in and undeletable, and a custom exercise can be saved with `home: true`.
- `spec/workouts/last_performance_spec.rb`: pure domain rules for per-set previous maps (including cardio `distance_km`) and next-load snapshots.
- `spec/workouts/session_habit_link_spec.rb`: pure use-case tests for `CompleteSession` and `CancelSession` interacting with `HabitCheckInPort` doubles.
- `spec/requests/workout_session_finish_spec.rb`: zero reps are rejected and Finish still completes an in-progress session without writing an invalid routine target.
- `spec/requests/workout_session_previous_spec.rb`: per-set previous values scoped to the same routine while new session sets stay empty.
- `spec/requests/workout_habit_link_spec.rb`: linking a routine to a habit, auto check-in respecting `schedule_days` and `target_per_day`, extra same-day sessions, safe undo on cancel, foreign habit rejection, and habit deletion nullification.
- `spec/requests/workout_plan_spec.rb`: rest days and rest cleared when a session starts.
- `spec/requests/workout_plan_swagger_spec.rb`: rest-day OpenAPI paths.
- `spec/nutrition/macro_scaling_spec.rb`: pure domain tests for nutritional scaling and `SearchExternalFoods` port delegation, including live one-character queries.
- `spec/nutrition/catalog_sync_spec.rb`: diary search reads curated staples (200 g cooked rice is 256 kcal), filters fruit, dairy, and salad, and hides packaged catalog rows. `SyncCatalogFoods` still imports in batches.
- `spec/nutrition/saved_meal_spec.rb`: pure domain tests for per-serving recipe totals, serving-multiplier scaling, `CreateSavedMeal`, and `LogSavedMeal` with fake repositories.
- `spec/nutrition/adaptive_calories_spec.rb`: pure domain tests for EMA `WeightTrendCalculator` smoothing and `AdaptiveCalorieCalculator` (insufficient data gate, TDEE estimation, safe `±250 kcal` cap, non-mutating suggestions).
- `spec/requests/nutrition_spec.rb`: nutrition goals, scaled frozen meal entries, portion rescaling, Quick Add, copy meals, recent food ordering, ownership isolation, and account deletion cleanup.
- `spec/requests/nutrition_swagger_spec.rb`: Nutrition OpenAPI paths for goals, foods, external search, daily diary, entries, and copy.
- `spec/requests/saved_meals_spec.rb`: saved meal CRUD, serving-multiplier logging, historical immutability, deleted-food snapshot preservation, ownership isolation, and account deletion cleanup.
- `spec/requests/saved_meals_swagger_spec.rb`: Saved Meals OpenAPI paths (`/saved_meals`, `/saved_meals/{id}`, `/saved_meals/{id}/log`).
- `spec/requests/body_weights_spec.rb`: unique daily weight upsert, EMA trend listing, adaptive calorie suggestion without auto-apply, goal direction/rate updates, ownership isolation, and account deletion cleanup.
- `spec/requests/body_weights_swagger_spec.rb`: Body Weights & Adaptive Nutrition OpenAPI paths (`/nutrition/body_weights`, `/nutrition/body_weights/{date}`, `/nutrition/adaptive_suggestion`).
- `spec/performance/energy_balance_spec.rb`: MET run estimate, capped strength duration, basal, optional target bump, and missing weight.
- `spec/performance/strength_progress_spec.rb`: volume score, load increases, the 1.1 protein bonus, and 7-day muscle colors.
- `spec/requests/performance_spec.rb`: settings, week balance, diary target bump without rewriting the goal, ownership, and account deletion.
- `spec/requests/performance_strength_spec.rb`: 28-day strength score, ignored in-progress sessions, and ownership.
- `spec/performance/sport_level_spec.rb`: practice level is `floor(sqrt(hours))`, so 18 hours is level 4.
- `spec/requests/performance_sports_spec.rb`: logged cardio duration levels the activity, strength and other users are ignored, and a distance or duration goal completes from that workout.
- `spec/performance/life_attributes_spec.rb`: season attribute scale, rust after 14 quiet days, and a nutrition day inside 10% of the calorie target.
- `spec/requests/performance_life_spec.rb`: Season 1 opens on first read, strength rusts until a rest day, and closing a season freezes the report.
- `spec/requests/performance_swagger_spec.rb`: Performance OpenAPI paths (`/performance/settings`, `/performance/energy_balance`, `/performance/strength`).
- `spec/objectives/habit_plan_spec.rb`, `routine_plan_spec.rb`, `nutrition_plan_spec.rb`: offer habits, training splits, injuries, diet filters, and calorie scaling.
- `spec/requests/objectives_spec.rb`: pending profile, dismiss, one-shot apply into habits/routines/nutrition, and a completed profile that does not apply again.
- `spec/requests/objectives_swagger_spec.rb`: Objectives OpenAPI paths (`/objectives`, `/objectives/apply`).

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
- `app/auth/ui/mobile-tab-bar.test.tsx`: mobile bottom tabs (`Home`, `Habits`, `Workouts`, `Nutrition`, `More`), the More sheet links, and active tab highlighting. Members do not see Teacher.
- `app/teacher/domain/parse-llm-routine.test.ts`: LLM JSON parsing, fenced payloads, unmatched exercise names, one weekday or a list of day routines, and prompt contents.
- `app/teacher/ui/teacher-routine-list.test.tsx`: teacher workout list links to a student routine and deletes after confirmation.
- `app/teacher/ui/teacher-user-list.test.tsx`: teacher user rows keep a `...` overflow button instead of inline actions.
- `app/teacher/ui/teacher-user-actions-modal.test.tsx`: the user actions modal links to workouts and creates an access link.
- `app/components/action-menu.test.tsx`: overflow menu actions and destructive confirm.
- `app/components/weekday-picker.test.tsx`: weekday toggle order and pressed state.
- `app/habits/domain/habit-input-schema.test.ts`: habit title and weekday schedule validation.
- `app/habits/domain/habit-schedule.test.ts`: short schedule labels for every day, weekdays, and custom days.
- `app/habits/domain/habit-templates.test.ts`: ready habit catalog is unique, validates, detects an already added title, and filters by title and category.
- Habits UI routes: `/habits` lists habits; `/habits/new` shows a ready-habit gallery with up to 5 cards per column, search, category filter, and a "Create custom habit" modal (`app/habits/ui/habit-create-page.test.tsx`).
- `app/habits/domain/habit-stats.test.ts`: habit stats DTO Zod parsing.
- `app/workouts/domain/workout.test.ts`: exercise, routine, and session DTO Zod parsing, including routine `cover_url`.
- `app/workouts/ui/cover-file.test.ts`: cover upload rejects files over 2 MB and non PNG/JPEG/WebP types.
- `app/workouts/ui/routine-schedule.test.ts`: today scheduling and planned weekdays for the home week strip.
- `app/workouts/domain/workout.test.ts` also parses rest-day DTOs.
- `app/workouts/domain/exercise-input-schema.test.ts`: Zod validation for custom exercise creation payloads.
- `app/workouts/domain/exercise-picker-filter.test.ts`: the home filter keeps only exercises marked `home`.
- `app/workouts/domain/intensity-levels.test.ts`: mapping `1..10` effort numbers to descriptive intensity tiers (`Easy`–`All-Out`).
- `app/workouts/ui/exercise-form.test.tsx`: full custom exercise form validation, cardio distance toggle, create submission, and edit mode prefill/submission.
- `app/workouts/ui/exercise-custom-actions.test.tsx`: `ExerciseDetail` and `ExerciseLibrary` expose Edit/Delete exclusively for custom exercises and keep built-in starter exercises read-only.
- `app/workouts/ui/routine-builder.test.tsx`: top-right arrow step navigation, step 1 direct save in edit mode, highlighted target inputs, vertical cardio `Time`/`Distance` toggle (`Running` vs. `Jump Rope`), `IntensitySelect`, and custom exercise routing callback.
- `app/workouts/ui/routine-builder-targets.test.tsx`: editing sets, reps, and kilograms on an exercise already in the routine list.
- `app/workouts/ui/routine-draft.test.ts`: reordering a routine draft and sending exercise order without the client draft key.
- `app/workouts/domain/rest-timer.test.ts`: pure rest timer countdown, pause/resume, `±15s` adjustments, preset durations, and per-set previous formatting (including cardio distance and descriptive intensity labels).
- `app/workouts/ui/session-logger.test.tsx`: read-only per-set previous hints with empty inputs, cardio distance + descriptive intensity logging, rest timer auto-start on set completion, and reload restoration from `localStorage`.
- `app/workouts/ui/completed-today-card.test.tsx`: undo confirmation on completed workout sessions.
- `app/workouts/domain/active-session.test.ts`: finding an in-progress session so the workouts list and routine page can resume it.
- `app/workouts/infrastructure/exercise-burn-schema.test.ts`: today’s exercise kcal from the energy balance day, including a missing-weight day.
- `app/components/paginator.test.tsx`: shared page range and next navigation.
- `app/components/back-button.test.tsx`: back returns to the previous in-app route. A fixed `to` or `fallbackTo` is used only when that page was opened directly. The control shows its label.
- `app/components/unsaved-changes.test.tsx`: a clean edit leaves immediately. A dirty edit asks to discard, save, or keep editing. The hook lives in `use-unsaved-changes.ts`.
- `app/workouts/domain/session-history.test.ts`: session history filters by category and date, then pages the matches.
- `app/nutrition/domain/tdee-calculator.test.ts`: Mifflin-St Jeor calories, macro splits that follow the calorie target, food scaling, and Zod input schemas.
- `app/nutrition/ui/nutrition-goal-modal.test.tsx`: changing calories or the split rewrites protein, carbs, and fat.
- `app/nutrition/domain/saved-meal.test.ts`: saved meal serving-multiplier preview scaling, draft creation from logged entries, and Zod validation.
- `app/nutrition/domain/day-balance.test.ts`: deficit and surplus from the daily calorie target, with exercise kcal added when estimated.
- `app/nutrition/ui/nutrition-diary-view.test.tsx`: daily macro summary, day deficit beside calories remaining from the same daily target, food logging modal, copy previous day flow, and Open Food Facts browsing with product images + library save in the Food library drawer.
- `app/nutrition/ui/entry-portion-modal.test.tsx`: in-page portion edit modal live macro preview and saving updated quantity.
- `app/nutrition/ui/body-weight-drawer.test.tsx`: body weight weigh-in logging, EMA trend chart rendering, and explicit confirmation of editable adaptive calorie targets.
- `app/nutrition/ui/saved-meals-ui.test.tsx`: logging saved meals with serving multipliers (`1.5×`) and one-action "Save meal as template" from a diary slot.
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
- **Production deploy**: after those checks pass, a same-repository pull request into `develop` runs `./bin/deploy-prod.sh` on the self-hosted runner labeled `uplive-prod`. Fork pull requests do not deploy.
