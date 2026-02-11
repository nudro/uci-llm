# Phase 1: Nemotron-3-Nano-30B-A3B-GGUF on DGX Spark

## Status

- [x] llama.cpp cloned and built with CUDA (sm_121)
- [x] `download_model.sh` – downloads GGUF from Hugging Face
- [x] `start_nemotron.sh` – launches llama-server with Nemotron

## Quick Start

1. **Download the model** (if not already done):
   ```bash
   ./scripts/download_model.sh
   ```

2. **Start the server**:
   ```bash
   ./scripts/start_nemotron.sh
   ```

3. **Test the API**:
   ```bash
   curl http://localhost:30000/v1/chat/completions \
     -H "Content-Type: application/json" \
     -d '{
       "model": "nemotron",
       "messages": [{"role": "user", "content": "New York is a great city because..."}],
       "max_tokens": 100
     }'
   ```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MODEL_DIR` | `./nemotron3-gguf` | Directory containing the GGUF file |
| `MODEL_PATH` | `$MODEL_DIR/Nemotron-3-Nano-30B-A3B-UD-Q8_K_XL.gguf` | Full path to GGUF |
| `PORT` | `30000` | API server port |
| `CTX_SIZE` | `8192` | Context window (can increase up to 1M) |
| `LLAMA_BUILD` | `./llama.cpp/build` | Path to llama.cpp build directory |

## Build Commands (already done)

```bash
cd llama.cpp
mkdir build && cd build
cmake .. -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES="121" -DLLAMA_CURL=OFF
make -j8
```
