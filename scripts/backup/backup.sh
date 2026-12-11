#!/bin/sh

set -e

FECHA=$(date -u +"%Y-%m-%d_%H-%M-%S")

ARCHIVO="/tmp/cruz_del_centro_${FECHA}.backup"

echo "===================================="
echo "Iniciando backup Cruz del Centro"
echo "Fecha: $FECHA"
echo "===================================="

pg_dump \
  --host="$PGHOST" \
  --port="$PGPORT" \
  --username="$PGUSER" \
  --dbname="$PGDATABASE" \
  --format=custom \
  --file="$ARCHIVO"

echo "Backup generado correctamente:"
echo "$ARCHIVO"

ls -lh "$ARCHIVO"

echo "Backup finalizado"