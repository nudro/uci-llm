#!/bin/bash
# Run the document analysis API
# Requires: Nemotron server running (./scripts/start_nemotron.sh)
#           Python deps: pip install -r requirements.txt

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

# Ensure we can import src
export PYTHONPATH="${PROJECT_ROOT}:${PYTHONPATH}"

uvicorn src.api.main:app --host 0.0.0.0 --port 8000 --reload
