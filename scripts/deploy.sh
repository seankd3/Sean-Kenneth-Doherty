#!/usr/bin/env bash
# Build + smoke-check + deploy seankennethdoherty.com to Cloudflare Pages production.
# Run from repo root or app/:  bash scripts/deploy.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
if [[ -d "$ROOT/app" ]]; then
  APP="$ROOT/app"
elif [[ -f "$ROOT/package.json" ]]; then
  APP="$ROOT"
else
  APP="$(cd "$ROOT/../app" 2>/dev/null && pwd || true)"
fi

if [[ -z "${APP:-}" || ! -f "$APP/package.json" ]]; then
  echo "Could not find app/package.json" >&2
  exit 1
fi

PROJECT_NAME="seankennethdoherty"
# Cloudflare Pages treats uploads labelled with its production branch ("master") as live.
CF_BRANCH="master"
MAX_PAGES_FILE_BYTES=$((25 * 1024 * 1024))

cd "$APP"
echo "==> Building static export (root basePath)…"
NEXT_PUBLIC_SITE_BASE_PATH="" npm run build

if [[ ! -d out ]]; then
  echo "Build did not produce app/out" >&2
  exit 1
fi

echo "==> Checking project and /play links…"
npm run check:links

# Smoke: contact form markup must be present (not CSR bailout empty)
if ! grep -q 'name="firstName"' out/contact/index.html 2>/dev/null; then
  echo "SMOKE FAIL: contact form fields missing from static HTML" >&2
  exit 1
fi

# Smoke: aerospace covers use centered 3:2 frame
if ! grep -q 'aspect-\[3/2\]' out/aerospace/index.html 2>/dev/null; then
  echo "SMOKE FAIL: aerospace cover aspect frame missing" >&2
  exit 1
fi

# Smoke: key routes exported
for route in pricing astronomy astronomy/AHT0027; do
  if [[ ! -f "out/${route}/index.html" ]]; then
    echo "SMOKE FAIL: /${route} not exported" >&2
    exit 1
  fi
done

DEPLOY_DIR="$(mktemp -d -t skd-pages-XXXXXXXXXX)"
cleanup() {
  rm -rf "$DEPLOY_DIR"
}
trap cleanup EXIT

cp -a out/. "$DEPLOY_DIR/"
find "$DEPLOY_DIR" -type f -size +"${MAX_PAGES_FILE_BYTES}"c -delete

echo "==> Deploying to Cloudflare Pages (${PROJECT_NAME}, branch=${CF_BRANCH})…"
npx wrangler pages deploy "$DEPLOY_DIR" --project-name "$PROJECT_NAME" --branch "$CF_BRANCH"

echo "==> Done. Live: https://seankennethdoherty.com"
