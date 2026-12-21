# Architecture

upLive is a basic client-server application: a React client talks to a Ruby API over HTTP/JSON.

## System overview

```mermaid
flowchart LR
  User([User]) --> Client[Web Client<br/>React]
  Client -->|HTTP / JSON| API[API<br/>Ruby on Rails]
  API --> DB[(Database)]
```

## Request flow

```mermaid
sequenceDiagram
  participant U as User
  participant C as Web Client
  participant A as API
  participant D as Database

  U->>C: Interact with UI
  C->>A: HTTP request (JSON)
  A->>D: Read / write data
  D-->>A: Result
  A-->>C: HTTP response (JSON)
  C-->>U: Update UI
```

## Repository structure

```mermaid
flowchart TD
  Root[uplive]
  Root --> Apps[apps]
  Root --> Docs[docs]
  Root --> Github[.github]
  Root --> Readme[README.md]

  Apps --> Api[api<br/>Rails API]
  Apps --> Web[web<br/>React client]

  Api --> ApiApp[app]
  Api --> ApiConfig[config]
  Api --> ApiDb[db]
  Api --> ApiTest[test]

  Web --> WebApp[app]
  Web --> WebRoutes[app/routes]
  Web --> WebLib[app/lib]
  Web --> WebComponents[app/components]
  Web --> WebTasks[app/tasks]
  Web --> WebHabits[app/habits]
  Web --> WebWorkouts[app/workouts]
  Web --> WebTheme[app/theme]
  Web --> WebPublic[public]
```

```text
uplive/
├── apps/
│   ├── api/                 # Ruby on Rails API
│   │   ├── app/
│   │   │   ├── composition/     # Binds use cases to adapters
│   │   │   ├── controllers/     # HTTP adapters
│   │   │   ├── domain/auth/     # Auth entities, ports, use cases
│   │   │   ├── domain/tasks/    # Task entities, ports, use cases
│   │   │   ├── domain/habits/   # Habit entities, ports, use cases
│   │   │   ├── domain/workouts/ # Workout entities, ports, use cases
│   │   │   ├── domain/objectives/ # Setup questionnaire plans and apply
│   │   │   ├── domain/teacher/    # Teacher user list and student routine view, create, and delete
│   │   │   ├── infrastructure/auth/   # User/session repos + mailer adapter
│   │   │   ├── infrastructure/tasks/  # ActiveRecord task repository
│   │   │   ├── infrastructure/habits/ # ActiveRecord habit repository
│   │   │   ├── infrastructure/workouts/ # Workout repository, covers, starter library
│   │   │   ├── infrastructure/objectives/ # Objective profile repository
│   │   │   ├── models/          # ActiveRecord models
│   │   │   ├── jobs/
│   │   │   └── mailers/
│   │   ├── config/
│   │   ├── db/
│   │   ├── swagger/             # OpenAPI docs (rswag)
│   │   ├── spec/                # RSpec + rswag request specs
│   │   └── test/
│   └── web/                 # React client
│       ├── app/
│       │   ├── routes/          # home + auth pages
│       │   ├── auth/            # Auth: domain, infrastructure, ui, composition
│       │   ├── components/      # Shared UI (Paginator, PageHeader, ActionMenu, ...)
│       │   ├── lib/             # Shared Axios instance (withCredentials)
│       │   ├── tasks/           # Todolist: domain, application, infrastructure, ui
│       │   ├── habits/          # Habits: domain, infrastructure, ui, composition
│       │   ├── workouts/        # Workouts: domain, infrastructure, ui, composition
│       │   ├── objectives/      # Post-login setup questionnaire
│       │   ├── teacher/         # Teacher user list, student workouts, and routine builder
│       │   └── theme/           # Ant Design ConfigProvider theme
│       ├── .agents/skills/      # Web agent skills (Emil design + React Router)
│       └── public/
├── docs/
│   ├── architecture.md
│   ├── backlog.md
│   └── testing.md
├── .github/
│   └── workflows/
│       └── ci.yml           # PR/main test pipeline and production deploy
├── bin/
│   └── deploy-prod.sh       # Rebuild and recreate the production stack
├── docker-compose.prod.yml  # Production API, web, database, and tunnel
└── README.md
```

