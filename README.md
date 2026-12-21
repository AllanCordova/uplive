# upLive

Your app to manage your routine and life.

https://uplive.shingeki.com.br

## Stack

- **API**: Ruby on Rails (`apps/api`)
- **Web**: React + React Router (`apps/web`)
- **Database**: PostgreSQL via Docker Compose
- **API docs**: OpenAPI / Swagger via rswag

## Getting started

```bash
./bin/start.sh
```

This script will:

1. Create `.env` from `env.example` when needed
2. Start PostgreSQL with Docker Compose
3. Prepare the Rails database
4. Generate OpenAPI docs with rswag
5. Start the API and the web client

API: `http://localhost:3000`  
API docs: `http://localhost:3000/api-docs`  
Web: `http://localhost:5173`

The API docs UI is served by Rails. After `./bin/start.sh`, open `/api-docs`.

## Testing and linting

See [`docs/testing.md`](docs/testing.md) for commands and what each tool covers.

CI runs automatically on pull requests and pushes to `main` (`.github/workflows/ci.yml`). After API and web checks pass, a same-repository pull request into `develop` deploys production on the self-hosted runner labeled `uplive-prod`.

## Production

Production runs from `docker-compose.prod.yml` and the local `.env`. Rebuild and recreate the stack with:

```bash
./bin/deploy-prod.sh
```

The script keeps the production database volume, rebuilds the API and web images, and waits until the containers are healthy.
