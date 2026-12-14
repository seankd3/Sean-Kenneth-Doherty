#!/usr/bin/env bash
# Build, smoke-check and deploy seankennethdoherty.com to Cloudflare Pages production.
#
#   bash scripts/deploy.sh --confirm-production
#
# A human runs this after Sean approves the deploy. It never commits or pushes.
set -euo pipefail

if [[ "${1:-}" != "--confirm-production" ]]; then
  echo "Refusing to deploy: this publishes app/out to the live site." >&2
  echo "Run again with --confirm-production once the deploy is approved." >&2
  exit 2
fi

APP="$(cd "$(dirname "${BASH_SOURCE[0]}")/../app" && pwd)"
PROJECT_NAME="seankennethdoherty"
# Cloudflare Pages treats uploads labelled with its production branch ("master") as live.
CF_BRANCH="master"
# Cloudflare Pages rejects any single file over 25 MiB and deployments over 20,000 files.
MAX_PAGES_FILE_BYTES=$((25 * 1024 * 1024))
MAX_PAGES_FILES=20000

cd "$APP"
echo "==> Syncing incremental gallery artifacts (frozen manifest)"
npm run build-gallery -- --frozen

echo "==> Building static export (root basePath) from $(git rev-parse --abbrev-ref HEAD) @ $(git rev-parse --short HEAD)"
NEXT_PUBLIC_SITE_BASE_PATH="" npm run build

fail() {
  echo "SMOKE FAIL: $*" >&2
  exit 1
}

[[ -d out ]] || fail "build did not produce app/out"
grep -q 'name="name"' out/contact/index.html || fail "contact form fields missing from static HTML"
grep -q 'aspect-\[3/2\]' out/aerospace/index.html || fail "aerospace cover aspect frame missing"
for route in pricing astronomy astronomy/AHT0027; do
  [[ -f "out/${route}/index.html" ]] || fail "/${route} not exported"
done

oversized="$(find out -type f -size +"${MAX_PAGES_FILE_BYTES}"c -printf '%s\t%p\n')"
if [[ -n "$oversized" ]]; then
  echo "Refusing to deploy: Cloudflare Pages rejects files over 25 MiB. Move these out of app/public:" >&2
  echo "$oversized" >&2
  exit 1
fi

out_files="$(find out -type f | wc -l)"
if (( out_files >= MAX_PAGES_FILES )); then
  echo "Refusing to deploy: app/out has ${out_files} files (Cloudflare Pages limit is ${MAX_PAGES_FILES})." >&2
  exit 1
fi

echo "==> Checking project and /play links"
npm run check:links

echo "==> Deploying to Cloudflare Pages (${PROJECT_NAME}, branch=${CF_BRANCH})"
npx wrangler pages deploy out --project-name "$PROJECT_NAME" --branch "$CF_BRANCH"

echo "==> Done. Live: https://seankennethdoherty.com"
