#!/bin/bash
# Run the UCI-LLM web UI
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/../web"
npm run dev:host
