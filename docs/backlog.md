# Backlog

Product direction: upLive is a **Life OS** that unifies apps people would otherwise keep separate — schedule (tasks), consistency (habits), training (workouts), nutrition (calories & macros), and study (subjects, notes, questions, exams, and review cards) — and reads them back as one personal performance picture, without becoming a free-form Notion. Domains stay concrete and separate; they meet on the same day (home), through optional links (e.g. finishing a workout can complete a habit), and in the Performance domain (energy balance, training evolution, life attributes). Mobile is out of scope for now; keep the API shape usable later from another client.

Research notes:
- Workouts domain: `reports/Apps de treino bem avaliados.md`
- Nutrition domain: `reports/Apps de nutricao bem avaliados.md`
- Study domain: `reports/Apps de estudo bem avaliados.md`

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
- Settings: `/settings` opens from a header icon. `/settings/personal-information` opens from the header name and edits name, email, sex, age, height, today’s weight, and password. Changing the email requires verification again. Changing the password signs the person out.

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
- Keep the same mailer templates and token flows.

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

Out of scope: muscle maps (see BL-020), social feed, CSV import/export (later).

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
- **Food** (user-owned library): `name`, optional `brand`, `serving_size` (decimal > 0), `serving_unit` (e.g. `g`, `ml`, `unit`), `calories`, `protein_g`, `carbs_g`, `fat_g`, `source` (`starter` | `custom` | `open_food_facts`), optional `external_id`, optional `image_url`, `archived`. First list seeds a curated TACO-inspired starter catalog of everyday staple foods without overwriting user edits. Diary search uses a curated staple catalog (cooked foods per 100 g, countable foods per unit) and updates as the person types. Filters are carbs, protein, fat, salads, fruits, and dairy. The catalog includes those TACO salads and dairy foods per 100 g. Fruits are logged by the piece (a slice for papaya, pineapple, and melon). Users can create/edit/archive custom foods. Packaged Open Food Facts rows may exist in the local catalog, but they are not what search returns.
- **Meal entry**: one logged item on a local calendar date (`occurred_on` `YYYY-MM-DD`, `meal_slot`: `breakfast` | `lunch` | `dinner` | `snacks`, optional `food_id` nullified if food is deleted, frozen `name`, `quantity`, `unit`, frozen `calories`, `protein_g`, `carbs_g`, `fat_g`, `position`, plus linked food `image_url` when available). Editing or deleting a food never rewrites historical diary entries.

Behavior:

- Daily diary (`/nutrition`) navigated by local date (`YYYY-MM-DD`) with a clean, guilt-free summary bar (consumed vs. target for kcal, protein, carbs, fat; no automatic workout-calorie subtraction).
- Fast logging loop: recent/frequent foods shown first, **Quick Add** (log kcal + P/C/F directly without creating a food), and **Copy meal** / **Copy previous day** into the selected date.
- Home (`/`) displays a Today's nutrition summary card linking to `/nutrition`; both desktop nav and the mobile bottom tab bar include `Nutrition`.
- Authenticated, email-verified only; all operations scoped to `current_user`. Deleting a user removes their nutrition goal, foods, and meal entries.

Out of scope for BL-015: saved multi-ingredient recipes (`BL-016`), body weight & adaptive calorie suggestions (`BL-018`), micronutrients/fiber breakdown, intermittent fasting timers, barcode camera scanner, AI photo logging, water tracking (stays in Habits), social feed. The optional “add workout calories to today’s target” control and the eaten-vs-spent chart live in BL-019. This diary still does not subtract workout kcal from food consumed.

