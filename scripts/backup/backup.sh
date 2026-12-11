#!/bin/sh

set -e

FECHA=$(date -u +"%Y-%m-%d_%H-%M-%S")

NOMBRE_ARCHIVO="cruz_del_centro_${FECHA}.backup"
ARCHIVO="/tmp/${NOMBRE_ARCHIVO}"

echo "===================================="
echo "Iniciando backup Cruz del Centro"
echo "Fecha: $FECHA"
echo "===================================="

echo "Generando backup PostgreSQL..."

pg_dump \
  --host="$PGHOST" \
  --port="$PGPORT" \
  --username="$PGUSER" \
  --dbname="$PGDATABASE" \
  --format=custom \
  --file="$ARCHIVO"

echo "Backup generado correctamente:"
ls -lh "$ARCHIVO"

echo "Subiendo backup a Supabase Storage..."

HTTP_STATUS=$(curl \
  --silent \
  --show-error \
  --output /tmp/supabase-response.txt \
  --write-out "%{http_code}" \
  --request POST \
  "${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${NOMBRE_ARCHIVO}" \
  --header "Authorization: Bearer ${SUPABASE_SECRET_KEY}" \
  --header "apikey: ${SUPABASE_SECRET_KEY}" \
  --header "Content-Type: application/octet-stream" \
  --data-binary "@${ARCHIVO}")

if [ "$HTTP_STATUS" -lt 200 ] || [ "$HTTP_STATUS" -ge 300 ]; then

    echo "Error subiendo backup a Supabase."
    echo "HTTP: $HTTP_STATUS"

    cat /tmp/supabase-response.txt

    exit 1

fi

echo "Backup subido correctamente:"
echo "${SUPABASE_BUCKET}/${NOMBRE_ARCHIVO}"

rm -f "$ARCHIVO"
rm -f /tmp/supabase-response.txt

echo "Archivo temporal eliminado."
echo "Backup finalizado correctamente."