#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is not installed."
  echo "  Ubuntu: sudo apt update && sudo apt install -y nodejs npm"
  echo "  Fedora: sudo dnf install -y nodejs npm"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

if [ ! -f "dist/index.html" ]; then
  echo "Building ESP32 3D Circuit Lab..."
  npm run build
fi

exec node launcher/launch-app.mjs
