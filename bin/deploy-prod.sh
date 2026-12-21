#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_ROOT="${APP_ROOT:-$ROOT_DIR}"
COMPOSE_FILE="${COMPOSE_FILE:-$APP_ROOT/docker-compose.prod.yml}"
PROD_ENV_FILE="${PROD_ENV_FILE:-$ROOT_DIR/.env}"

if [[ ! -f "$COMPOSE_FILE" ]]; then
  echo "Missing production compose file: $COMPOSE_FILE" >&2
  exit 1
fi

if [[ ! -f "$PROD_ENV_FILE" ]]; then
  echo "Missing production env file: $PROD_ENV_FILE" >&2
  exit 1
fi

compose() {
  docker compose \
    --project-directory "$APP_ROOT" \
    -f "$COMPOSE_FILE" \
    --env-file "$PROD_ENV_FILE" \
    "$@"
}

echo "Deploying production from $APP_ROOT"
compose up -d --build --remove-orphans --wait

api_id="$(compose ps -q api)"
web_id="$(compose ps -q web)"
if [[ -z "$api_id" || -z "$web_id" ]]; then
  echo "Production API or web container is missing after deploy." >&2
  exit 1
fi

echo "Production containers are up."
compose ps
