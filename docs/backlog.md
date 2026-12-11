# Backlog

Product direction for the todolist follows common **To-Do List / Schedule Planner** apps (daily planner, habits, reminders, categories, calendar): deepen Tasks and add a Habits tracker on the authenticated web app first. Mobile is out of scope for now; keep the API shape usable later from another client.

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

Status: in progress (issue [#10](https://github.com/AllanCordova/uplive/issues/10)).

## BL-008 — Habit history and stats

Extend habits with progress visibility after BL-007 exists.

Requirements:

- Habit detail (or panel) shows a simple history: which scheduled days in a month were completed / missed / skipped.
- Summary stats: completion rate over the last 7 and 30 days, current streak, best streak.
- API returns aggregates for a habit (and optionally a lightweight “today overview” across habits: due today, completed today).
- No heavy chart library required in v1; a calendar heatmap or week strip is enough.

Status: todo (issue [#11](https://github.com/AllanCordova/uplive/issues/11)).

## Future (not scheduled)

Ideas from Schedule Planner apps; do not implement until a backlog ID is opened:

- Recurring tasks (daily / weekly / monthly / custom rule; series edit vs single occurrence).
- Subtasks / checklist items under a parent task.
- Calendar views (day / week / month) on the web client driven by `due_at`.
- Habit reminders / multiple times per day (reuse reminder channel from BL-006 when practical).
- Notes domain separate from task description.
- Attachments / links on a task.
- Native mobile client consuming the same API.
