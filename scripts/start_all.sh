#!/bin/bash
# Start Nemotron, API, and Web UI. Ctrl+C to stop all.
# Run with: conda activate spark_env && ./scripts/start_all.sh
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

PIDS=()
cleanup() {
  echo ""
  echo "Stopping services..."
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  exit 0
}
trap cleanup SIGINT SIGTERM

echo "Starting Nemotron (llama.cpp)..."
MODEL_PATH="${MODEL_PATH:-$HOME/models/nemotron3-gguf/Nemotron-3-Nano-30B-A3B-UD-Q8_K_XL.gguf}"
LLAMA_BUILD="${LLAMA_BUILD:-$PROJECT_ROOT/llama.cpp/build}"
if [[ ! -f "$MODEL_PATH" ]]; then
  echo "Error: Model not found at $MODEL_PATH"
  echo "Run: ./scripts/download_model.sh"
  exit 1
fi
"$LLAMA_BUILD/bin/llama-server" \
  --model "$MODEL_PATH" \
  --host 0.0.0.0 \
  --port 30000 \
  --n-gpu-layers 99 \
  --ctx-size 8192 \
  --threads 8 &
PIDS+=($!)

echo "Waiting for Nemotron to load (may take 30-60s)..."
sleep 30

echo "Starting API..."
export PYTHONPATH="${PROJECT_ROOT}:${PYTHONPATH}"
uvicorn src.api.main:app --host 0.0.0.0 --port 8000 --reload &
PIDS+=($!)

echo "Waiting for API..."
sleep 5

echo "Starting Web UI..."
cd "$PROJECT_ROOT/web"
npm run dev:host &
PIDS+=($!)

echo ""
echo "All services started."
echo "  Nemotron: http://localhost:30000"
echo "  API:      http://localhost:8000"
echo "  Web UI:   http://localhost:5173"
echo ""
echo "Network: http://$(hostname -I | awk '{print $1}'):5173"
echo ""
echo "Press Ctrl+C to stop all."
wait
