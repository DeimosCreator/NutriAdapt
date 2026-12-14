#!/bin/bash
set -e

for db in "$NUTRITION_DB" "$LAB-DB"; do
  if [ -n "$db" ]; then
    echo "Creating database: $db"
    psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
        CREATE DATABASE "$db";
EOSQL
  fi
done
