#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITEMAP_FILE="$ROOT_DIR/sitemap.xml"
PAGES_FILE="$ROOT_DIR/scripts/seo-pages.txt"
BASE_URL="https://www.aliao.ai"

errors=0

error() {
  echo "ERROR: $*"
  errors=$((errors + 1))
}

url_for_path() {
  local rel_path="$1"
  if [[ "$rel_path" == "index.html" ]]; then
    printf '%s/\n' "$BASE_URL"
    return
  fi

  if [[ "$rel_path" == */index.html ]]; then
    local dir="${rel_path%/index.html}"
    printf '%s/%s/\n' "$BASE_URL" "$dir"
    return
  fi

  printf '%s/%s\n' "$BASE_URL" "${rel_path%.html}"
}

must_have() {
  local file="$1"
  local pattern="$2"
  local label="$3"
  if ! rg -q "$pattern" "$file"; then
    error "$file missing $label"
  fi
}

if [[ ! -f "$PAGES_FILE" ]]; then
  error "Missing pages config: $PAGES_FILE"
  echo "SEO check failed with $errors error(s)."
  exit 1
fi

indexable_paths=()
while IFS='|' read -r _loc rel_path _changefreq _priority; do
  [[ -z "${_loc:-}" || "${_loc:0:1}" == "#" ]] && continue
  indexable_paths+=("$rel_path")
done < "$PAGES_FILE"

echo "Checking meta tags on indexable pages..."
for rel_path in "${indexable_paths[@]}"; do
  file="$ROOT_DIR/$rel_path"
  if [[ ! -f "$file" ]]; then
    error "Missing file: $file"
    continue
  fi

  must_have "$file" '<link rel="canonical"' "canonical"
  must_have "$file" 'hreflang="zh-CN"' 'hreflang="zh-CN"'
  must_have "$file" 'hreflang="x-default"' 'hreflang="x-default"'
  must_have "$file" 'property="og:title"' "og:title"
  must_have "$file" 'property="og:description"' "og:description"
  must_have "$file" 'property="og:url"' "og:url"
  must_have "$file" 'name="twitter:title"' "twitter:title"
  must_have "$file" 'name="twitter:description"' "twitter:description"
  must_have "$file" 'type="application/ld\+json"' "JSON-LD"
done

echo "Checking multilingual homepage routes..."
must_have "$ROOT_DIR/index.html" 'lang="en" dir="ltr"' "English locale metadata"
must_have "$ROOT_DIR/zh/index.html" 'lang="zh-CN" dir="ltr"' "Chinese locale metadata"
must_have "$ROOT_DIR/ar/index.html" 'lang="ar-AE" dir="rtl"' "Arabic RTL metadata"
must_have "$ROOT_DIR/index.html" 'hreflang="ar-AE"' 'hreflang="ar-AE"'
must_have "$ROOT_DIR/zh/index.html" 'https://www.aliao.ai/zh/' "Chinese canonical URL"
must_have "$ROOT_DIR/ar/index.html" 'https://www.aliao.ai/ar/' "Arabic canonical URL"
must_have "$ROOT_DIR/zh/index.html" '定制与托管的' "static Chinese homepage positioning"
must_have "$ROOT_DIR/ar/index.html" 'أنظمة مراسلة أعمال' "static Arabic homepage positioning"
must_have "$ROOT_DIR/index.html" '"@type": "Organization"' "Organization schema"
must_have "$ROOT_DIR/index.html" '"@type": "WebSite"' "WebSite schema"
must_have "$ROOT_DIR/index.html" '"@type": "FAQPage"' "FAQPage schema"

echo "Checking AI discovery files and crawlers..."
must_have "$ROOT_DIR/robots.txt" 'User-agent: OAI-SearchBot' "OAI-SearchBot rule"
must_have "$ROOT_DIR/robots.txt" 'User-agent: Claude-SearchBot' "Claude-SearchBot rule"
must_have "$ROOT_DIR/robots.txt" 'User-agent: PerplexityBot' "PerplexityBot rule"
must_have "$ROOT_DIR/llms.txt" '^# Aliao AI' "llms.txt brand heading"
must_have "$ROOT_DIR/llms-full.txt" '^Aliao AI is a customizable business messaging system' "full AI-readable product definition"

node "$ROOT_DIR/scripts/check-seo-geo.mjs" || errors=$((errors + 1))

if [[ ! -f "$SITEMAP_FILE" ]]; then
  error "Missing sitemap: $SITEMAP_FILE"
else
  echo "Checking sitemap format..."
  must_have "$SITEMAP_FILE" '<urlset' "urlset root"
  must_have "$SITEMAP_FILE" '<lastmod>' "lastmod entries"

  while IFS='|' read -r loc rel_path _changefreq _priority; do
    [[ -z "${loc:-}" || "${loc:0:1}" == "#" ]] && continue
    url="$loc"
    if ! rg -q "<loc>${url}</loc>" "$SITEMAP_FILE"; then
      error "sitemap missing <loc>$url</loc>"
      continue
    fi
    if ! awk -v loc="$url" '
      $0 ~ "<loc>" loc "</loc>" { in_url=1; found=0; next }
      in_url && /<lastmod>/ { found=1 }
      in_url && /<\/url>/ { if (!found) exit 1; in_url=0 }
      END { if (in_url && !found) exit 1 }
    ' "$SITEMAP_FILE"; then
      error "sitemap url has no lastmod: $url"
    fi
  done < "$PAGES_FILE"

  echo "Checking noindex pages are not in sitemap..."
  while IFS= read -r path; do
    rel="${path#$ROOT_DIR/}"
    noindex_url="$(url_for_path "$rel")"
    if rg -q "<loc>${noindex_url}</loc>" "$SITEMAP_FILE"; then
      error "noindex page should not be in sitemap: $noindex_url"
    fi
  done < <(rg -l 'name="robots"[^>]*noindex' "$ROOT_DIR"/*.html "$ROOT_DIR"/blog/*.html "$ROOT_DIR"/cases/*.html "$ROOT_DIR"/pricing/*.html 2>/dev/null || true)
fi

if ((errors > 0)); then
  echo "SEO check failed with $errors error(s)."
  exit 1
fi

echo "SEO check passed."
