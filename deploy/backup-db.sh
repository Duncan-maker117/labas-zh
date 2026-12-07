#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${1:-/opt/duncan-backups}"
mkdir -p "$BACKUP_DIR"

STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="$BACKUP_DIR/duncan_prod_${STAMP}.dump"

COMPOSE_FILE="${COMPOSE_FILE:-deploy/compose.prod.yml}"

docker compose --env-file deploy/.env.prod -f "$COMPOSE_FILE" exec -T postgres \
  sh -c 'pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$OUT_FILE"

echo "数据库备份完成：$OUT_FILE ($(wc -c < "$OUT_FILE") bytes)"

# 仅保留最近 14 天的备份文件
find "$BACKUP_DIR" -name "duncan_prod_*.dump" -type f -mtime +14 -delete
