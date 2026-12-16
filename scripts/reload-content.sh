#!/usr/bin/env bash
set -Eeuo pipefail
cd -- "$(dirname -- "$0")/.."
docker compose restart backend
docker compose up -d --wait --wait-timeout 120
ADDRESS="$(docker compose port caddy 80 | head -n1)"
curl -fsS --retry 10 --retry-delay 2 "http://$ADDRESS/api/health"; echo
