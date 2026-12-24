#!/usr/bin/env bash
# Build Render : backend (Python) + frontend (Next.js) dans le même service
set -euo pipefail

pip install -r backend/requirements.txt

cd frontend
npm ci --include=dev
API_INTERNAL_URL=http://127.0.0.1:8000 NEXT_TELEMETRY_DISABLED=1 npm run build
# le serveur "standalone" de Next a besoin de ces deux dossiers
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
