#!/usr/bin/env bash
# HunterVault installer — user-level, no sudo needed.
set -euo pipefail
PREFIX="${PREFIX:-$HOME/.local}"
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$PREFIX/share/huntervault-app"
BIN="$PREFIX/bin"
APPS="$PREFIX/share/applications"
ICONS="$PREFIX/share/icons/hicolor/scalable/apps"

command -v python3 >/dev/null || { echo "✗ python3 is required (sudo apt install python3)"; exit 1; }
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' || { echo "✗ Python 3.9+ required"; exit 1; }

echo "▸ Installing HunterVault to $DEST"
mkdir -p "$DEST" "$BIN" "$APPS" "$ICONS"
rm -rf "$DEST/huntervault"
cp -r "$SRC/huntervault" "$DEST/"
cp "$SRC/huntervault/static/icon.svg" "$ICONS/huntervault.svg"

# Fonts: download from Google Fonts (pinned version, SHA-256 verified). Reuses files already fetched.
"$SRC/fonts.sh" "$DEST/huntervault/static/fonts" || echo "  (continuing — system fonts will be used until ./fonts.sh succeeds)"

cat > "$BIN/huntervault" <<LAUNCH
#!/usr/bin/env bash
exec python3 "$DEST/huntervault/server.py" "\$@"
LAUNCH
chmod +x "$BIN/huntervault"

cat > "$APPS/huntervault.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=HunterVault
GenericName=Money & Project Tracker
Comment=Track income, bounties, expenses and projects — local & private
Exec=$BIN/huntervault
Icon=huntervault
Terminal=false
Categories=Office;Finance;Utility;
Keywords=money;finance;bounty;bugbounty;projects;tasks;
StartupWMClass=HunterVault
DESK
command -v update-desktop-database >/dev/null && update-desktop-database "$APPS" >/dev/null 2>&1 || true

echo "✓ Installed."
echo "  Launch from your app menu (HunterVault) or run: huntervault"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "  ! $BIN is not on your PATH — add: export PATH=\"$BIN:\$PATH\"";; esac
command -v chromium >/dev/null || command -v google-chrome >/dev/null || echo "  tip: 'sudo apt install chromium' gives a standalone app window + one-click PDF files."
