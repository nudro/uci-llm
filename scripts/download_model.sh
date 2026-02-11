#!/bin/bash
# Download Nemotron-3-Nano-30B-A3B-GGUF (Q8_K_XL, ~40 GB) for DGX Spark
# Requires: hf (huggingface_hub) - run: pip install huggingface_hub

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
MODEL_DIR="${MODEL_DIR:-$PROJECT_ROOT/nemotron3-gguf}"

echo "Downloading Nemotron-3-Nano-30B-A3B-GGUF to $MODEL_DIR ..."
mkdir -p "$MODEL_DIR"

hf download unsloth/Nemotron-3-Nano-30B-A3B-GGUF \
    Nemotron-3-Nano-30B-A3B-UD-Q8_K_XL.gguf \
    --local-dir "$MODEL_DIR"

echo "Download complete. Model at: $MODEL_DIR/Nemotron-3-Nano-30B-A3B-UD-Q8_K_XL.gguf"
