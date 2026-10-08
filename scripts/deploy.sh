#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

CURRENT_STEP=""
CURRENT_SCRIPT=""

on_error() {
  local exit_code=$?
  if [[ -n "$CURRENT_STEP" ]]; then
    echo "FAILED: $CURRENT_STEP"
    if [[ -n "$CURRENT_SCRIPT" ]]; then
      echo "Hint: run $CURRENT_SCRIPT directly for detailed output."
    fi
  fi
  exit "$exit_code"
}
trap on_error ERR

run_step() {
  local step_name="$1"
  local script_path="$2"
  CURRENT_STEP="$step_name"
  CURRENT_SCRIPT="$script_path"
  echo "==> $CURRENT_STEP"
  bash -lc "$script_path"
  echo "OK: $CURRENT_STEP"
}

run_step "Generate language pages" "node ./scripts/generate-language-pages.mjs"
run_step "Template drift checks" "node ./scripts/generate-language-pages.mjs --check"
run_step "Public facts registry" "npm run check:facts"
run_step "Generate sitemap" "./scripts/generate-sitemap.sh"
run_step "SEO checks" "./scripts/check-seo.sh"
run_step "SEO and GEO schema checks" "node ./scripts/check-seo-geo.mjs"
run_step "CSS architecture checks" "./scripts/check-css-architecture.sh"
run_step "Pricing structure checks" "./scripts/check-pricing.sh"
run_step "CTA guard checks" "./scripts/check-cta.sh"
run_step "Static performance budgets" "npm run test:performance"
run_step "Accessibility and route quality" "npm run test:quality"
run_step "Visual regression checks" "npm run test:visual"

if [[ "${1:-}" == "--deploy" ]]; then
  echo "Running deploy..."
  if command -v wrangler >/dev/null 2>&1; then
    wrangler deploy
  else
    npx wrangler deploy
  fi
else
  echo "Pre-deploy checks completed. Use ./scripts/deploy.sh --deploy to publish."
fi
