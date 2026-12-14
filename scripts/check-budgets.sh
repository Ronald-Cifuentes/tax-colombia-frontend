#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DIST_DIR="$REPO_ROOT/dist/assets"
INDEX_HTML="$REPO_ROOT/dist/index.html"

FIRST_LOAD_RAW_LIMIT=290000
FIRST_LOAD_GZIP_LIMIT=89000
ROUTE_CHUNK_RAW_LIMIT=46000
ROUTE_CHUNK_GZIP_LIMIT=13500
SHEETJS_PATTERN='xlsx-*.js'
SHEETJS_RAW_LIMIT=400000
SHEETJS_GZIP_LIMIT=132000

EXIT_CODE=0
VIOLATIONS=()

if [ ! -d "$DIST_DIR" ] || [ ! -f "$INDEX_HTML" ]; then
  echo "ERROR: dist/ build output not found. Run 'pnpm exec vite build' first."
  exit 2
fi

raw_size() {
  stat -f%z "$1" 2>/dev/null || stat -c%s "$1" 2>/dev/null
}

gzip_size() {
  gzip -6 -c "$1" | wc -c | tr -d ' '
}

check_limit() {
  local label=$1 size=$2 limit=$3
  if [ "$size" -gt "$limit" ]; then
    VIOLATIONS+=("$label exceeds limit: $size > $limit")
    EXIT_CODE=1
    echo "  ✗ FAIL $label ($size > $limit)"
  else
    echo "  ✓ PASS $label ($size <= $limit)"
  fi
}

MAIN_BUNDLE=$(find "$DIST_DIR" -name 'index-*.js' -type f | head -1)

if [ -z "$MAIN_BUNDLE" ]; then
  echo "ERROR: Could not find main bundle (index-*.js) in dist/assets/"
  exit 2
fi

STARTUP_CHUNKS=$(grep -o '<link rel="modulepreload"[^>]*href="/assets/[^"]*\.js"' "$INDEX_HTML" | sed -E 's#.*href="/assets/##; s#"$##' || true)

echo "=== First Load (entry chunk and the chunks index.html modulepreloads) ==="
FIRST_LOAD_RAW=0
FIRST_LOAD_GZIP=0
for NAME in "$(basename "$MAIN_BUNDLE")" $STARTUP_CHUNKS; do
  CHUNK_RAW=$(raw_size "$DIST_DIR/$NAME")
  CHUNK_GZIP=$(gzip_size "$DIST_DIR/$NAME")
  echo "Chunk: $NAME  raw $CHUNK_RAW  gzip $CHUNK_GZIP"
  FIRST_LOAD_RAW=$((FIRST_LOAD_RAW + CHUNK_RAW))
  FIRST_LOAD_GZIP=$((FIRST_LOAD_GZIP + CHUNK_GZIP))
done
echo "Total: raw $FIRST_LOAD_RAW  gzip $FIRST_LOAD_GZIP"
check_limit "First load raw" "$FIRST_LOAD_RAW" "$FIRST_LOAD_RAW_LIMIT"
check_limit "First load gzip" "$FIRST_LOAD_GZIP" "$FIRST_LOAD_GZIP_LIMIT"

echo ""
echo "=== Lazy Route Chunk Budget Check ==="
CHUNK_COUNT=0
for CHUNK in $(find "$DIST_DIR" -name '*.js' -type f ! -name "$(basename "$MAIN_BUNDLE")" ! -name "$SHEETJS_PATTERN"); do
  CHUNK_NAME=$(basename "$CHUNK")
  if printf '%s\n' $STARTUP_CHUNKS | grep -qx "$CHUNK_NAME"; then
    continue
  fi
  CHUNK_RAW=$(raw_size "$CHUNK")
  CHUNK_GZIP=$(gzip_size "$CHUNK")
  echo "Chunk: $CHUNK_NAME  raw $CHUNK_RAW  gzip $CHUNK_GZIP"
  check_limit "Chunk $CHUNK_NAME raw" "$CHUNK_RAW" "$ROUTE_CHUNK_RAW_LIMIT"
  check_limit "Chunk $CHUNK_NAME gzip" "$CHUNK_GZIP" "$ROUTE_CHUNK_GZIP_LIMIT"
  CHUNK_COUNT=$((CHUNK_COUNT + 1))
done
echo "Checked $CHUNK_COUNT lazy route chunk(s)"

echo ""
echo "=== On-demand SheetJS Chunk (bulk upload only) ==="
for CHUNK in $(find "$DIST_DIR" -name "$SHEETJS_PATTERN" -type f); do
  CHUNK_RAW=$(raw_size "$CHUNK")
  CHUNK_GZIP=$(gzip_size "$CHUNK")
  echo "Chunk: $(basename "$CHUNK")  raw $CHUNK_RAW  gzip $CHUNK_GZIP"
  check_limit "SheetJS chunk raw" "$CHUNK_RAW" "$SHEETJS_RAW_LIMIT"
  check_limit "SheetJS chunk gzip" "$CHUNK_GZIP" "$SHEETJS_GZIP_LIMIT"
done

echo ""
echo "=== Budget Summary ==="
if [ "$EXIT_CODE" -eq 0 ]; then
  echo "✓ All budgets PASS"
else
  echo "✗ Budget violations found:"
  for VIOLATION in "${VIOLATIONS[@]}"; do
    echo "  - $VIOLATION"
  done
fi

exit $EXIT_CODE
