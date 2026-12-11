# Backlog

Product direction for the todolist follows common **To-Do List / Schedule Planner** apps (daily planner, reminders, categories, calendar): deepen the Task entity and planning UX on the authenticated web app first. Mobile is out of scope for now; keep the API shape usable later from another client.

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

Status: todo.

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

## Future (not scheduled)

Ideas from Schedule Planner apps; do not implement until a backlog ID is opened:

- Recurring tasks (daily / weekly / monthly / custom rule; series edit vs single occurrence).
- Subtasks / checklist items under a parent task.
- Calendar views (day / week / month) on the web client driven by `due_at`.
- Notes domain separate from task description.
- Attachments / links on a task.
- Native mobile client consuming the same API.