Status: done (issue [#32](https://github.com/AllanCordova/uplive/issues/32)).

## BL-016 — Saved meals and recipes

Let a person group foods they eat together (e.g. “Post-workout shake”, “Standard lunch”) and log them in one click.

Requirements:

- **Saved meal / recipe** (user-owned): `name`, optional `notes`, `default_servings` (decimal > 0, default 1), and ordered ingredient items (`food_id`, `quantity`, `unit`) with computed per-serving kcal and P/C/F totals.
- CRUD for saved meals; logging a saved meal into any `meal_slot` on a date with a serving multiplier (`0.5×`, `1×`, `1.5×`, custom) creates frozen `MealEntry` snapshot(s) so later recipe edits never alter past days.
- One-action “Save meal as template” from an already logged meal block on `/nutrition`.
- Deleting a food referenced by a saved meal is handled cleanly (preserve frozen snapshot or prevent silent corruption).

Out of scope: public recipe sharing, grocery lists, automated meal-plan generation.

Status: done (issue [#33](https://github.com/AllanCordova/uplive/issues/33)).

## BL-018 — Body weight log and adaptive calorie suggestions

Add MacroFactor-inspired body weight tracking and editable weekly target suggestions after the food diary exists.

Requirements:

- **Body weight log** (user-owned): `occurred_on` (unique per user/day), `weight_kg`, optional `notes`.
- Show logged weight alongside a smoothed weight trend (rolling/EMA trend) so single-day water fluctuations do not distort progress.
- **Editable weekly calorie suggestion**: when enough recent food + weight data exists (e.g. ≥ 14 logged days in a rolling window) and the user sets a goal direction (`lose` | `maintain` | `gain` with a safe weekly rate), estimate real energy expenditure and show an **editable** suggested calorie/macro target adjustment.
- Suggestions **never auto-apply** without explicit user confirmation (same trust rule as Workouts `BL-012` next-load suggestions).

Out of scope: body-fat % estimation, smart-scale/wearable Bluetooth sync, medical diagnostics.

Status: done (issue [#35](https://github.com/AllanCordova/uplive/issues/35)).

## BL-019 — Energy balance between workouts and nutrition

Open a **Performance** domain that reads Workouts and Nutrition. Workouts never store kcal. Meals never store sets. This first slice is an energy balance: estimated calories spent versus calories eaten. Every burned number is labeled an estimate. It does not rewrite the adaptive calorie engine (BL-018) and it does not subtract food on the nutrition diary (BL-015 stays guilt-free).

Calorie estimate (decided):

- Only **completed** sessions count. Cancelled and in-progress sessions contribute 0.
- **Cardio and sport**: kcal = MET × body weight kg × hours. Hours come from completed sets’ `duration_seconds`. If a session has no set durations, use `completed_at − started_at` with the cap below. MET comes from a small built-in table keyed by starter activity name; unknown activities use a default MET for that `activity_kind`. Intensity 1–10 selects a low, mid, or high band inside that activity’s range.
- **Strength**: do not turn volume load into kcal. Volume-based burns run high and invite eating the error back. Use session duration (`completed_at − started_at`) × a modest fixed MET (about 3.5).
- Cap any single session at 3 hours so a timer left open cannot invent a huge burn.
- Body weight is the latest body-weight log on or before the session date. With no log, skip workout kcal for that day and say why. Do not invent a weight.
- **Basal** on the spent line uses Mifflin-St Jeor, the same formula as the existing TDEE helper, from a saved body profile (`sex`, `age_years`, `height_cm`) plus that day’s weight. The profile is optional. If profile or weight is missing, omit basal, keep eaten vs workout kcal, and prompt once for the missing piece. Do not guess sex, age, or height.

Optional target bump (decided):

- Nutrition setting `include_workout_calories_in_target`, default **off**.
- Off: workout kcal stays off the diary calorie target. It still counts in the nutrition day-balance bar and on `/workouts`.
- On: the displayed target for that day is `calories_target` + that day’s workout kcal estimate. The choice is an explicit Nutrition control (“Add workout calories to today’s target?”). It does not save a new goal, does not change past stored targets, and does not feed the adaptive calorie suggestion. Consumed food is never reduced by workout kcal.

Chart (decided):

- `/performance` shows the current week in local dates as two lines: **Calories eaten** and **Calories spent** (basal, when available, plus the workout estimate). A lightweight chart is enough (SVG is fine; no new chart platform).
- The gap between the lines is the week’s estimated balance, labeled as an estimate.
- The same day’s balance also appears on `/nutrition` as a deficit or surplus bar: eaten versus the daily calorie target, plus exercise kcal when the estimate exists. `/workouts` shows that day’s exercise kcal. Food eaten is not reduced.
- Home links to `/performance`. Nav gains Performance without removing Nutrition or Workouts.

API / ownership:

- Authenticated, email-verified, scoped to `current_user`.
- Read existing meals, sessions, and body-weight logs. Persist only the preference flag and the optional body profile.
- Deleting a user removes that preference and profile.

Out of scope: wearables, heart-rate kcal, per-user MET editing, changing BL-018 suggestions, RPE on strength sets.

Status: done (issue [#43](https://github.com/AllanCordova/uplive/issues/43)).

## BL-020 — Strength evolution index and muscle stimulus map

Show strength progress that is deeper than a session counter, without claiming kilograms of muscle. The score is computed in the domain. The client does not submit it.

Index (decided):

- **Volume load**: sum of `weight × reps` on completed strength sets that have both numbers. Reps-only sets do not invent a load.
- **Load progression**: for each exercise, compare the best completed set in this session with the previous completed session of the same frozen exercise name. A hit is a heavier weight, or the same weight with more reps. BL-011 still owns the personal-record list; this index only reads history.
- **Nutrition bonus**: if protein eaten that local day is at least `protein_target_g`, multiply that day’s strength score by **1.1**. Otherwise **1.0**. The bonus never exceeds 1.1 and the UI never calls it muscle gained.
- **Score**: that day’s volume load, plus 100 for each load increase, then the protein multiplier. Round to a whole number. Sum the days in the window.
- The dashboard index stays the last 28 days. The season attribute in BL-022 uses the same formula over the active season, then scales it into 0–100. The result is a score, not body composition.

Muscle map (decided):

- Color a simple body figure from stimulus in the **last 7 days**, using the muscle groups exercises already have (`chest`, `back`, `shoulders`, `arms`, `legs`, `core`). `other` is a label, not a body region.
- Color means recent stimulus, so a group can cool down. Lifetime volume would paint everything hot. No finer anatomy in this item. Bands are completed sets in that group: 0 neutral, 1–3 low, 4–7 mid, 8 or more high.
- Groups with no completed work stay neutral. Copy does not say a muscle grew.

Out of scope: bioimpedance, body-fat %, RPE logging, supersets, a finer muscle atlas, social comparison.

Status: done (issue [#44](https://github.com/AllanCordova/uplive/issues/44)).

## BL-021 — Sport practice levels and skill milestones

Sports and cardio progress by practice time and by milestones the person writes. They do not use the strength index.

Practice (decided):

- Each completed sport or cardio workout appears on its own. Hours come from the `duration_seconds` entered on those sets, grouped by frozen exercise name. A missing duration adds nothing. No separate goal is required.
- Level is `floor(sqrt(hours))`. Early hours level faster than later hours. The UI always shows hours next to the level (for example “Level 4 · 18 h”).
- Strength exercises do not gain sport levels.

Milestones (decided):

- User-owned milestone: `title`, the activity it belongs to, optional `distance_km` and optional `duration_seconds` as the person wrote them, `status` `open` | `completed`, optional `completed_on`.
- A goal with a distance and/or duration is completed by a finished sport or cardio workout of that same activity whose logged distance and duration already meet it. A goal with no number stays open until the person marks it done. The workout log is the only practice entry.
- A completed milestone is a visible mark on that activity. It does not change the strength score or nutrition targets.
- No preset skill tree is required. The person writes the milestones they care about.

Out of scope: video analysis, coach chat, public sharing, a built-in technique encyclopedia.

Status: in progress (issue [#45](https://github.com/AllanCordova/uplive/issues/45)).

## BL-022 — Life attributes, rust, and seasons

Read Tasks, Habits, Workouts, and Nutrition into one picture on `/performance`. Attribute points are derived. The client does not submit them.

Attributes for the active season, each 0–100:

- **Strength**: `min(100, round(sqrt(season strength index / 10)))`, using the BL-020 index over the season.
- **Agility**: `min(100, level × 10 + 5 per completed milestone)`. Level is `floor(sqrt(hours))` for sport and cardio logged in the season. 100 hours reaches 100 before milestones.
- **Vitality**: among nutrition days that were actually logged, the share that hit the protein target and stayed within 10% of the calorie target. Linked habits, if any, are averaged with that share. No linked habit means nutrition alone. Do not create a sleep or water entity here. A missing side is left out, not scored as zero.
- **Discipline**: the average of habit completion on scheduled days and tasks completed among tasks due in the season. A day a habit is not scheduled is not a miss. If one side has nothing to do, the other stands alone.
- **Intellect**: reserved for a future Studies domain. Show the axis locked, not as zero.

The radar names the source of each axis in one line, so the picture is not a black box.

Rust (decided):

- An attribute with no qualifying log for 14 days then loses 5 points per further week.
- Decay stops at half of that attribute’s pre-rust score, rounded. A break never wipes the attribute to zero.
- One qualifying log ends the decay.
- A planned workout rest day (BL-012) is not absence for Strength.
- No notification channel in this item.

Seasons (decided):

- One active season, default length 90 days, opened as Season 1, with a name the user can edit (for example “Summer”). It stays open after 90 days until the person closes it.
- Closing a season freezes the four scored attributes and how much each rose since the season opened, then opens the next season the same day. Intellect stays locked. Later rust or edits do not rewrite a frozen report.
- The radar shows the active season. Past seasons are read-only.

`/performance` holds the week energy chart (BL-019), the muscle map (BL-020), sport levels (BL-021), the radar, and the season report. Home and nav include Performance beside the other domains.

Out of scope: leaderboards, friends, purchasable points, streaks that reset progress to zero, building Studies, push notifications.

Status: in progress (issue [#46](https://github.com/AllanCordova/uplive/issues/46)).

## BL-023 — Objectives setup

After a verified sign-in, ask once what the person wants to improve and write the answers into Habits, Workouts, and Nutrition. Schedule stays the person’s own checklist. The questionnaire is not required.

State (`objective_profiles`, one row per user):

- `pending`: new accounts. The questionnaire opens on the first authenticated page.
- `dismissed`: the person chose **Not now**. A floating **Set your goals** button stays above the mobile tab bar until they finish.
- `completed`: they reached the end, including when every chapter was skipped. The questionnaire and the button do not return.
- Accounts that already exist when this ships are `dismissed`, so the modal does not open on top of a life they already set up. The button is still there.
- Draft answers, including the current step, are saved on the server. Reload resumes that step. **Not now** writes nothing into the other domains.

Chapters, each with **Skip this part**. Only **Finish** or **Not now** changes status. **Finish** applies the draft once, in one transaction. A completed profile cannot be applied again. Later edits happen in each domain.

Habits:

- One question at a time: each offer is yes or no, then a day preset (every day, weekdays, or Mon/Wed/Fri) and, for counted or timed habits, one amount. The questionnaire does not ask for a note.
- Water is asked in liters, from 0.25 L to 4 L in 0.25 L steps, on a glass that fills and empties. The habit stores that amount as quarter-liter check-ins (`target_per_day`, so 2 L is 8) and writes “2 L a day.” on the description. Other counted habits use `target_per_day`. Timed habits use a clock, from 5 minutes to 8 hours, and store that length in `description` (“About 25 minutes a day.” or “About 2 hours a day.”). Habit gains no duration column.
- Created titles match the ready-habit catalog. An existing title is skipped.

Workouts:

- One question at a time: training goals (more than one: build muscle, get stronger, get lean, keep moving), experience, gym or home, days per week (2, 3, 4, or 5, mapped to a weekday set), session length on a clock from 15 minutes to 3 hours, one muscle focus or balanced, and any areas to avoid or none.
- Sex, age, height, and weight are one question each, asked once, and reused for calories.
- `RoutinePlan` builds real routines from the starter library only. It does not invent exercises or loads. Sets and reps follow experience and every chosen goal: a beginner stays on 3×10; once they are past beginner, a strength goal puts compounds on 5×5, and a muscle or get-lean goal puts the other lifts on 3×10. Splits: 2 days full body A/B; 3 days push/pull/legs, or full body A/B/C for beginners; 4 days upper/lower; 5–6 days push/pull/legs repeated. Home uses squat, walking lunge, pull-up, plank, and calf raise. Every avoided area is applied. A routine named like one the person already has is skipped. If “Work out” was created, the routines link to that habit.

Nutrition:

- One question at a time: one direction (lose, maintain, or gain — the calorie target is a single number, so losing weight is chosen here even when training goals include getting stronger), pattern, any restrictions or none, activity level, and 3 or 4 meals.
- Body questions appear, one at a time, only when those fields are still empty.
- Apply saves sex, age, and height on performance settings, today’s weight, and a calorie/macro goal from Mifflin-St Jeor (same deltas as the nutrition helper: −400 / 0 / +250, floor 1200). It copies the staple foods used into the person’s foods and creates Breakfast, Lunch, Dinner, and Snack when a fourth meal was asked. Portions scale toward the calorie target. The diary is not filled.

API: `GET /objectives`, `PATCH /objectives`, `POST /objectives/apply`.

Out of scope: Schedule prompts, an external model, regenerating the plan later, and filling the food diary.

Status: in progress (issue [#53](https://github.com/AllanCordova/uplive/issues/53)).

## BL-024 — Study domain: subjects and study hours

Add a **Study** domain separate from Tasks, Habits, Workouts, and Nutrition. Study data lives here. The interface in Portuguese says **Estudos** and **matérias**. The Task category Study stays a label on a task, not a subject notebook. Habits stay frequency. Workouts stay sets. Nutrition stays kcal.

Entities (decided):

- **Subject** (user-owned): required `name`; optional `cover` with the same upload rules as workout routine covers (PNG, JPEG, or WebP, up to 2 MB; the list shows the cover or the subject initial); optional `description`; optional `weekly_hour_goal` in hours for that subject. Leave the goal empty until the person sets it. No invented default hours. No cap on how many subjects a person can create.
- **Study session** (user-owned): `subject_id`, local date `occurred_on` (`YYYY-MM-DD`), duration, optional short note. Manual duration entry is required. A browser timer may be added if it survives a tab reload. Freeze the subject name on the session so a later rename does not rewrite history. Week total for a subject is the sum of that subject’s sessions in the local week.

Behavior:

- CRUD for subjects. List shows cover or initial, name, and, when a goal exists, this week’s hours against the goal.
- Log, edit, and delete study sessions for a subject. Totals roll up by local day and by local week. No 5 a.m. day reset, phone blocking, or hour ranking.
- Web area `/study`, distinct from Schedule, Habits, Workouts, and Nutrition. Home may show a compact Study card with today’s or this week’s hours. Desktop nav and the mobile shell include Study without removing the other domains.
- Authenticated, email-verified only; all operations scoped to `current_user`. Deleting a user removes their subjects and study sessions.
- Completing a study session does not increment a habit in this item.

Out of scope for BL-024: notes (`BL-025`), questions (`BL-026`), exams (`BL-027`), flashcards (`BL-028`), feedback and sharing (`BL-029`), linking a study session to a habit, Forest-style games, YPT groups, AI study plans.

Status: pending (issue [#58](https://github.com/AllanCordova/uplive/issues/58)).

## BL-025 — Study notes

Keep the person’s own notes inside a Study subject. Notes are titled pages, not a wiki and not a handwriting canvas.

Requirements:

- **Note** (user-owned): `subject_id`, required `title`, `body` in plain text or Markdown, `created_at`, `updated_at`.
- CRUD for notes on a subject. Search notes by title and body.
- Renaming a subject keeps the notes attached to that subject.
- No nested pages, ink canvas, handwriting, OCR, PDF markup, or generated notes.

Out of scope: collaborative editing, attachments beyond the note body, AI summaries.

Status: pending (issue [#59](https://github.com/AllanCordova/uplive/issues/59)).

## BL-026 — Question bank with stored answers

Let the person author questions in a subject and store the answer so the app can mark a hit or a miss.

Requirements:

- **Question** (user-owned): `subject_id`, required stem, optional alternatives, required answer key, optional explanation.
- CRUD for questions on a subject. The bank is personal authorship, not a marketplace and not a filter over another company’s catalog.
- Practice: show the stem, take the person’s answer, compare it with the stored key, and persist the attempt as a hit or a miss with the local date.
- After an attempt, the person can see the stored key and the optional explanation.
- A subject’s question list, or a named selection of those questions, is the notebook. It is not a saved filter on an external bank.

Out of scope: public question banks, teacher comments, official annulled items, ranking, auto-grading a render-only exam (`BL-027`).

Status: pending (issue [#60](https://github.com/AllanCordova/uplive/issues/60)).

## BL-027 — Render-only exams and self-scored results

Let the person register an exam that the app only renders, then record how many they got right and wrong.

Requirements:

- **Exam** (user-owned): `subject_id`, required title, rendered material (attached file or pages the app displays), optional local date.
- The app shows the exam. It does not grade it and does not reveal a stored key for that sitting.
- After the sitting, the person records the hit count and the miss count. Optional: total items, blank count, and minutes.
- Persist the dated result with its source marked as self-scored, so later feedback does not mix it with auto-graded question attempts from `BL-026`.
- Accuracy later uses hits / scored items. Blank items stay separate.

Out of scope: automatic exam grading, TRI, predicted scores, pass/fail labels, photo of an answer sheet, national rankings.

Status: pending (issue [#61](https://github.com/AllanCordova/uplive/issues/61)).

## BL-028 — Front and back flashcards

Add simple review cards to a Study subject: question on the front, answer on the back.

Requirements:

- **Card** (user-owned): `subject_id`, required `front`, required `back`.
- CRUD for cards on a subject.
- Review session: show the front, flip to the back, the person marks hit or miss, then the next card. End screen shows how many cards were reviewed.
- Persist each review (`card`, hit or miss, when) so a later scheduler has history.
- No cloze, image occlusion, reverse-card generation, SM-2, FSRS, or Again/Hard/Good/Easy buttons in this item.

Out of scope: shared decks, public sets, spaced-repetition intervals, AI card generation.

Status: pending (issue [#62](https://github.com/AllanCordova/uplive/issues/62)).

## BL-029 — Study feedback and private result sharing

After Study has stored hours, question attempts, exam scores, and card reviews, show private feedback and let the person share their own result.

Requirements:

- Per subject: hits, misses, and accuracy from auto-graded question attempts; self-scored exam hits, misses, and accuracy kept labeled as self-scored; hours this week against the optional goal; cards reviewed.
- Dated history of exam scores and question-practice results. A single day is a weak progress signal; the history is the trend.
- Optional weak-topic or miss list only after a minimum number of attempts. Retry of missed authored questions is allowed.
- Export or print the person’s own result or study material. Default visibility stays private.
- No feed, ranking, live group, public-by-default set, or comparison with other people.

Out of scope: FSRS retention tables, streaks that reset to zero, XP, leagues, AI coaching, readiness labels that claim the person is exam-ready.

Status: pending (issue [#63](https://github.com/AllanCordova/uplive/issues/63)).

## BL-030 — Teacher role and routine builder for another user

Add a `teacher` role so a permitted person can list users, view and delete workouts on a target account, and create a workout routine there. Members keep creating only their own routines.

Requirements:

- `users.role` is `member` or `teacher`. `/me` returns `role`.
- Grant `teacher` to `allanlegendes2017@gmail.com` (and the mistyped `gmai.com` address if that account exists).
- `/teacher` lists users. Each row has a `...` button that opens a centered modal with Workouts, Build workout, and Access link. Workouts opens `/teacher/users/:userId/routines`. Build workout opens `/teacher/users/:userId/routines/new`.
- The workouts page lists the routines registered on that account. The teacher can open a routine to view its exercises and delete it from the student's account.
- The create page copies a prompt for an external LLM, accepts pasted JSON, shows a preview, then opens the existing routine builder for manual edits.
- The pasted JSON may be one routine or a list of day routines, so a full week can be previewed and saved together. `schedule_days` accepts one weekday or a list.
- JSON exercise names must match the target user's library. Unknown names stay visible in the preview and are not saved.
- Saving writes the routine on the target user through `POST /teacher/users/:user_id/routines`. Listing, viewing, and deleting use `GET /teacher/users/:user_id/routines`, `GET /teacher/users/:user_id/routines/:id`, and `DELETE /teacher/users/:user_id/routines/:id`.
- Teacher screens and APIs require a verified teacher. The server rejects members with 403. Hiding the nav link is not enough.
- The teacher user list can generate an access link. Opening `/access/:token` signs that browser in as the target user and keeps the login until sign-out.
- Cover upload stays on the owner's own routine flow.

Out of scope: teacher editing another person's sessions, habits, or nutrition; in-app LLM calls; assigning the teacher role from the UI.

Status: in progress (issue [#64](https://github.com/AllanCordova/uplive/issues/64)).

## Future (not scheduled)

Ideas; do not implement until a backlog ID is opened:

- Recurring tasks (daily / weekly / monthly / custom rule; series edit vs single occurrence).
- Subtasks / checklist items under a parent task.
- Calendar views (day / week / month) on the web client driven by `due_at`.
- Habit reminders / multiple times per day (reuse reminder channel from BL-006 when practical).
- Attachments / links on a task.
- Native mobile client consuming the same API.
- Workout supersets, RPE, plate calculator, seeded video library.
- Wellhub / TotalPass check-in integration; body-composition diary; wearable readiness.
- CSV export/import for workout history; calendar block export for gym time only.
- Study spaced repetition (SM-2 / FSRS), question marketplaces, auto-graded exams, AI-generated notes or cards, OCR, and public study feeds.
