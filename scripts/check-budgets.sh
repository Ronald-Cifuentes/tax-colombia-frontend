#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DIST_DIR="$REPO_ROOT/dist/assets"
INDEX_HTML="$REPO_ROOT/dist/index.html"

MAIN_RAW_LIMIT=244000
MAIN_GZIP_LIMIT=76800
STARTUP_RAW_LIMIT=94000
STARTUP_GZIP_LIMIT=31000
ROUTE_CHUNK_RAW_LIMIT=46000
ROUTE_CHUNK_GZIP_LIMIT=13500
SHEETJS_PATTERN='xlsx-*.js'
SHEETJS_RAW_LIMIT=400000
SHEETJS_GZIP_LIMIT=132000

MAIN_RAW_WARNING=$((MAIN_RAW_LIMIT * 9 / 10))
MAIN_GZIP_WARNING=$((MAIN_GZIP_LIMIT * 9 / 10))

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

MAIN_RAW=$(raw_size "$MAIN_BUNDLE")
MAIN_GZIP=$(gzip_size "$MAIN_BUNDLE")

echo "=== Main Bundle Budget Check ==="
echo "File: $(basename "$MAIN_BUNDLE")"
echo "Raw size:  $MAIN_RAW bytes (limit: $MAIN_RAW_LIMIT, warning: $MAIN_RAW_WARNING)"
echo "Gzip size: $MAIN_GZIP bytes (limit: $MAIN_GZIP_LIMIT, warning: $MAIN_GZIP_WARNING)"
[ "$MAIN_RAW" -gt "$MAIN_RAW_WARNING" ] && echo "WARNING: Main bundle raw size approaching limit"
[ "$MAIN_GZIP" -gt "$MAIN_GZIP_WARNING" ] && echo "WARNING: Main bundle gzip size approaching limit"
check_limit "Main bundle raw" "$MAIN_RAW" "$MAIN_RAW_LIMIT"
check_limit "Main bundle gzip" "$MAIN_GZIP" "$MAIN_GZIP_LIMIT"

STARTUP_CHUNKS=$(grep -o '<link rel="modulepreload"[^>]*href="/assets/[^"]*\.js"' "$INDEX_HTML" | sed -E 's#.*href="/assets/##; s#"$##' || true)

echo ""
echo "=== Startup Shared Chunks (modulepreloaded by index.html) ==="
STARTUP_RAW=0
STARTUP_GZIP=0
for NAME in $STARTUP_CHUNKS; do
  CHUNK_RAW=$(raw_size "$DIST_DIR/$NAME")
  CHUNK_GZIP=$(gzip_size "$DIST_DIR/$NAME")
  echo "Chunk: $NAME  raw $CHUNK_RAW  gzip $CHUNK_GZIP"
  STARTUP_RAW=$((STARTUP_RAW + CHUNK_RAW))
  STARTUP_GZIP=$((STARTUP_GZIP + CHUNK_GZIP))
done
echo "Total: raw $STARTUP_RAW  gzip $STARTUP_GZIP"
check_limit "Startup shared chunks raw" "$STARTUP_RAW" "$STARTUP_RAW_LIMIT"
check_limit "Startup shared chunks gzip" "$STARTUP_GZIP" "$STARTUP_GZIP_LIMIT"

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
