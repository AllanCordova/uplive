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
│   │   │   ├── controllers/
│   │   │   ├── models/
│   │   │   ├── jobs/
│   │   │   └── mailers/
│   │   ├── config/
│   │   ├── db/
│   │   ├── swagger/             # OpenAPI docs (rswag)
│   │   ├── spec/                # RSpec + rswag request specs
│   │   └── test/
│   └── web/                 # React client
│       ├── app/
│       │   ├── routes/
│       │   ├── components/      # Shared UI (Paginator, ...)
│       │   ├── lib/             # Shared clients (Axios instance)
│       │   ├── tasks/           # Todolist domain UI + API calls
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
| HTTP client | Axios | Shared instance in `app/lib/api-client.ts`; domains import it |
| Validation | Zod | Form + API response schemas |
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

- **Model**: `Task` with required `title`, optional `description`, and `position` for ordering.
- **API**: `GET/POST /tasks`, `GET/PATCH/DELETE /tasks/:id`, `DELETE /tasks/all`, `PATCH /tasks/reorder`.
- **Web**: home route renders the todolist UI under `apps/web/app/tasks`, calling the API via Axios (`VITE_API_URL`), validating with Zod, reordering by whole-row drag and drop, and paginating 25 tasks per page with Ant Design + Tailwind (see `agents/design.md`).

## Boundaries

- **Web (`apps/web`)**: UI, client-side routing, and API calls.
- **API (`apps/api`)**: business logic, persistence, and HTTP endpoints.
- **API docs**: OpenAPI spec served by rswag at `/api-docs` (`swagger/v1/swagger.yaml`).
- **Docs (`docs`)**: product and architecture notes (backlog, architecture, testing).
