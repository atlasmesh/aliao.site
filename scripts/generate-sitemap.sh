#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITEMAP_FILE="$ROOT_DIR/sitemap.xml"
PAGES_FILE="$ROOT_DIR/scripts/seo-pages.txt"
TODAY="$(date +%F)"

if [[ ! -f "$PAGES_FILE" ]]; then
  echo "Missing pages config: $PAGES_FILE" >&2
  exit 1
fi

lastmod_for_path() {
  local rel_path="$1"
  if git -C "$ROOT_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    if ! git -C "$ROOT_DIR" diff --quiet -- "$rel_path" 2>/dev/null; then
      printf '%s\n' "$TODAY"
      return
    fi

    local value
    value="$(git -C "$ROOT_DIR" log -1 --format=%cs -- "$rel_path" 2>/dev/null || true)"
    if [[ -n "$value" ]]; then
      printf '%s\n' "$value"
      return
    fi
  fi
  printf '%s\n' "$TODAY"
}

{
  printf '%s\n' '<?xml version="1.0" encoding="UTF-8"?>'
  printf '%s\n' '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  while IFS='|' read -r loc rel_path changefreq priority; do
    [[ -z "${loc:-}" || "${loc:0:1}" == "#" ]] && continue
    lastmod="$(lastmod_for_path "$rel_path")"
    printf '%s\n' '  <url>'
    printf '    <loc>%s</loc>\n' "$loc"
    printf '    <lastmod>%s</lastmod>\n' "$lastmod"
    printf '    <changefreq>%s</changefreq>\n' "$changefreq"
    printf '    <priority>%s</priority>\n' "$priority"
    printf '%s\n' '  </url>'
  done < "$PAGES_FILE"
  printf '%s\n' '</urlset>'
} > "$SITEMAP_FILE"

echo "Generated $SITEMAP_FILE"
