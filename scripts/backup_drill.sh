#!/usr/bin/env bash
# Backup and restore drill for the scaffold Postgres (scaffold-ogp.9.3.1).
#
# Dumps the public schema from the running scaffold-postgres container (custom format), restores
# it into a throwaway database, compares row counts for every public table, and drops the
# throwaway database. Exit 1 on any mismatch. NATS stream snapshots are NOT covered here (residual).
set -euo pipefail

CONTAINER="${PG_CONTAINER:-scaffold-postgres}"
PG_USER="${POSTGRES_USER:-scaffold}"
PG_DB="${POSTGRES_DB:-scaffold}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_DIR="${BACKUP_DIR:-$HOME/.agents/backups/postgres}/$STAMP"
DRILL_DB="drill_${STAMP//[^0-9a-zA-Z]/_}"

mkdir -p "$OUT_DIR"
DUMP="$OUT_DIR/public.dump"

psql_src() { docker exec "$CONTAINER" psql -U "$PG_USER" -d "$PG_DB" -tAc "$1"; }
psql_drill() { docker exec "$CONTAINER" psql -U "$PG_USER" -d "$DRILL_DB" -tAc "$1"; }

cleanup() {
  docker exec "$CONTAINER" psql -U "$PG_USER" -d postgres -qc "DROP DATABASE IF EXISTS \"$DRILL_DB\"" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "drill: dumping public schema from $CONTAINER/$PG_DB -> $DUMP"
docker exec "$CONTAINER" pg_dump -U "$PG_USER" -d "$PG_DB" -n public -Fc --no-owner > "$DUMP"
echo "drill: dump bytes $(wc -c < "$DUMP" | tr -d ' ')"

docker exec "$CONTAINER" psql -U "$PG_USER" -d postgres -qc "CREATE DATABASE \"$DRILL_DB\""
docker exec "$CONTAINER" psql -U "$PG_USER" -d "$DRILL_DB" -qc "CREATE EXTENSION IF NOT EXISTS timescaledb"
echo "drill: restoring into throwaway database $DRILL_DB"
# The public schema already exists in a fresh database and holds the TimescaleDB objects, so its
# CREATE/COMMENT/ACL entries are skipped; every table, sequence, index and data entry is restored.
TOC="$OUT_DIR/restore.toc"
docker exec -i "$CONTAINER" pg_restore -l < "$DUMP" | grep -vE ' SCHEMA - public |COMMENT - SCHEMA public| ACL - SCHEMA public' > "$TOC"
docker cp "$TOC" "$CONTAINER:/tmp/restore.toc"
docker exec -i "$CONTAINER" pg_restore -U "$PG_USER" -d "$DRILL_DB" --no-owner --exit-on-error -L /tmp/restore.toc < "$DUMP"
docker exec "$CONTAINER" rm -f /tmp/restore.toc

status=0
tables="$(psql_src "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY 1")"
if [ -z "$tables" ]; then
  echo "drill: no public tables found to compare" >&2
  exit 1
fi
while IFS= read -r table; do
  [ -z "$table" ] && continue
  src_count="$(psql_src "SELECT count(*) FROM public.\"$table\"")"
  dst_count="$(psql_drill "SELECT count(*) FROM public.\"$table\"")"
  if [ "$src_count" = "$dst_count" ]; then
    echo "drill: OK   $table rows=$src_count"
  else
    echo "drill: FAIL $table source=$src_count restored=$dst_count" >&2
    status=1
  fi
done <<< "$tables"

if [ "$status" -ne 0 ]; then
  echo "drill: FAILED (row counts differ)" >&2
  exit 1
fi
echo "drill: PASSED (all public table row counts match; artifact $DUMP)"
