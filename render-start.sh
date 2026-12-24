#!/usr/bin/env bash
# FastAPI reste interne (port 8000) ; Next.js reçoit les visiteurs sur $PORT
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT/backend"
alembic upgrade head
python -m app.seed
uvicorn app.main:app --host 127.0.0.1 --port 8000 &

cd "$ROOT/frontend/.next/standalone"
API_INTERNAL_URL=http://127.0.0.1:8000 HOSTNAME=0.0.0.0 PORT="${PORT:-10000}" node server.js &

# si l'un des deux s'arrête, on arrête tout pour que Render redémarre le service
wait -n
exit 1
