#!/bin/bash
# Start Nemotron-3-Nano-30B-A3B-GGUF inference server via llama.cpp
# Requires: GGUF model downloaded (run scripts/download_model.sh first)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
LLAMA_BUILD="${LLAMA_BUILD:-$PROJECT_ROOT/llama.cpp/build}"
MODEL_DIR="${MODEL_DIR:-$PROJECT_ROOT/nemotron3-gguf}"
MODEL_FILE="${MODEL_FILE:-Nemotron-3-Nano-30B-A3B-UD-Q8_K_XL.gguf}"
# Check common locations if MODEL_PATH not set
if [[ -z "$MODEL_PATH" ]]; then
    if [[ -f "$MODEL_DIR/$MODEL_FILE" ]]; then
        MODEL_PATH="$MODEL_DIR/$MODEL_FILE"
    elif [[ -f "$HOME/models/nemotron3-gguf/$MODEL_FILE" ]]; then
        MODEL_PATH="$HOME/models/nemotron3-gguf/$MODEL_FILE"
    else
        MODEL_PATH="$MODEL_DIR/$MODEL_FILE"
    fi
fi
PORT="${PORT:-30000}"
CTX_SIZE="${CTX_SIZE:-8192}"

if [[ ! -f "$MODEL_PATH" ]]; then
    echo "Error: Model not found at $MODEL_PATH"
    echo "Run: ./scripts/download_model.sh"
    echo "Or set MODEL_PATH to your GGUF file location"
    exit 1
fi

if [[ ! -x "$LLAMA_BUILD/bin/llama-server" ]]; then
    echo "Error: llama-server not found at $LLAMA_BUILD/bin/llama-server"
    echo "Build llama.cpp first (see Phase 1 in plan)"
    exit 1
fi

echo "Starting Nemotron-3-Nano-30B-A3B-GGUF server on port $PORT"
echo "Model: $MODEL_PATH"
echo "Context size: $CTX_SIZE"
echo "API: http://localhost:$PORT/v1/chat/completions"
echo ""

exec "$LLAMA_BUILD/bin/llama-server" \
    --model "$MODEL_PATH" \
    --host 0.0.0.0 \
    --port "$PORT" \
    --n-gpu-layers 99 \
    --ctx-size "$CTX_SIZE" \
    --threads 8
