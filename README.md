# UCI-LLM Document Analysis System

Local document analysis using **Nemotron-3-Nano-30B-A3B-GGUF** on DGX Spark. Ingests CSV, PDF, DOCX, XLSX, TXT, MD, and JSON files and returns summaries and data science analysis.

## Usage

```bash
conda activate spark_env
./scripts/start_all.sh
```

Starts Nemotron, API, and Web UI. Press Ctrl+C to stop all.

- **Same machine (DGX):** Use http://localhost:5173
- **Another device:** Use http://172.17.17.199:5173

**Fallback** (run each service in a separate terminal):

```bash
# Terminal 1: Nemotron LLM (bound to 0.0.0.0, port 30000)
./scripts/start_nemotron.sh

# Terminal 2: API (bound to 0.0.0.0, port 8000)
pip install -r requirements.txt
./scripts/run_api.sh

# Terminal 3: Web UI (bound to 0.0.0.0, port 5173)
./scripts/run_web.sh
```

Then open http://localhost:5173 for the **UCI-LLM** chat interface.

### Alternative: Use the API directly

- **Docs:** http://localhost:8000/docs
- **Upload:** `POST /upload` with a CSV, PDF, DOCX, XLSX, TXT, MD, or JSON file
- **Summarize:** `POST /summarize` with `{"doc_id": "..."}` or `{"content": "..."}`
- **Analyze:** `POST /analyze` with `{"doc_id": "..."}` or `{"content": "..."}`
- **List documents:** `GET /documents`

Example with curl:

```bash
# Upload
curl -X POST http://localhost:8000/upload -F "file=@sample.csv"

# Summarize by doc_id
curl -X POST http://localhost:8000/summarize -H "Content-Type: application/json" -d '{"doc_id":"<doc_id>"}'

# Analyze
curl -X POST http://localhost:8000/analyze -H "Content-Type: application/json" -d '{"doc_id":"<doc_id>"}'
```

## Project Structure

```
UCI-LLM/
├── web/                   # React + Vite frontend (UCI-LLM UI)
├── src/
│   ├── parsers/           # CSV, PDF, DOCX, XLSX, TXT parsers
│   ├── prompts/           # Summarize & analyze templates
│   ├── api/               # FastAPI app
│   └── llm_client.py      # Nemotron client
├── scripts/
│   ├── start_nemotron.sh  # Start llama.cpp server
│   ├── download_model.sh  # Download GGUF
│   ├── run_api.sh         # Start FastAPI
│   └── run_web.sh         # Start frontend dev server
├── data/uploads/          # Uploaded documents
└── requirements.txt
```

## Report Generation

Click **Report Gen** with a document attached to generate a structured UCI report in Markdown format. The report follows the template in `templates/uci_report.json` and can be converted to PDF using tools like:

- **Pandoc:** `pandoc report.md -o report.pdf`
- **VS Code:** Markdown PDF extension
- **Online:** md2pdf, markdown-to-pdf

## Configuration

- **LLM URL:** Set `NEMOTRON_API_URL` (default: `http://localhost:30000/v1`)
- **Model path:** See `scripts/start_nemotron.sh` and `MODEL_PATH` env var
