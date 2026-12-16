#!/usr/bin/env bash
# Run from a Git checkout separate from the application directory.
set -Eeuo pipefail
umask 077
SOURCE="$(cd -- "$(dirname -- "$0")" && pwd)"
APP_DIR="${SKYBLOCK_APP_DIR:-/opt/skyblock}"
STAGING=""
trap 'if [[ -n "$STAGING" && -d "$STAGING" ]]; then rm -rf -- "$STAGING"; fi' EXIT
trap 'printf "\nDeployment stopped at line %s. Database volumes and backups have not been deleted.\n" "$LINENO" >&2' ERR
for cmd in docker git python3 curl tar diff; do
  command -v "$cmd" >/dev/null || { echo "Missing prerequisite: $cmd" >&2; exit 1; }
done
docker compose version >/dev/null
docker info >/dev/null 2>&1 || { echo "Docker is not available to this account." >&2; exit 1; }
REVISION="$(git -C "$SOURCE" rev-parse HEAD)"
mkdir -p -- "$APP_DIR"
APP_DIR="$(cd -- "$APP_DIR" && pwd)"
[[ -w "$APP_DIR" ]] || { echo "No write permission to $APP_DIR" >&2; exit 1; }
[[ "$SOURCE" != "$APP_DIR" && ! -d "$APP_DIR/.git" ]] || { echo "Keep the Git checkout separate from the application directory." >&2; exit 1; }
[[ ! -L "$APP_DIR/content" && ! -L "$APP_DIR/.env" ]] || { echo "Refusing a symlinked content or environment path." >&2; exit 1; }
printf '\n=== SkyBlock Atlas — deploying commit %s ===\n' "$REVISION"
STAGING="$(mktemp -d "$APP_DIR/.deploy-XXXXXX")"
mkdir -p "$STAGING/release" "$STAGING/new-content"
git -C "$SOURCE" archive "$REVISION" -- \
  backend frontend scripts tests docker-compose.yml Caddyfile install.sh README.md .env.example .gitignore \
  skills progression systems audits | tar -xf - -C "$STAGING/release"
# Source files contain no runtime credentials. Keep them readable by non-root containers.
# Retain the restrictive umask for .env, backups, and staging directories.
chmod -R u+rwX,go+rX "$STAGING/release"
for group in skills progression systems audits; do
  cp -a "$STAGING/release/$group" "$STAGING/new-content/"
done
GUIDE_COUNT="$(find "$STAGING/new-content/skills" "$STAGING/new-content/progression" "$STAGING/new-content/systems" -type f -name '*.md' | wc -l | tr -d ' ')"
AUDIT_COUNT="$(find "$STAGING/new-content/audits" -type f -name '*.md' | wc -l | tr -d ' ')"
(( GUIDE_COUNT > 0 )) || { echo "Empty guide library; deployment aborted." >&2; exit 1; }
printf '%s\n' "$REVISION" > "$STAGING/new-content/.source-revision"
chmod -R a+rX "$STAGING/new-content"
# Protect local edits from the original ZIP installation and later deployments.
if [[ -e "$APP_DIR/content" ]]; then
  [[ -d "$APP_DIR/content" ]] || { echo "Existing content is not a directory." >&2; exit 1; }
  OLD_REV="$(cat "$APP_DIR/content/.source-revision" 2>/dev/null || true)"
  CLEAN=0
  if diff -qr -x .source-revision "$APP_DIR/content" "$STAGING/new-content" >/dev/null; then
    CLEAN=1
  elif [[ "$OLD_REV" =~ ^[0-9a-f]{40}$ ]] && git -C "$SOURCE" cat-file -e "$OLD_REV^{commit}" 2>/dev/null; then
    mkdir -p "$STAGING/baseline"
    if git -C "$SOURCE" archive "$OLD_REV" -- skills progression systems audits | tar -xf - -C "$STAGING/baseline"; then
      if diff -qr -x .source-revision "$APP_DIR/content" "$STAGING/baseline" >/dev/null; then CLEAN=1; fi
    fi
  fi
  if [[ "$CLEAN" != 1 && "${SKYBLOCK_REPLACE_LOCAL_CONTENT:-0}" != 1 ]]; then
    echo "Local content differs from its Git baseline, or the baseline could not be verified." >&2
    echo "No local guides replaced. Commit local changes upstream first, or explicitly run:" >&2
    echo "  SKYBLOCK_REPLACE_LOCAL_CONTENT=1 bash install.sh" >&2
    echo "Old content will be backed up if you choose to replace it." >&2
    exit 1
  fi
