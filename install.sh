#!/usr/bin/env bash
# HunterVault installer — user-level, no sudo needed.
set -euo pipefail
PREFIX="${PREFIX:-$HOME/.local}"
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$PREFIX/share/huntervault-app"
BIN="$PREFIX/bin"
APPS="$PREFIX/share/applications"
HICOLOR="$PREFIX/share/icons/hicolor"
ICONS="$HICOLOR/scalable/apps"

command -v python3 >/dev/null || { echo "✗ python3 is required (sudo apt install python3)"; exit 1; }
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' || { echo "✗ Python 3.9+ required"; exit 1; }

echo "▸ Installing HunterVault to $DEST"
mkdir -p "$DEST" "$BIN" "$APPS" "$ICONS"
rm -rf "$DEST/huntervault"
cp -r "$SRC/huntervault" "$DEST/"
cp "$SRC/huntervault/static/icon.svg" "$ICONS/huntervault.svg"
# PNG sizes too: some menus and panels do not render SVG icons
for size in 48 64 128 256 512; do
  mkdir -p "$HICOLOR/${size}x${size}/apps"
  cp "$SRC/assets/icons/huntervault-$size.png" "$HICOLOR/${size}x${size}/apps/huntervault.png"
done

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
Name[ar]=HunterVault
GenericName=Money & Project Tracker
Comment=Track income, bounties, expenses and projects — local & private
Comment[ar]=إدارة الوارد والصادر والمكافآت والمشاريع، محلياً وبخصوصية
Exec=$BIN/huntervault
Icon=huntervault
Terminal=false
Categories=Office;Finance;
Keywords=money;finance;bounty;bugbounty;projects;tasks;
StartupWMClass=HunterVault
DESK
command -v update-desktop-database >/dev/null && update-desktop-database "$APPS" >/dev/null 2>&1 || true

# Desktop shortcut (skip with: ./install.sh --no-desktop)
if [[ " $* " != *" --no-desktop "* ]]; then
  DESKTOP_DIR="${DESKTOP_DIR:-$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")}"
  if [[ -d "$DESKTOP_DIR" ]]; then
    SHORTCUT="$DESKTOP_DIR/huntervault.desktop"
    cp "$APPS/huntervault.desktop" "$SHORTCUT"
    chmod +x "$SHORTCUT"
    # mark as trusted so it opens on double-click (GNOME desktop icons, Xfce)
    if command -v gio >/dev/null; then
      gio set "$SHORTCUT" metadata::trusted true >/dev/null 2>&1 || true
      gio set "$SHORTCUT" metadata::xfce-exe-checksum "$(sha256sum "$SHORTCUT" | cut -d' ' -f1)" >/dev/null 2>&1 || true
    fi
    echo "  + desktop shortcut: $SHORTCUT"
  fi
fi
touch "$HICOLOR" 2>/dev/null || true
command -v gtk-update-icon-cache >/dev/null && gtk-update-icon-cache -q -t -f "$HICOLOR" >/dev/null 2>&1 || true

echo "✓ Installed."
echo "  Open it from the applications menu (Office → HunterVault) or run: huntervault"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "  ! $BIN is not on your PATH — add: export PATH=\"$BIN:\$PATH\"";; esac
command -v chromium >/dev/null || command -v google-chrome >/dev/null || echo "  tip: 'sudo apt install chromium' gives a standalone app window + one-click PDF files."
