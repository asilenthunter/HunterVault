#!/usr/bin/env bash
# Run HunterVault straight from the cloned repo (no install needed).
exec python3 "$(cd "$(dirname "$0")" && pwd)/huntervault/server.py" "$@"