fi
cd "$APP_DIR"
if [[ -f .env ]]; then
  chmod 600 .env
else
  if docker volume inspect skyblock_db_data >/dev/null 2>&1; then
    echo "Existing database volume detected but .env is missing. Restore its original credentials." >&2
    exit 1
  fi
  python3 - "${SKYBLOCK_BIND_IP:-192.168.50.16}" "${SKYBLOCK_HTTP_PORT:-80}" <<'PY'
import ipaddress, os, secrets, sys
ip = str(ipaddress.IPv4Address(sys.argv[1]))
port = int(sys.argv[2])
if not 1 <= port <= 65535 or ip == "0.0.0.0":
    raise SystemExit("Choose a specific IPv4 bind address and a valid HTTP port.")
fd = os.open(".env", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(f"BIND_IP={ip}\nHTTP_PORT={port}\nPOSTGRES_PASSWORD={secrets.token_hex(32)}\n")
PY
fi
mkdir -p backups
chmod 700 backups
BACKUP="$(mktemp -d "$APP_DIR/backups/predeploy-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")"
cp -a .env "$BACKUP/"
if [[ -f docker-compose.yml ]]; then
  if [[ -n "$(docker compose ps -q --status running db)" ]]; then
    docker compose exec -T db pg_dump -U skyblock -d skyblock -Fc > "$BACKUP/database.dump"
  fi
fi
docker compose --env-file "$APP_DIR/.env" -f "$STAGING/release/docker-compose.yml" config --quiet
for item in backend frontend scripts tests docker-compose.yml Caddyfile install.sh README.md .env.example .gitignore; do
  if [[ -e "$APP_DIR/$item" || -L "$APP_DIR/$item" ]]; then
    cp -a -- "$APP_DIR/$item" "$BACKUP/"
  fi
done
if [[ -e "$APP_DIR/content" ]]; then
  mv -- "$APP_DIR/content" "$BACKUP/content"
fi
mv -- "$STAGING/new-content" "$APP_DIR/content"
for item in backend frontend scripts tests docker-compose.yml Caddyfile install.sh README.md .env.example .gitignore; do
  if [[ -e "$APP_DIR/$item" || -L "$APP_DIR/$item" ]]; then
    mkdir -p "$STAGING/old-code"
    mv -- "$APP_DIR/$item" "$STAGING/old-code/"
  fi
  mv -- "$STAGING/release/$item" "$APP_DIR/"
done
echo "Imported $GUIDE_COUNT guides and $AUDIT_COUNT audit pages. Previous files: $BACKUP"
echo "Building and starting containers..."
# Recreate backend so the new bind-mounted catalog is loaded. Preserve named volumes.
if ! docker compose up -d --build --force-recreate --wait --wait-timeout 300; then
  docker compose ps
  docker compose logs --tail=80
  echo "Deployment unhealthy. Previous files: $BACKUP. Database volume retained." >&2
  exit 1
fi
ADDRESS="$(docker compose port caddy 80 | head -n1)"
URL="http://$ADDRESS"
HEALTH="$(curl --fail --silent --show-error --retry 8 --retry-delay 2 "$URL/api/health")"
python3 - "$HEALTH" "$GUIDE_COUNT" "$AUDIT_COUNT" "$REVISION" <<'PY'
import json, sys
health = json.loads(sys.argv[1])
print(json.dumps(health, indent=2))
assert health["status"] == "ok" and health["database"] == "ok", "Backend/database health mismatch"
assert health["guide_count"] == int(sys.argv[2]), "Guide count mismatch"
assert health["audit_count"] == int(sys.argv[3]), "Audit count mismatch"
assert health["revision"] == sys.argv[4], "Guide revision mismatch"
PY
curl --fail --silent --show-error "$URL/" -o /dev/null
printf '\n=== Deployment complete ===\nOpen %s\nRuntime directory: %s\nSource checkout: %s\n' "$URL" "$APP_DIR" "$SOURCE"
docker compose ps
