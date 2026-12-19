#!/usr/bin/env bash
# Downloads HunterVault's fonts (SIL Open Font License) from the official Google Fonts repository.
# Links are pinned to one commit and every file is checked against its SHA-256, so a changed file is rejected.
# Usage: ./fonts.sh [target_dir]   (default: huntervault/static/fonts next to this script)
set -euo pipefail
DIR="${1:-$(cd "$(dirname "$0")" && pwd)/huntervault/static/fonts}"
COMMIT="ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9"
BASE="https://raw.githubusercontent.com/google/fonts/$COMMIT/ofl"
# name | path in repo | sha256
FILES="
Inter.ttf|inter/Inter%5Bopsz,wght%5D.ttf|29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031
IBMPlexSansArabic-Regular.ttf|ibmplexsansarabic/IBMPlexSansArabic-Regular.ttf|6f611412270a132bbac838da9259d4c68569b4175f3b3b8fa3fa36a30b56dab9
IBMPlexSansArabic-Medium.ttf|ibmplexsansarabic/IBMPlexSansArabic-Medium.ttf|b8363ab9f733dfa4f8e96b8b2102c24b5cf4110fb96d1d3d9a9412f6fb49cf74
IBMPlexSansArabic-SemiBold.ttf|ibmplexsansarabic/IBMPlexSansArabic-SemiBold.ttf|597bd5502e5997be4414e4c9c88834b30ff3784250c84f20bce2b20e53ebd467
OFL-Inter.txt|inter/OFL.txt|5b9321a4298cfeb6b34354164a1c3afc3db114569984c502b9b35d988fd58c57
OFL-IBMPlexSansArabic.txt|ibmplexsansarabic/OFL.txt|7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da
"

fetch() {
  if command -v curl >/dev/null; then curl -fsSL --retry 2 --connect-timeout 15 -o "$2" "$1"
  elif command -v wget >/dev/null; then wget -q -T 15 -O "$2" "$1"
  else echo "  ✗ curl or wget is required to download fonts"; return 1; fi
}
sha() { sha256sum "$1" | cut -d' ' -f1; }

mkdir -p "$DIR"
TMP="$(mktemp -d)"
cleanup() { [ -n "$TMP" ] && [ -d "$TMP" ] && rm -r -- "$TMP"; }
trap cleanup EXIT
ok=0; fail=0
echo "▸ Fonts → $DIR"
while IFS='|' read -r name path sum; do
  [ -z "$name" ] && continue
  if [ -f "$DIR/$name" ] && [ "$(sha "$DIR/$name")" = "$sum" ]; then ok=$((ok+1)); continue; fi
  if fetch "$BASE/$path" "$TMP/$name" && [ "$(sha "$TMP/$name")" = "$sum" ]; then
    mv "$TMP/$name" "$DIR/$name"; chmod 644 "$DIR/$name"; ok=$((ok+1)); echo "  ✓ $name"
  else
    fail=$((fail+1)); echo "  ✗ $name (download failed or checksum mismatch)"
  fi
done <<< "$FILES"
if [ "$fail" -gt 0 ]; then
  echo "  ! $fail font file(s) missing — HunterVault still works with system fonts. Re-run ./fonts.sh when online."
  exit 1
fi
echo "  ✓ fonts ready ($ok files)"
