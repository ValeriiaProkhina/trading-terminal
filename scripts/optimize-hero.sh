#!/bin/sh
# Optimize hero + broker images. Requires: cwebp (brew install webp)
# Run from project root: ./scripts/optimize-hero.sh

DIR="public/images"

optimize_image() {
  SRC="$1"
  BASE="$2"
  if [ ! -f "$SRC" ]; then
    echo "Skip (not found): $SRC"
    return
  fi
  echo "Optimizing $BASE..."
  cwebp -q 82 -m 6 -resize 640 0 "$SRC" -o "$DIR/${BASE}-640.webp"
  cwebp -q 82 -m 6 -resize 1024 0 "$SRC" -o "$DIR/${BASE}-1024.webp"
  cwebp -q 82 -m 6 "$SRC" -o "$DIR/${BASE}-1920.webp"
}

optimize_image "public/images/hero-fireworks.webp" "hero-fireworks"
optimize_image "public/images/broker-background.webp" "broker-background"

echo "Done. Output:"
ls -lh "$DIR"/hero-fireworks-*.webp "$DIR"/broker-background-*.webp 2>/dev/null || ls -lh "$DIR"/*-640.webp "$DIR"/*-1920.webp 2>/dev/null