## Technical stack

| Layer | Technology | Notes |
| --- | --- | --- |
| Client | React 19 | SPA/UI in `apps/web` |
| Routing | React Router 8 | File-based routes via Vite |
| UI kit | Ant Design 5 | CRUD controls, theme tokens, pagination |
| Layout utilities | Tailwind CSS 4 | Page chrome and spacing around Ant Design |
| HTTP client | Axios | Shared instance in `app/lib/api-client.ts`; task HTTP via `HttpTaskGateway` |
| Async server state | TanStack Query | Auth flows such as email verification (`useQuery` / `useMutation`) |
| Validation | Zod | Form input schema in domain; API DTO schema in infrastructure |
| Design rules (code) | `agents/coding-mode.md` | Dependency inversion: ports, use cases, adapters |
| Drag and drop | @dnd-kit | Whole-row mouse reorder for tasks |
| Icons | Ant Design Icons | Edit/delete/drag affordances |
| Design rules | `agents/design.md` | When to use Ant Design vs Tailwind |
| Bundler | Vite 8 | Dev server and build |
| Language (client) | TypeScript | Typed frontend |
| API | Ruby on Rails 8.1 | API app in `apps/api` |
| Server | Puma | Rails web server |
| Database | PostgreSQL 16 | Docker Compose service (`db`) |
| Communication | HTTP + JSON | Client ↔ API |
| CORS | rack-cors | Allows `WEB_ORIGIN` (default `http://localhost:5173`) |
| API docs | OpenAPI / Swagger (rswag) | UI at `/api-docs` |
| API tests | RSpec + rswag-specs | Request specs and OpenAPI generation |
| API lint | RuboCop (omakase) | Ruby/Rails style |
| Web tests | Vitest + Testing Library | Component/unit tests |
| Web lint | ESLint + typescript-eslint | TypeScript/React style |

## Domains

Edit screens show a labeled Back or Cancel action. Leaving an edit with unsaved changes asks whether to discard them, save them, or keep editing. Page back controls show the arrow and the destination label.

### Tasks (todolist)

- **Entity**: Task with `title`, optional `description`, `position`, owner `user_id`, plus planner fields `status` / `completed_at`, optional `due_at`, `priority`, `starred`, and card `color` (BL-004). Categories (BL-005) and reminders (BL-006) are next; recurrence/subtasks/calendar stay in backlog “Future”.
- **Ownership**: every task belongs to one user; repository and use-case calls take `user_id` so list/show/create/update/delete/reorder never cross accounts. Position counters are per user.
- **API**: `GET/POST /tasks`, `GET/PATCH/DELETE /tasks/:id`, `DELETE /tasks/all`, `PATCH /tasks/reorder` (session user only). `GET /tasks` accepts `status`, `priority`, `starred`, `due` (`today`|`overdue`), `due_before`, `due_after`, and `sort` (`position`|`due_at`|`priority`|`created_at`) via `Tasks::ListQuery`.
- **API layers**: `TasksController` (HTTP, passes `current_user.id`) → use cases in `app/domain/tasks/` → `Tasks::TaskRepository` → `Tasks::ActiveRecordTaskRepository`. Wired in `TaskComposition`.
- **Web layers**: UI under `app/tasks/ui` depends on `TaskGateway` / use cases from `app/tasks/composition.ts`. `HttpTaskGateway` implements the gateway with Axios + Zod. `/schedule` loads pending tasks by default; `TaskList` filters/sorts through the gateway.
- **Web UX**: complete checkbox, star, due/priority on the form, list filters, drag-and-drop reorder when sort is `position`, 25 tasks per page, Ant Design + Tailwind (see `agents/design.md`).
- **Access**: requires an authenticated, email-verified session (see Auth).
- **Product direction**: Life OS on web first — Tasks, Habits, Workouts, and Nutrition are separate concrete domains. Performance (energy balance, training evolution, life attributes) is specified in `docs/backlog.md` (BL-019–BL-022). The API is in place. The screens are not in the app. Study (subjects, notes, questions, exams, and review cards) is specified in `docs/backlog.md` (BL-024–BL-029) and is not in the app yet. The same API is intended for a future mobile client.
- **Web shell**: `/` is a home hub (greeting, week strip with planned-workout markers, today progress, today’s workout with routine covers plus Open/Start buttons, links to Schedule/Habits/Workouts). Desktop nav: Home · Schedule · Habits · Workouts · Nutrition, plus Teacher when `role` is `teacher`. Mobile tab bar (`< md`): Home · Habits · Workouts · Nutrition · More. More opens Schedule, `/workouts/exercises`, `/workouts/history`, `/settings`, Teacher when permitted, and Sign out. Settings is the only Account entry and already links to personal information and profile. Shared chrome lives in `PageHeader`, `ActionMenu`, `WeekdayPicker`, and `DailyNavSwitcher`. Tasks live at `/schedule`; habits at `/habits` and `/habits/new`; workouts at `/workouts`; teacher tools at `/teacher`.

