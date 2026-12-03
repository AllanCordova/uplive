#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ ! -f .env ]]; then
  cp env.example .env
  echo "Created .env from env.example"
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

echo "Starting PostgreSQL with Docker Compose..."
docker compose up -d

echo "Waiting for PostgreSQL to become ready..."
until docker compose exec -T db pg_isready -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" >/dev/null 2>&1; do
  sleep 1
done
echo "PostgreSQL is ready."

echo "Starting API..."
(
  cd apps/api
  bundle check >/dev/null 2>&1 || bundle install
  bin/rails db:prepare
  bundle exec rake rswag:specs:swaggerize
  bin/rails server -p "${API_PORT:-3000}" -b 0.0.0.0
) &
API_PID=$!

echo "Starting web client..."
(
  cd apps/web
  if [[ ! -d node_modules ]]; then
    npm install
  fi
  npm run dev -- --port "${WEB_PORT:-5173}"
) &
WEB_PID=$!

cleanup() {
  kill "${API_PID}" "${WEB_PID}" 2>/dev/null || true
}

trap cleanup EXIT INT TERM

echo "API:      http://localhost:${API_PORT:-3000}"
echo "API docs: http://localhost:${API_PORT:-3000}/api-docs"
echo "Web:      http://localhost:${WEB_PORT:-5173}"
wait
