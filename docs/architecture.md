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
│   │   │   ├── infrastructure/auth/   # User/session repos + mailer adapter
│   │   │   ├── infrastructure/tasks/  # ActiveRecord task repository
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
│       │   ├── components/      # Shared UI (Paginator, ...)
│       │   ├── lib/             # Shared Axios instance (withCredentials)
│       │   ├── tasks/           # Todolist: domain, application, infrastructure, ui
│       │   └── theme/           # Ant Design ConfigProvider theme
│       └── public/
├── docs/
│   ├── architecture.md
│   ├── backlog.md
│   └── testing.md
├── .github/
│   └── workflows/
│       └── ci.yml           # PR/main test pipeline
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

### Tasks (todolist)

- **Entity**: Task with `title`, optional `description`, `position`, owner `user_id`, plus planner fields `status` / `completed_at`, optional `due_at`, `priority`, `starred`, and card `color` (BL-004). Categories (BL-005) and reminders (BL-006) are next; recurrence/subtasks/calendar stay in backlog “Future”.
- **Ownership**: every task belongs to one user; repository and use-case calls take `user_id` so list/show/create/update/delete/reorder never cross accounts. Position counters are per user.
- **API**: `GET/POST /tasks`, `GET/PATCH/DELETE /tasks/:id`, `DELETE /tasks/all`, `PATCH /tasks/reorder` (session user only). `GET /tasks` accepts `status`, `priority`, `starred`, `due` (`today`|`overdue`), `due_before`, `due_after`, and `sort` (`position`|`due_at`|`priority`|`created_at`) via `Tasks::ListQuery`.
- **API layers**: `TasksController` (HTTP, passes `current_user.id`) → use cases in `app/domain/tasks/` → `Tasks::TaskRepository` → `Tasks::ActiveRecordTaskRepository`. Wired in `TaskComposition`.
- **Web layers**: UI under `app/tasks/ui` depends on `TaskGateway` / use cases from `app/tasks/composition.ts`. `HttpTaskGateway` implements the gateway with Axios + Zod. `/schedule` loads pending tasks by default; `TaskList` filters/sorts through the gateway.
- **Web UX**: complete checkbox, star, due/priority on the form, list filters, drag-and-drop reorder when sort is `position`, 25 tasks per page, Ant Design + Tailwind (see `agents/design.md`).
- **Access**: requires an authenticated, email-verified session (see Auth).
- **Product direction**: Life OS on web first — Tasks, Habits, and (planned) Workouts as separate concrete domains; same API intended for a future mobile client. See `docs/backlog.md` (BL-009+).
- **Web shell**: `/` is a home hub (greeting, week strip, today progress, links to Schedule/Habits). Nav: Home · Schedule · Habits (light blue active/hover). Tasks live at `/schedule`; habits at `/habits`. Workouts nav lands with BL-009.

### Auth (BL-002)

- **Entity**: User (`name`, `email`, password digest) and Session (hashed token, expiry).
- **API**: `POST /sign_up`, `POST /sign_in`, `DELETE /sign_out`, `GET /me`, `DELETE /account`, `POST /email_verification`, `POST /email_verification/resend`, `POST /password_reset`, `PATCH /password_reset`, `PATCH /password`.
- **API layers**: auth controllers → use cases in `app/domain/auth/` → `UserRepository` / `SessionRepository` / `MailerPort` → ActiveRecord and Action Mailer adapters. Wired in `AuthComposition`.
- **Cookie**: opaque session token in httpOnly `SameSite` cookie; never exposed to JS. CORS uses credentials for `WEB_ORIGIN`.
- **Web layers**: `app/auth/` with `AuthGateway`, composition root, and UI routes; Axios sends cookies (`withCredentials`).
- **Backlog**: requirements in `docs/backlog.md` (BL-002), issue [#3](https://github.com/AllanCordova/uplive/issues/3).

### User-owned tasks (BL-003)

- Tasks are private to the signed-in user. See backlog BL-003.

### Habits (BL-007 / BL-008)

- **Entity**: Habit (`title`, optional `description`, `color`, `schedule_days` 0–6, `target_per_day`, `archived`, `position`) and HabitCheckIn (`occurred_on`, `count`).
- **Rules**: streaks from consecutive completed scheduled days (`Habits::StreakCalculator`); check-ins only for today/past; user-owned. Month history statuses via `Habits::HistoryBuilder` (`completed` / `missed` / `skipped` / `pending` / `upcoming`); rolling completion rates via `Habits::CompletionRateCalculator`.
- **API**: `GET/POST /habits`, `GET/PATCH/DELETE /habits/:id`, `PATCH /habits/reorder`, `PUT /habits/:id/check_ins/:date`, `GET /habits/:id/check_ins?from&to`, `GET /habits/:id/stats?month=YYYY-MM`, `GET /habits/overview`. Wired in `HabitComposition`.
- **Web**: `/habits` with `HabitGateway` / `habitServices`; calendar icon opens a stats drawer (7/30-day rates, streaks, month heatmap). Home hub surfaces today’s habits.

## Boundaries

- **Web (`apps/web`)**: UI and client routing depend on abstract gateways; HTTP adapters live in infrastructure. Auth state is memory-only from `/me`; tokens stay in httpOnly cookies.
- **API (`apps/api`)**: Controllers depend on use-case objects; use cases depend on repository ports; ActiveRecord and mailers stay behind adapters.
- **API docs**: OpenAPI spec served by rswag at `/api-docs` (`swagger/v1/swagger.yaml`). The YAML is generated from request specs that declare each system route, including Auth, Tasks, and Habits.
- **Docs (`docs`)**: product and architecture notes (backlog, architecture, testing).
- **Coding rules**: `agents/coding-mode.md` (dependency inversion and clean code).
