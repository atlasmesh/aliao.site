#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INDEX_FILE="$ROOT_DIR/index.html"
DOWNLOAD_FILE="$ROOT_DIR/download.html"

errors=0

error() {
  echo "ERROR: $*"
  errors=$((errors + 1))
}

must_have() {
  local file="$1"
  local pattern="$2"
  local label="$3"
  if ! rg -q -- "$pattern" "$file"; then
    error "$file missing $label"
  fi
}

echo "Checking index CTA guards..."
if [[ ! -f "$INDEX_FILE" ]]; then
  error "Missing file: $INDEX_FILE"
else
  must_have "$INDEX_FILE" 'data-track-id="aliao_hero_start"' "Aliao hero trial CTA"
  must_have "$INDEX_FILE" 'data-track-id="aliao_hero_demo"' "Aliao hero demo CTA"
  must_have "$INDEX_FILE" 'data-track-id="aliao_cta_start"' "Aliao bottom trial CTA"
  must_have "$INDEX_FILE" 'data-track-id="aliao_cta_demo"' "Aliao bottom demo CTA"
  must_have "$INDEX_FILE" 'id="pricing"' "Aliao pricing section"
fi

echo "Checking download CTA guards..."
if [[ ! -f "$DOWNLOAD_FILE" ]]; then
  error "Missing file: $DOWNLOAD_FILE"
else
  must_have "$DOWNLOAD_FILE" 'href="/pricing.html#enterprise-contact"' "download canonical pricing anchor"
  must_have "$DOWNLOAD_FILE" 'data-track-id="download_header_apply"' "download header sales CTA"
  must_have "$DOWNLOAD_FILE" 'data-track-id="download_header_demo"' "download header trial CTA"
  must_have "$DOWNLOAD_FILE" 'data-track-id="download_ios"' "download iOS CTA"
  must_have "$DOWNLOAD_FILE" 'data-track-id="download_android"' "download Android CTA"
  must_have "$DOWNLOAD_FILE" 'data-track-id="download_web"' "download web CTA"
  must_have "$DOWNLOAD_FILE" 'data-track-id="download_console"' "download console CTA"
fi

if ((errors > 0)); then
  echo "CTA check failed with $errors error(s)."
  exit 1
fi

echo "CTA check passed."
