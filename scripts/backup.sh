#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
cd -- "$(dirname -- "$0")/.."
[[ -f .env && -d content ]] || { echo 'Run installation first.' >&2; exit 1; }
mkdir -p backups
chmod 700 backups
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
TMP="$(mktemp -d backups/.backup-XXXXXX)"
trap 'rm -rf -- "$TMP"' EXIT
docker compose exec -T db pg_dump -U skyblock -d skyblock -Fc > "$TMP/database.dump"
tar -czf "$TMP/content.tar.gz" content
cp .env docker-compose.yml Caddyfile "$TMP/"
ARCHIVE="backups/skyblock-$STAMP.tar.gz"
tar -czf "$ARCHIVE" -C "$TMP" .
chmod 600 "$ARCHIVE"
sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"
printf 'Backup created: %s\nContains sensitive .env; store securely off the VM.\n' "$ARCHIVE"
