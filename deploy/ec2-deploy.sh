#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
ENV_FILE="${SCRIPT_DIR}/.env.ec2"

cd "$REPO_ROOT"

if [ ! -f "$ENV_FILE" ]; then
  echo "Error: $ENV_FILE not found."
  echo "Run: cp deploy/ec2.env.example deploy/.env.ec2 && nano deploy/.env.ec2"
  exit 1
fi

if grep -q "CHANGE_THIS" "$ENV_FILE"; then
  echo "Error: Please replace placeholder CHANGE_THIS values inside deploy/.env.ec2 first."
  exit 1
fi

echo "Building and starting PostgreSQL + Backend..."
docker compose -f docker-compose.prod.yml up -d --build

echo "Waiting for backend container..."
sleep 5

echo "Syncing Prisma schema (without data loss)..."
docker exec doctorsaas_backend npx prisma db push

echo "Ensuring Super Admin exists and is approved..."
docker exec doctorsaas_backend node dist/prisma/seed-superadmin.js

echo "Checking backend health..."
if curl -fsS http://127.0.0.1:3001 >/dev/null; then
  echo "SUCCESS: Backend & DB are running cleanly on 127.0.0.1:3001!"
else
  echo "WARNING: Backend did not respond on 127.0.0.1:3001. Check logs:"
  echo "docker logs --tail 50 doctorsaas_backend"
  exit 1
fi
