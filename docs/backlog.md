# Backlog

Product direction: upLive is a **Life OS** that unifies apps people would otherwise keep separate — schedule (tasks), consistency (habits), training (workouts), and nutrition (calories & macros) — without becoming a free-form Notion. Domains stay concrete and separate; they meet on the same day (home) and through optional links (e.g. finishing a workout can complete a habit). Mobile is out of scope for now; keep the API shape usable later from another client.

Research notes:
- Workouts domain: `reports/Apps de treino bem avaliados.md`
- Nutrition domain: `reports/Apps de nutricao bem avaliados.md`

## BL-001 — Todolist domain

Add a todolist domain to the system.

Requirements:

- Each task has a title and a description.
- Description is optional.
- Tasks can be reordered.
- Basic CRUD: create, update, delete, show, and list.

Status: done (issue [#1](https://github.com/AllanCordova/uplive/issues/1)).

## BL-002 — Authentication

Add authentication so people can create an account and sign in to upLive.

Requirements:

- User fields: name, email, and password.
- Sign up (create account): require name, email, password, and password confirmation (must match).
- Sign in: email + password only.
- Email verification: after sign-up, the account must verify email before full access; send a time-limited verification token/link. Unverified users cannot use private domains until verified (or only a limited “verify your email” state).
- Anti-enumeration: login and forgot-password responses must be generic. Never say whether the email exists or whether the password was wrong specifically (e.g. login: “Invalid email or password”; forgot-password: always “Password reset email sent”, even when the email is unknown).
- Password fields (sign up, sign in, reset, change): show a visibility toggle (“eye”) so the user can reveal or hide what they typed.
- Forgot password: from sign-in, request a reset; send a time-limited reset token/link; set a new password with confirmation.
- Change password (authenticated): logged-in user can change password (current password + new password + confirmation), in addition to the forgot-password flow.
- Sign out (invalidate server-side token/session and clear the auth cookie).
- Authenticated access required for todolist (and future private domains); unauthenticated users are sent to sign-in.
- Basic password rules: minimum length (at least 8 characters); store only a password digest (never plain text).
- Email uniqueness at persistence level; sign-up may report validation errors on the form, but login/forgot-password must not leak account existence.

Additional:

- Delete account (authenticated): the signed-in user can permanently delete their account from the profile screen, with a confirmation modal before the delete runs; remove the user, sessions, and clear the auth cookie.

Auth token and storage (decided):

- Use token-based auth: protected API routes require a valid auth token on every request.
- Persist the auth token only in an **httpOnly**, **Secure**, **SameSite** cookie on the frontend origin/API flow — never `localStorage` / `sessionStorage`.
- Cookie must **not** be readable by JavaScript (`httpOnly`; no JS access to the token). The browser sends it automatically on API requests (`credentials` / cookie), with CORS configured for credentialed requests and CSRF protection as needed for cookie-based flows.
- Do not put the raw token in frontend JS state for persistence; memory-only UI auth state (e.g. “signed in”) is fine if derived from API/`/me` checks.

Rate limiting (decided):

- Rate-limit sign-in, sign-up, forgot-password, email verification resend, and password reset/change endpoints so abuse (brute force, email bombing) is limited.

Email delivery (decided for our test/dev scenario):

- Use Action Mailer with tokens in verification and reset emails.
- In development/test: deliver via a local inbox approach (**letter_opener** / equivalent) or test deliveries so we can open the message and copy the link/token without real SMTP.
- Production later: real SMTP/provider; keep the same mailer templates and token flows.

Status: done (issue [#3](https://github.com/AllanCordova/uplive/issues/3)).

## BL-003 — User-owned tasks

Scope the todolist so each authenticated user only sees and manages their own tasks.

Requirements:

- Every task belongs to exactly one user (`user_id`).
- List, show, create, update, delete, delete-all, and reorder operate only on the current user's tasks.
- Accessing another user's task id returns not found (no cross-user leak).
- Position ordering is per user.
- Deleting a user removes that user's tasks.

Status: done.

## BL-004 — Task planner fields

Extend the Task entity so it works as a daily schedule item, not only a titled checklist row. Inspired by Schedule Planner–style apps; keep the model small and shippable.

Entity fields (decided):

- Keep existing: `title` (required), `description` (optional), `position` (per-user order), `user_id` (owner).
- `status`: `pending` or `completed` (default `pending`). Completing a task sets `completed_at`; reopening clears it.
- `due_at`: optional date-time for when the task is scheduled / due (timezone stored as UTC; UI may show local).
- `priority`: `none` | `low` | `medium` | `high` (default `none`).
- `starred`: boolean (default false) to pin important tasks for quick filtering.
- `color`: background tint token for the task card, Google Tasks–style presets: `none` | `red` | `orange` | `yellow` | `green` | `blue` | `purple` | `gray` (default `none`).

Behavior:

- List supports optional filters: `status`, `priority`, `starred`, and due window (`due_before` / `due_after` or “today” / “overdue” helpers on the API).
- List supports optional sort: `position` (default), `due_at`, `priority`, `created_at`.
- Manual reorder (`position`) remains for the default list; sorting by due/priority is a view, not a permanent rewrite of `position` unless the user reorders.
- Mark complete / incomplete is an explicit update (or dedicated action); completed tasks can stay in list or be filterable—UI default: show pending, with a way to show completed.
- Validation: `priority` and `status` only accept the enums above; `due_at` may be in the past (overdue is allowed).

Out of scope for BL-004 (see later items): categories, reminders/notifications, recurrence, subtasks, calendar UI, attachments.

Status: done.

## BL-005 — Task categories

Let each user organize tasks into categories (Work, Personal, Study, custom), as in Schedule Planner apps.

Requirements:

- Category belongs to a user: `name` (required), optional `color` (hex or token), `position` for category order.
- Task may optionally reference one `category_id` (nullable); clearing the category is allowed.
- CRUD categories for the current user; deleting a category nullifies `category_id` on that user’s tasks (does not delete tasks).
- List/filter tasks by `category_id`.
- Seed or empty-start: no required default categories; user creates what they need (UI may suggest common names).

Status: todo.

## BL-006 — Task reminders

Add optional reminders so a task can notify before or at `due_at`.

Requirements:

- Optional `remind_at` on the task (or a small Reminder record per task—decide at implementation; prefer one `remind_at` on Task if one reminder is enough).
- `remind_at` must be null or <= `due_at` when both are set (if `due_at` present).
- Delivery channel for v1: in-app / email only if already practical; push/mobile later. Document the chosen channel in the implementation PR.
- No recurrence in this item.

Status: todo.

## BL-007 — Habits domain

Add a Habits tracker alongside tasks, as in Schedule Planner / habit-builder apps. Habits are repeating routines (not one-off tasks): the user checks them off on scheduled days and builds consistency.

Entity (decided):

- Habit belongs to one user (`user_id`).
- `title` (required), optional `description`.
- `color`: same tint tokens as tasks (`none` | `red` | `orange` | `yellow` | `green` | `blue` | `purple` | `gray`), default `none`.
- `schedule_days`: which weekdays the habit is due (subset of Mon–Sun; at least one day). Stored in a clear API shape (e.g. array of `0`–`6` or named days — decide at implementation).
- `archived`: boolean (default false). Archived habits leave the active list but keep history.
- `position` for manual order in the active list.
- Optional `target_per_day` integer >= 1 (default 1) for countable habits (e.g. drink water 8 times); v1 may treat most habits as binary (0/1) and still allow `target_per_day` for later measurable habits.

Check-ins (decided):

- A habit check-in is scoped to a calendar day in the user’s local date (API accepts `date` as `YYYY-MM-DD`).
- Recording progress for a day creates or updates a check-in: `count` from 0 to `target_per_day` (binary habits use 0/1).
- Completing a day means `count >= target_per_day`.
- User can toggle or adjust today’s (and past) check-ins; future dates are not required in v1 (allow or forbid — prefer allow only today and past).

Streaks (decided for v1):

- Compute current streak from consecutive scheduled days with a completed check-in ending at today (or yesterday if today is not scheduled).
- Expose `current_streak` (and optionally `best_streak`) on habit show/list payloads; recalculate in the domain, do not trust the client.

API / access:

- Authenticated, email-verified only; all operations scoped to `current_user`.
- CRUD habits; list active (and optionally include archived via query).
- Endpoints to set check-in for a habit+date and to fetch check-ins for a date range (e.g. current week).
- Deleting a user removes their habits and check-ins. Deleting a habit removes its check-ins.

Web UX (decided direction):

- Separate Habits area (route or clear section), not mixed into the task list as fake tasks.
- Today view: habits scheduled for today with a green complete control (and stepper if `target_per_day` > 1).
- Show current streak on each habit row.

Out of scope for BL-007: habit reminder notifications, charts/analytics UI, timers, health sync, “quit” trackers, sharing habits with tasks categories (may link later).

Status: done (issue [#10](https://github.com/AllanCordova/uplive/issues/10)).

## BL-008 — Habit history and stats

Extend habits with progress visibility after BL-007 exists.

Requirements:

- Habit detail (or panel) shows a simple history: which scheduled days in a month were completed / missed / skipped.
- Summary stats: completion rate over the last 7 and 30 days, current streak, best streak.
- API returns aggregates for a habit (and optionally a lightweight “today overview” across habits: due today, completed today).
- No heavy chart library required in v1; a calendar heatmap or week strip is enough.

Status: done (issue [#11](https://github.com/AllanCordova/uplive/issues/11)).

## BL-009 — Workouts domain

Add a **Workouts** domain separate from Tasks and Habits: a training log (strength, cardio, and sport), not a note page. Training data lives here; habits and tasks never store kg, intensity, or sets.

Entity (decided direction):

- **Exercise / activity**: stable identity (`name`, `activity_kind`: `strength` | `cardio` | `sport`, measure kind: `weight_reps` | `reps_only` | `duration` | `intensity_duration`), `muscle_group`, how-to `description`, demo `gif_url`. Starter library seeds common lifts plus 10 common cardio activities and 10 common sports; custom items can omit a GIF.
- **Routine** (template / “ficha”): named plan (e.g. Push, Easy run) with ordered activities, target sets, target reps/weight for strength, and target intensity/time for cardio and sport.
- **Session**: one performed workout on a date, started from a routine (frozen copy) or ad-hoc. Status: in progress | completed | cancelled.
- **Set**: rows on a session exercise — `weight` / `reps` or `duration` for strength; `intensity` (1–10) and `duration` for cardio and sport; `completed` flag. History of a finished session is immutable.

API / ownership:

- User-owned; authenticated CRUD for exercises, routines, sessions, and sets.
- Web area `/workouts` (or equivalent) distinct from Schedule and Habits; home surfaces today’s planned session.

Out of scope for BL-009: rest timer UX polish, PRs/charts, weekly planner, AI program generation, gym check-in (Wellhub), wearables, supersets/RPE.

Status: done (issue [#17](https://github.com/AllanCordova/uplive/issues/17), PR [#23](https://github.com/AllanCordova/uplive/pull/23)).

## BL-010 — Live session logging UX

Make the in-gym loop as fast as top loggers (Hevy / Strong).

Requirements:

- Start a session from a routine; show one exercise at a time with Previous/Next (already in the live session screen).
- **Previous values** on each set row: last completed numbers for that exercise **in this routine** (read-only hint; empty cells to fill — do not auto-overwrite “not done yet”).
- Filling the required numbers marks the set complete and persists: weight and reps (or duration) for strength; intensity and time for cardio and sport. Then start a **rest timer** (per exercise or global; adjustable duration).
- Default unit kg; account preference for lb later is fine.
- Finish session: immutable history; finishing updates the routine from today’s last completed sets. Cancel discards in-progress work (or keeps draft — decide at implementation; prefer draft survival across reload in BL-010 if cheap).
- Draft / reload: in-progress sets and timer state should survive a browser refresh when practical (web-first).

Out of scope: Apple Watch sync, plate calculator, supersets, RPE, video.

Status: done (issue [#18](https://github.com/AllanCordova/uplive/issues/18)).

## BL-011 — Workout history and personal records

After sessions exist, show progress without a heavy chart library.

Requirements:

- Session history list (by date) and session detail (exercises + sets).
- Per-exercise personal records (e.g. best weight at a rep count, or best estimated 1RM with a named formula such as Epley, labeled as estimate).
- Simple volume for a session (sum of weight × reps where applicable).
- Optional lightweight trends (last N sessions for one exercise) — table or sparkline is enough.

Out of scope: muscle maps, social feed, CSV import/export (later).

Status: todo (issue [#19](https://github.com/AllanCordova/uplive/issues/19)).

## BL-012 — Stable weekly plan and next load

Program like Ladder / Alpha Progression: a **coherent week**, not a daily AI that swaps exercises.

Requirements:

- Assign routines to weekdays (same week strip mental model as home / habits).
- Home or Workouts “today” card: planned routine for today, start session, or mark rest.
- Moving a planned day does not rewrite history; missing a day does not silently skip the next routine in a program queue (if a queue exists).
- **Next load suggestion**: after enough history on a routine exercise, show an editable suggested target weight/reps for the next session (e.g. when top sets hit the top of the rep range). Suggestion never auto-applies to the routine without confirmation; jumps must stay small and editable (avoid JEFIT-style huge jumps).
- Optional later: ordered program queue of routines (PPL / upper-lower). Can ship week mapping first, queue second, in the same BL if kept small.

Out of scope: regenerating a new exercise list every day, periodization engines, human coach chat, audio coaching.

Status: in progress (issue [#20](https://github.com/AllanCordova/uplive/issues/20)).

## BL-013 — Link workouts to habits

Keep domains separate; optionally wire completion.

Requirements:

- A routine or “training” habit link: user picks an existing Habit.
- Completing a workout session increments that habit’s check-in for the session date once (respect habit `schedule_days` and `target_per_day`). Undoing/cancelling the session reverses the increment when safe.
- Habits UI never shows loads; Workouts UI owns sets.
- Extra sessions the same day still log in Workouts; habit only increments once unless `target_per_day` > 1 and product decides otherwise (default: one auto check-in per completed session up to target).

Out of scope: weekly “3× per week” habit goals that ignore weekdays (possible later Habits extension).

Status: done (issue [#21](https://github.com/AllanCordova/uplive/issues/21)).

## BL-014 — Ready habit templates

Let a person start habits from a short catalog, the way To-Do List - Schedule Planner offers ready habits, and still create a custom habit.

Requirements:

- `/habits` shows only the person’s habits. A plus button in the top right opens `/habits/new`.
- `/habits/new` shows a centered ready-habit gallery such as “It's time to pray.”, “It's time to study.”, and “Drink water, keep healthy”, plus more starter habits. The gallery keeps up to 5 cards in each column and fills the last column.
- The ready-habit gallery has a search input and a category select. Each ready habit has a category. Adding a ready habit stores that category on the habit.
- Each ready habit card shows an icon, name, and schedule. Every-day habits show “Every day”. Other schedules show weekday badges.
- Cards are selectable. After at least one card is selected, an Add button appears on the right of the Ready habits title.
- Add creates the selected habits and returns to `/habits`. A "Create custom habit" button on `/habits/new` opens the habit form modal so a person can also create a custom habit from scratch.
- A ready habit already on the person’s list shows as added and cannot be selected again.

Out of scope: reminders, habit icons stored on the habit, and seeding templates automatically for every new account.

Status: done (issue [#27](https://github.com/AllanCordova/uplive/issues/27), PR [#28](https://github.com/AllanCordova/uplive/pull/28)).

## BL-015 — Nutrition domain: foods, targets, and daily diary

Add a **Nutrition** domain separate from Tasks, Habits, and Workouts: a fast daily calorie and macronutrient diary inspired by MacroFactor, Cronometer, FatSecret, and Brazil’s daily staples. Nutrition data lives here; tasks, habits, and workouts never store kcal or grams.

Entities (decided):

- **Nutrition goal** (one per user): `calories_target`, `protein_target_g`, `carbs_target_g`, `fat_target_g`. Editable directly in kcal/grams; web offers an optional Mifflin-St Jeor + activity-level TDEE calculator helper that prefills targets without forcing them.
- **Food** (user-owned library): `name`, optional `brand`, `serving_size` (decimal > 0), `serving_unit` (e.g. `g`, `ml`, `unit`), `calories`, `protein_g`, `carbs_g`, `fat_g`, `source` (`starter` | `custom` | `open_food_facts`), optional `external_id`, optional `image_url`, `archived`. First list seeds a curated TACO-inspired starter catalog of everyday staple foods without overwriting user edits. Users can create/edit/archive custom foods and browse/search Open Food Facts (proxied via a backend `FoodSearchPort` adapter with product images) to import packaged products into their library.
- **Meal entry**: one logged item on a local calendar date (`occurred_on` `YYYY-MM-DD`, `meal_slot`: `breakfast` | `lunch` | `dinner` | `snacks`, optional `food_id` nullified if food is deleted, frozen `name`, `quantity`, `unit`, frozen `calories`, `protein_g`, `carbs_g`, `fat_g`, `position`, plus linked food `image_url` when available). Editing or deleting a food never rewrites historical diary entries.

Behavior:

- Daily diary (`/nutrition`) navigated by local date (`YYYY-MM-DD`) with a clean, guilt-free summary bar (consumed vs. target for kcal, protein, carbs, fat; no automatic workout-calorie subtraction).
- Fast logging loop: recent/frequent foods shown first, **Quick Add** (log kcal + P/C/F directly without creating a food), and **Copy meal** / **Copy previous day** into the selected date.
- Home (`/`) displays a Today's nutrition summary card linking to `/nutrition`; both desktop nav and the mobile bottom tab bar include `Nutrition`.
- Authenticated, email-verified only; all operations scoped to `current_user`. Deleting a user removes their nutrition goal, foods, and meal entries.

Out of scope for BL-015: saved multi-ingredient recipes (`BL-016`), weekly averages & consistency summary (`BL-017`), body weight & adaptive calorie suggestions (`BL-018`), micronutrients/fiber breakdown, intermittent fasting timers, barcode camera scanner, AI photo logging, water tracking (stays in Habits), social feed.

Status: done (issue [#32](https://github.com/AllanCordova/uplive/issues/32)).

## BL-016 — Saved meals and recipes

Let a person group foods they eat together (e.g. “Post-workout shake”, “Standard lunch”) and log them in one click.

Requirements:

- **Saved meal / recipe** (user-owned): `name`, optional `notes`, `default_servings` (decimal > 0, default 1), and ordered ingredient items (`food_id`, `quantity`, `unit`) with computed per-serving kcal and P/C/F totals.
- CRUD for saved meals; logging a saved meal into any `meal_slot` on a date with a serving multiplier (`0.5×`, `1×`, `1.5×`, custom) creates frozen `MealEntry` snapshot(s) so later recipe edits never alter past days.
- One-action “Save meal as template” from an already logged meal block on `/nutrition`.
- Deleting a food referenced by a saved meal is handled cleanly (preserve frozen snapshot or prevent silent corruption).

Out of scope: public recipe sharing, grocery lists, automated meal-plan generation.

Status: todo (issue [#33](https://github.com/AllanCordova/uplive/issues/33)).

## BL-017 — Nutrition weekly summary and Home hub card

Surface consistency across the week and connect Nutrition to the upLive Home day without coupling domains.

Requirements:

- **Weekly summary** on `/nutrition`: 7-day strip with daily calorie totals and rolling 7-day averages for kcal, protein, carbs, and fat against daily targets.
- **Home hub (`/`)**: compact today’s Nutrition card alongside Schedule, Habits, and today’s Workout showing consumed vs. target kcal + P/C/F and a quick link to `/nutrition`.
- Nav bar adds `Nutrition` (`/nutrition`) alongside Home · Schedule · Habits · Workouts.
- Keep domains separate: Habits never show grams/kcal; Workouts never show food logs.

Out of scope: optional Habit auto check-in link (may add later if needed), CSV export, heavy charting libraries.

Status: todo (issue [#34](https://github.com/AllanCordova/uplive/issues/34)).

## BL-018 — Body weight log and adaptive calorie suggestions

Add MacroFactor-inspired body weight tracking and editable weekly target suggestions after the food diary exists.

Requirements:

- **Body weight log** (user-owned): `occurred_on` (unique per user/day), `weight_kg`, optional `notes`.
- Show logged weight alongside a smoothed weight trend (rolling/EMA trend) so single-day water fluctuations do not distort progress.
- **Editable weekly calorie suggestion**: when enough recent food + weight data exists (e.g. ≥ 14 logged days in a rolling window) and the user sets a goal direction (`lose` | `maintain` | `gain` with a safe weekly rate), estimate real energy expenditure and show an **editable** suggested calorie/macro target adjustment.
- Suggestions **never auto-apply** without explicit user confirmation (same trust rule as Workouts `BL-012` next-load suggestions).

Out of scope: body-fat % estimation, smart-scale/wearable Bluetooth sync, medical diagnostics.

Status: todo (issue [#35](https://github.com/AllanCordova/uplive/issues/35)).

## Future (not scheduled)

Ideas; do not implement until a backlog ID is opened:

- Recurring tasks (daily / weekly / monthly / custom rule; series edit vs single occurrence).
- Subtasks / checklist items under a parent task.
- Calendar views (day / week / month) on the web client driven by `due_at`.
- Habit reminders / multiple times per day (reuse reminder channel from BL-006 when practical).
- Notes domain separate from task description.
- Attachments / links on a task.
- Native mobile client consuming the same API.
- Workout supersets, RPE, plate calculator, seeded video library.
- Wellhub / TotalPass check-in integration; body-composition diary; wearable readiness.
- CSV export/import for workout history; calendar block export for gym time only.
