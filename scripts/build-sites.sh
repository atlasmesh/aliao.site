#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$PROJECT_DIR/dist"
CLIENT_DIR="$DIST_DIR/client"
SERVER_DIR="$DIST_DIR/server"

node "$PROJECT_DIR/scripts/generate-language-pages.mjs"

rm -rf "$DIST_DIR"
mkdir -p "$CLIENT_DIR" "$SERVER_DIR"

find "$PROJECT_DIR" -maxdepth 1 -type f \
  \( -name '*.html' -o -name '*.ico' -o -name '*.xml' -o -name '*.txt' -o -name '*.webmanifest' \) \
  -exec cp {} "$CLIENT_DIR/" \;

for asset_dir in ar assets blog cases compare css imges js pricing zh; do
  if [[ -d "$PROJECT_DIR/$asset_dir" ]]; then
    cp -R "$PROJECT_DIR/$asset_dir" "$CLIENT_DIR/$asset_dir"
  fi
done

cp "$PROJECT_DIR/sites/worker.js" "$SERVER_DIR/index.js"

echo "Sites build ready in $DIST_DIR"
