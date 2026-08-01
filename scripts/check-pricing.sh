#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PRICING_FILE="$ROOT_DIR/pricing.html"
STYLE_FILE="$ROOT_DIR/css/style.css"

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

echo "Checking pricing card structure..."
if [[ ! -f "$PRICING_FILE" ]]; then
  error "Missing file: $PRICING_FILE"
else
  card_count="$(rg -n '<(article|div) class="pricing-card' "$PRICING_FILE" | wc -l | tr -d ' ')"
  if [[ "$card_count" != "3" ]]; then
    error "Expected 3 pricing cards, got $card_count"
  fi

  must_have "$PRICING_FILE" 'class="pricing-card pricing-card--intl"' "intl card"
  must_have "$PRICING_FILE" 'class="pricing-card highlight"' "highlight card"
  must_have "$PRICING_FILE" 'class="pricing-card pricing-card--enterprise"' "enterprise card"

  badge_count="$(rg -n '<div class="badge">' "$PRICING_FILE" | wc -l | tr -d ' ')"
  if [[ "$badge_count" != "3" ]]; then
    error "Expected 3 pricing badges, got $badge_count"
  fi

  if ! rg -q '<(span|div) class="pricing-ribbon"' "$PRICING_FILE"; then
    error "$PRICING_FILE missing enterprise ribbon"
  fi
  must_have "$PRICING_FILE" '<li><i class="icon-check"></i>' "check icons in features"
  must_have "$PRICING_FILE" 'href="/pricing.html#enterprise-contact"' "canonical pricing anchor links"
fi

echo "Checking pricing style guards..."
if [[ ! -f "$STYLE_FILE" ]]; then
  error "Missing file: $STYLE_FILE"
else
  must_have "$STYLE_FILE" '--pricing-badge-top:' "pricing badge variables"
  must_have "$STYLE_FILE" '--pricing-ribbon-top:' "pricing ribbon variables"
  must_have "$STYLE_FILE" '\.pricing-card \.badge \{' "pricing badge style block"
  must_have "$STYLE_FILE" 'z-index: 2;' "badge layer guard"
  must_have "$STYLE_FILE" '\.pricing-ribbon \{' "pricing ribbon style block"
  must_have "$STYLE_FILE" 'z-index: 3;' "ribbon layer guard"
  must_have "$STYLE_FILE" 'transform: rotate\(var\(--pricing-ribbon-angle\)\);' "ribbon variable transform"
fi

if ((errors > 0)); then
  echo "Pricing structure check failed with $errors error(s)."
  exit 1
fi

echo "Pricing structure check passed."
