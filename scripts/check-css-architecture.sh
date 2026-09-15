#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Checking canonical token ownership..."
test -f css/tokens.css
grep -q -- '--color-black:' css/tokens.css
grep -q '@import url("/css/tokens.css")' css/aliao-ai.css
grep -q '@import url("/css/tokens.css")' css/subpages.css

if grep -n '^:root' css/aliao-ai.css css/subpages.css css/pages/*.css; then
  echo "Global tokens must be defined only in css/tokens.css." >&2
  exit 1
fi

echo "Checking production pages for embedded style blocks..."
if grep -n '<style>' download.html 403.html 404.html 405.html blog/*.html cases/*.html compare/*.html; then
  echo "Move page CSS into its owning css/pages module." >&2
  exit 1
fi

echo "Checking family stylesheet ownership..."
for page in blog/*.html; do grep -q '/css/pages/blog.css' "$page"; done
for page in cases/*.html; do grep -q '/css/pages/cases.css' "$page"; done
for page in compare/*.html; do grep -q '/css/pages/compare.css' "$page"; done
grep -q '/css/pages/download.css' download.html

if grep -n 'style="' download.html 403.html 404.html 405.html blog/*.html cases/*.html compare/*.html; then
  echo "Static presentation attributes are not allowed on secondary pages." >&2
  exit 1
fi

echo "CSS architecture check passed."