### Auth (BL-002)

- **Entity**: User (`name`, `email`, password digest) and Session (hashed token, expiry).
- **API**: `POST /sign_up`, `POST /sign_in`, `DELETE /sign_out`, `GET /me`, `PATCH /account`, `DELETE /account`, `POST /email_verification`, `POST /email_verification/resend`, `POST /password_reset`, `PATCH /password_reset`, `PATCH /password`. `PATCH /account` updates name and email. A new email clears verification and sends a new link.
- **API layers**: auth controllers → use cases in `app/domain/auth/` → `UserRepository` / `SessionRepository` / `MailerPort` → ActiveRecord and Action Mailer adapters. Wired in `AuthComposition`.
- **Cookie**: opaque session token in httpOnly `SameSite` cookie; never exposed to JS. CORS uses credentials for `WEB_ORIGIN`. A teacher can create `/access/:token` for a user. Redeeming that link opens a persistent session cookie and a long-lived server session. Later authenticated requests renew that cookie, so the browser stays signed in until sign-out.
- **Mail**: verification and reset links use `WEB_ORIGIN`. Development delivers them with letter_opener.
- **Web layers**: `app/auth/` with `AuthGateway`, composition root, and UI routes; Axios sends cookies (`withCredentials`). `/settings` lists account sections. `/settings/personal-information` edits name, email, sex, age, height, today’s weight, and password. The header name opens personal information. A settings icon opens `/settings`.
- **Backlog**: requirements in `docs/backlog.md` (BL-002), issue [#3](https://github.com/AllanCordova/uplive/issues/3).

### User-owned tasks (BL-003)

- Tasks are private to the signed-in user. See backlog BL-003.

### Workouts (BL-009 / BL-010 / BL-012 / BL-013)

- **Entities**: Exercise (`name`, `activity_kind` `strength`/`cardio`/`sport`, `measure_kind`, `muscle_group`, `supports_distance`, `home`, `custom`, `description`, `gif_url`), Routine + RoutineExercise (targets including intensity/time/distance `target_distance_km`, `schedule_days`, `repeats`, optional `habit_id`, optional still `cover_url`), WorkoutSession + SessionExercise + SessionSet (performed log, including `intensity`, `distance_km`, per-set `previous` snapshot, `linked_habit_id`, and `habit_incremented`), WorkoutRestDay (`occurred_on`).
- **Rules**: user-owned; first exercise list seeds strength lifts, gym catalog extras, home strength movements, plus 10 cardio activities and 10 sports (`custom: false`); existing libraries gain any missing catalog names, promote a matching custom name to the built-in item, and fill missing starter GIFs; home catalog items set `home: true`; built-in starter exercises (`custom: false`) are read-only and cannot be edited or deleted at the API or UI layers, while user-created custom exercises (`custom: true`) can be edited and deleted; starter strength and cardio items use the character demo GIFs from Open Exercises Dataset; cycling uses the stationary-bike character GIF, and sports omit a demo so the library keeps that visual pattern; all starter cardio activities except `Jump Rope` enable `supports_distance` (`km`), while `Jump Rope` stays time-only (custom cardio exercises default `supports_distance` on unless toggled off); a known custom name such as Hammer Curl or Incline Press UX receives a matching character demo on the next exercise list; deleting a custom exercise used only in session history clears the session link and keeps the frozen name; account deletion removes sessions, rest days, and routines before exercises; routines repeat on weekdays like habits; a routine may optionally link to one user-owned habit (`habit_id`); completing a session calls `Workouts::HabitCheckInPort` to increment that habit’s check-in once for `occurred_on` when the habit is active, scheduled on that weekday, and below `target_per_day`; extra sessions on the same day still log in Workouts without exceeding `target_per_day`; undoing/cancelling a session reverses the habit check-in only when that session incremented it and the count is positive; deleting a habit nullifies routine/session links without deleting workout records; a rest day can be marked for today or a past date and does not rewrite completed history; starting a session on that date clears rest; completed sessions are immutable; starting from a routine freezes exercise names/measure/distance flag and creates empty sets from `target_sets`; strength sessions log kg/reps; cardio and sport log color-coded descriptive effort levels (`Easy`/`Light`/`Moderate`/`Hard`/`All-Out`, mapped to `2`/`4`/`6`/`8`/`10` on the `1–10` scale) alongside time (`min`) or distance (`km` when `supports_distance` is enabled); session show includes last completed numbers per exercise and per set position for that routine plus a suggested next load (`+2.5 kg` when every completed set hit the routine rep target); a set is complete when its required numbers are filled and greater than zero; zero or negative reps, durations, and distances are rejected; **Finish** waits for pending set saves, completes the session in one transaction, and copies today’s last valid completed set onto the routine.
- **API**: `CRUD /exercises` including `GET /exercises/:id` (with `PATCH`/`DELETE` restricted to `custom: true` exercises), `CRUD /routines`, `POST /routines/:id/cover` for a PNG, JPEG, or WebP cover up to 2 MB, `GET /routine_covers/:filename`, `GET /workout_rest_days`, `PUT /workout_rest_days/:date`, `GET/POST /workout_sessions`, `POST .../complete`, `DELETE` cancel/undo session, `PATCH .../sets/:set_id`. Wired in `WorkoutComposition`. Uploaded covers are stored under `storage/routine_covers`.
- **Web**: `/workouts`, `/workouts/history`, `/workouts/exercises`, `/workouts/exercises/new`, `/workouts/exercises/:exerciseId`, `/workouts/exercises/:exerciseId/edit`, `/workouts/routines/new`, `/workouts/routines/:routineId`, `/workouts/routines/:routineId/edit`, `/workouts/sessions/:sessionId`. Visual system is a night journal (`Cinzel` titles, `Plus Jakarta Sans` controls, parchment `#ebe4d4` canvas, antique gold `#8a6232` actions, dark sky header, bottom tab bar on mobile `< md` with `env(safe-area-inset-bottom)` clearance). On desktop, `/workouts` puts Routines and Completed today (with Undo confirmation per completed session) in two equal columns. New routine opens `/workouts/routines/new`. Create and edit both accept a cover upload and an optional Linked habit select (Habits UI never shows loads; Workouts UI owns sets). A cover over 2 MB, or a file that is not PNG, JPEG, or WebP, is rejected on the Details step with a visible error. The routine list shows that cover, or the routine initial when no cover is set. Exercise demo GIFs stay on exercise cards and the session. Routine names, notes, and exercise names stay in English. Creating or editing a routine is two steps: Details, then Activities. On Details, a top-right arrow button advances to Activities and Save is available directly on step 1 when at least one exercise is present so Details edits do not require stepping into Activities. On Activities, the exercise picker spans the full form card width while the "In this routine" list renders in a right-side card on desktop (`lg:`) that grows with its exercises and a bottom drawer on mobile; selecting an exercise highlights the target inputs (`Sets`, `Reps`/`kg`, `Sec`, or vertical `Time`/`Distance` toggle + color-coded `IntensitySelect`) before adding; exercises already in the list can be reordered by dragging the handle, and their sets, reps, kilograms, time, distance, and intensity stay editable on equal-width fields; and a "Create custom exercise" button navigates to the full custom exercise form at `/workouts/exercises/new` (also linked from `/workouts/exercises`). The Exercise Library (`/workouts/exercises`) and Exercise Detail (`/workouts/exercises/:exerciseId`) expose Edit and Delete controls exclusively for custom (`custom: true`) exercises, keeping built-in exercises read-only. The picker has a compact Strength / Cardio / Sport type control with icons; strength keeps muscle-group filters, an All / Home filter shows catalog and custom movements marked `home`, cardio and sport show those libraries and use `IntensitySelect` with vertical `Time`/`Distance` (`km`) when supported. Custom exercise create and edit can mark a movement as home. Exercise cards use a taller demo area. The live session shows one activity at a time with Previous/Next, read-only per-set previous hints alongside empty cells, an adjustable rest timer (`60s`/`90s`/`120s`/`180s`, `±15s`, pause/resume/reset) that auto-starts when a set completes and survives reload with the exercise index in `localStorage`, a confirmation prompt on Cancel, and a single Finish. Home shows today’s planned session with the routine cover, Open and Start buttons, and Mark rest. `/workouts` and the routine page resume an in-progress session with Continue, including after leaving the live session. The week strip marks days that have a planned routine. The routine page shows the routine details, exercises, and linked habit badge when configured. `/workouts` shows today's estimated exercise kcal from completed sessions. A missing body weight is labeled instead of a zero burn. Resting burn stays on the nutrition day balance.

### Habits (BL-007 / BL-008 / BL-014)

- **Entity**: Habit (`title`, optional `description`, `color`, `category`, `schedule_days` 0–6, `target_per_day`, `archived`, `position`) and HabitCheckIn (`occurred_on`, `count`). Habit categories are `general`, `health`, `fitness`, `mind`, `learning`, `home`, and `productivity`.
- **Rules**: streaks from consecutive completed scheduled days (`Habits::StreakCalculator`); check-ins only for today/past; user-owned. Habit reads accept the browser local date as `today` so completion state follows the person’s calendar day. Month history statuses via `Habits::HistoryBuilder` (`completed` / `missed` / `skipped` / `pending` / `upcoming`); rolling completion rates via `Habits::CompletionRateCalculator`. Ready habit templates live in the web catalog; selecting cards and adding them creates normal habits. The habit form is used when editing.
- **API**: `GET/POST /habits`, `GET/PATCH/DELETE /habits/:id`, `PATCH /habits/reorder`, `PUT /habits/:id/check_ins/:date`, `GET /habits/:id/check_ins?from&to`, `GET /habits/:id/stats?month=YYYY-MM`, `GET /habits/overview`. Wired in `HabitComposition`.
- **Web**: `/habits` shows the habit list. A plus button opens `/habits/new`, a centered ready-habit gallery with up to 5 cards per column plus a "Create custom habit" button that opens the habit form modal to create a custom habit from scratch. The gallery filters by search text and category. Cards are selectable; weekday badges appear when a habit is not every day. An Add button on the Ready habits title creates the selection, stores each template category, and returns to `/habits`. The habit form on edit can change the category. The calendar icon opens a stats drawer (7/30-day rates, streaks, month heatmap). Home hub surfaces today’s habits.

### Nutrition (BL-015 / BL-016 / BL-018)

- **Entities**: NutritionGoal (`calories_target`, `protein_target_g`, `carbs_target_g`, `fat_target_g`, `goal_direction` `lose`/`maintain`/`gain`, `weekly_rate_kg`), Food (`name`, optional `brand`, `serving_size`, `serving_unit` `g`/`ml`/`unit`, `calories`, `protein_g`, `carbs_g`, `fat_g`, `source` `starter`/`custom`/`open_food_facts`, optional `external_id`, optional `image_url`, `archived`), MealEntry (`occurred_on`, `meal_slot` `breakfast`/`lunch`/`dinner`/`snacks`, optional `food_id` nullified on food delete, frozen `name`, `quantity`, `unit`, frozen `calories`, `protein_g`, `carbs_g`, `fat_g`, `position`, plus linked food `image_url`), SavedMeal (`name`, optional `notes`, `default_servings`, computed `per_serving` and `totals`) + ordered SavedMealItem (`food_id` nullified on food delete, frozen `name`, `quantity`, `unit`, `calories`, `protein_g`, `carbs_g`, `fat_g`, `position`), BodyWeightLog (`occurred_on` unique per user/day, `weight_kg`, optional `notes`, plus computed `trend_kg` and `delta_from_trend_kg`), AdaptiveSuggestion (rolling 28-day expenditure estimate + editable suggested calorie/macro targets).
- **Rules**: user-owned personal foods (`foods`) start clean without hardcoded unpictured starter items; `GET /foods/search` reads only curated staple rows in `catalog_foods` (`external_id` `staple:*`, optional `food_group`), per serving as eaten, so rice means cooked rice at 128 kcal/100 g unless the name says cru. The add-meal catalog searches as the person types and accepts `group` `carb`, `protein`, `fat`, `salad`, `fruit`, or `dairy`. Salads and dairy follow TACO per 100 g. Each fruit is one piece, or one slice for papaya, pineapple, and melon, with the same TACO values scaled to that piece. `bin/rails nutrition:seed_staples` reloads that list. Open Food Facts sync (`bin/rails open_food_facts:sync`) can still store packaged rows for later review, and those rows stay out of the diary search; logging from a food scales macros via `Nutrition::MacroScaling` and freezes a snapshot so editing or deleting a food never rewrites historical diary days; Quick Add logs kcal/macros directly without creating a food; copy endpoint duplicates a meal slot or an entire day onto a target date; saved meals store frozen ingredient snapshots behind `Nutrition::SavedMealRepository` so deleting a referenced food never corrupts a recipe, and logging a saved meal with any serving multiplier (`0.5×`, `1×`, `1.5×`, custom) creates frozen `MealEntry` snapshots scaled by `servings / default_servings`; `Nutrition::WeightTrendCalculator` smooths daily weigh-ins with an EMA trend and `Nutrition::AdaptiveCalorieCalculator` estimates real expenditure over a 28-day window once ≥ 14 food days and ≥ 4 weigh-ins spanning 7+ days exist, returning a capped (`±250 kcal`, floor `1200 kcal`) editable suggestion that never auto-applies without explicit user confirmation; deleting a user removes their nutrition goal, body weight logs, saved meals, meal entries, and foods.
- **API**: `GET/PATCH /nutrition/goal`, `GET/POST /foods`, `GET /foods/search?q=`, `PATCH/DELETE /foods/:id`, `GET /nutrition/diary?date=YYYY-MM-DD`, `GET/PATCH/DELETE /nutrition/entries/:id`, `POST /nutrition/entries`, `POST /nutrition/entries/copy`, `GET/POST /saved_meals`, `PATCH/DELETE /saved_meals/:id`, `POST /saved_meals/:id/log`, `GET /nutrition/body_weights`, `PUT/DELETE /nutrition/body_weights/:date`, `GET /nutrition/adaptive_suggestion`. Wired in `NutritionComposition`.
- **Web**: `/nutrition` with `NutritionGateway` / `nutritionServices`; daily date navigation, guilt-free kcal/P/C/F summary card, editable targets modal with a Balanced, High protein, or High carb split that rewrites protein, carbs, and fat from the calorie field, plus an optional Mifflin-St Jeor TDEE helper, 4 meal cards (`Breakfast`, `Lunch`, `Dinner`, `Snacks`) with bold kcal highlights, product thumbnails when available, in-page portion edit modal (`EntryPortionModal`) for adjusting logged grams/units, copy yesterday's meal/day, one-action "Save meal as template", fast Add modal (`Catalog` first, `My foods` second, `Saved meals` third, plus a trailing `+ Quick add` action button; custom foods are created in the Food library), Saved meals drawer, Weight & adaptive check-in drawer (`BodyWeightDrawer`, `WeightTrendChart` SVG, `AdaptiveCheckinCard` with editable targets + explicit Apply), and Food library drawer featuring both the browsable `Food catalog` (with product images and one-click save) and `My foods`. The summary card can optionally add that day's estimated workout calories to the displayed target (BL-019); the saved goal stays unchanged and food eaten is never reduced. Under the macro bars, a day-balance bar shows that day's deficit or surplus from the same daily calorie target as the remaining-kcal circle. Estimated exercise kcal is added to that target when a body weight exists. Missing weight notes that exercise kcal needs a weigh-in. The diary includes `basal_kcal`, `workout_note`, and `profile_complete`. Home (`/`) includes a Today's nutrition summary card linking to `/nutrition`; desktop nav and the mobile bottom bar include `Nutrition`.

### Performance (BL-019)

- **Entities**: PerformanceSetting (`sex`, `age_years`, `height_cm`, `include_workout_calories_in_target`, default off). Energy days are computed, not stored.
- **Rules**: completed sessions only. Cardio and sport kcal use MET × latest body weight × hours (set duration, otherwise the session clock). Strength uses the session clock × a fixed 3.5 MET, not volume load. A session is capped at 3 hours. Missing weight skips workout kcal for that day. Basal is Mifflin-St Jeor and is omitted until sex, age, height, and a weight exist. Days after the client's local `today` stay empty so the week does not project future basal burn. The diary target bump adds workout kcal for display only and does not feed the adaptive calorie suggestion. Deleting a user removes the setting.
- **API**: `GET/PATCH /performance/settings`, `GET /performance/energy_balance?from&to`. Wired in `PerformanceComposition`. Diary reads the same estimate through `Nutrition::EnergyBonus`.
- **Web**: Performance screens are not in the app. Nutrition owns the “Add workout calories to today’s target?” switch and the day-balance bar (eaten versus the daily calorie target, plus exercise kcal when that estimate exists). Sex, age, and height are saved on `/settings/personal-information`. `/workouts` shows that day’s exercise kcal.

### Performance (BL-020)

- **Entities**: none. The strength score and muscle colors are computed from completed sessions and that day’s eaten protein.
- **Rules**: the window is the last 28 days ending on the client’s local `today`. Volume is `weight × reps` on completed strength sets that have both numbers. A load increase is a heavier best set than the previous completed session of the same exercise name, or the same weight with more reps. Each increase adds 100 to that day’s raw score. If protein eaten that day is at least `protein_target_g`, the day’s score is multiplied by 1.1. The score is training load, not muscle gained. The muscle map uses completed strength sets from the last 7 days only, in `chest`, `back`, `shoulders`, `arms`, `legs`, and `core`. `other` is not painted. 0 sets is neutral, 1–3 low, 4–7 mid, 8 or more high.
- **API**: `GET /performance/strength?today`. Wired in `PerformanceComposition`.
- **Web**: the strength map is not in the app.

### Performance (BL-021)

- **Entities**: SportMilestone (`activity_name`, `title`, optional `distance_km`, optional `duration_seconds`, `status` `open`/`completed`, optional `completed_on`). Practice hours and levels are computed, not stored.
- **Rules**: completed cardio and sport workouts supply the practice. Hours are the `duration_seconds` logged on those sets, grouped by frozen exercise name. Level is `floor(sqrt(hours))`. Strength does not level. A milestone goal that names a distance and/or duration is completed by a finished workout of that activity that already meets those logged numbers. A goal with no number is marked done by the person. Neither changes the strength score or nutrition targets. Deleting a user removes their milestones.
- **API**: `GET /performance/sports`, `POST /performance/milestones`, `PATCH /performance/milestones/:id`, `DELETE /performance/milestones/:id`. Wired in `PerformanceComposition`.
- **Web**: sport levels are not in the app. `/workouts/history` still lists every completed session.

### Performance (BL-022)

- **Entities**: PerformanceSeason (`name`, `started_on`, `length_days` 90, `status` `active`/`closed`, optional `closed_on`). One active season per user. SeasonReport freezes `strength`, `agility`, `vitality`, `discipline`, and the rise of each from the season open (the open value is 0). VitalityHabitLink optionally attaches existing habits to Vitality. Intellect is not stored.
- **Rules**: scores are derived for the active season and capped at 0–100. Strength is `min(100, round(sqrt(season strength index / 10)))`. Agility is `min(100, level × 10 + 5 per milestone completed in the season)`. Vitality averages logged days that hit protein and stay within 10% of the calorie target with the completion of linked habits; a missing side is omitted. Discipline averages scheduled habit days and tasks due in the season the same way. Unlogged nutrition days are missing, not zeros. After 14 quiet days an attribute loses 5 points per further week, and never falls below half its pre-rust score. A planned rest day is not absence for Strength. Closing a season freezes the report and opens the next season the same day. Later logs do not rewrite a frozen report.
- **API**: `GET /performance/life?today`, `PATCH /performance/seasons/:id`, `POST /performance/seasons/:id/close`, `PUT /performance/vitality_habits`. Wired in `PerformanceComposition`. The first read opens Season 1.
- **Web**: the season sky is not in the app.

### Objectives (BL-023)

- **Entity**: ObjectiveProfile (`status` `pending`/`dismissed`/`completed`, `answers` jsonb). One row per user. New users start `pending`. People who already had an account when this shipped start `dismissed`.
- **Rules**: the questionnaire is the first optional contact after a verified login. Each screen asks one question with a few answers. Training goals, injuries, and food restrictions accept more than one. The calorie direction stays a single choice. **Not now** dismisses it and leaves a floating button. **Finish** applies the draft once inside a transaction: habits from a fixed offer catalog, routines from `Objectives::RoutinePlan` using the starter exercise library, and a nutrition goal plus staple foods and saved meals from `Objectives::NutritionPlan`. Schedule is not written. A completed profile is not applied again. Minutes for a habit live in `description`. Training loads are left empty. The food diary is not prefilled. Sex, age, and height are asked once and stored on `performance_settings`; weight is that day’s body-weight log.
- **API**: `GET/PATCH /objectives`, `POST /objectives/apply`. Wired in `ObjectiveComposition`.
- **Web**: no route and no nav item. `ObjectivesGate` sits in `AppHeader`. Ant Design owns the modal and the button; Tailwind only places the button above the mobile tab bar.

### Teacher (BL-030)

- **Entity**: User `role` is `member` or `teacher`.
- **Rules**: only a verified teacher can list users, read another user's exercises and habits, list, show, create, and delete routines on that user, and generate an access link. Members receive 403. A routine id that is not on the target user returns 404. Routine exercises must belong to the target user. The create page copies an LLM prompt, previews pasted JSON, then reuses the routine builder for edits. The pasted JSON may be one routine or a list of day routines; `schedule_days` may be one weekday or a list. Opening `/access/:token` signs that browser in as the target user until sign-out.
- **API**: `GET /teacher/users`, `GET /teacher/users/:id`, `GET /teacher/users/:id/exercises`, `GET /teacher/users/:id/habits`, `GET /teacher/users/:user_id/routines`, `POST /teacher/users/:user_id/routines`, `GET /teacher/users/:user_id/routines/:id`, `DELETE /teacher/users/:user_id/routines/:id`, `POST /teacher/users/:id/access_link`, `POST /access_links/redeem`. Wired in `TeacherComposition`. `/me` includes `role`.
- **Web**: `/teacher`, `/teacher/users/:userId/routines`, `/teacher/users/:userId/routines/:routineId`, `/teacher/users/:userId/routines/new`, and `/access/:token`. The Teacher nav link appears only for teachers. Each user row has a `...` button that opens a centered modal with Workouts, Build workout, and Access link.

## Boundaries

- **Web (`apps/web`)**: UI and client routing depend on abstract gateways; HTTP adapters live in infrastructure. Auth state is memory-only from `/me`; tokens stay in httpOnly cookies.
- **API (`apps/api`)**: Controllers depend on use-case objects; use cases depend on repository ports; ActiveRecord and mailers stay behind adapters.
- **API docs**: OpenAPI spec served by rswag at `/api-docs` (`swagger/v1/swagger.yaml`). The YAML is generated from request specs that declare each system route, including Auth, Tasks, Habits, and Workouts.
- **Docs (`docs`)**: product and architecture notes (backlog, architecture, testing).
- **Coding rules**: `agents/coding-mode.md` (dependency inversion and clean code).
- **Production**: `docker-compose.prod.yml` runs the API, web, PostgreSQL, and Cloudflare tunnel. `./bin/deploy-prod.sh` rebuilds from the current tree and keeps the production volume. CI deploys that stack after a same-repository pull request into `develop` passes tests.
