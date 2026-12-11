# Backlog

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

Status: todo (issue [#3](https://github.com/AllanCordova/uplive/issues/3)).
