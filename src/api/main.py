"""FastAPI application for document analysis with Nemotron."""
from __future__ import annotations

import json
import uuid
from pathlib import Path

from fastapi import APIRouter, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from src.parsers import chunk_text, parse_document
from src.llm_client import chat
from src.prompts import get_analysis_prompt, get_report_prompt, get_summarize_prompt

app = FastAPI(title="UCI-LLM Document Analysis", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Router with /api prefix so frontend /api/* requests match (dev proxy or production)
api = APIRouter(prefix="/api", tags=["api"])

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
UPLOADS_DIR = DATA_DIR / "uploads"
INDEX_FILE = DATA_DIR / "index.json"


def _ensure_dirs():
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


def _load_index() -> list[dict]:
    _ensure_dirs()
    if INDEX_FILE.exists():
        return json.loads(INDEX_FILE.read_text())
    return []


def _save_index(entries: list[dict]):
    _ensure_dirs()
    INDEX_FILE.write_text(json.dumps(entries, indent=2))


def _get_doc_path(doc_id: str) -> Path:
    return UPLOADS_DIR / doc_id


class SummarizeRequest(BaseModel):
    doc_id: str | None = Field(None, description="ID of uploaded document")
    content: str | None = Field(None, description="Raw text to summarize (alternative to doc_id)")


class AnalyzeRequest(BaseModel):
    doc_id: str | None = Field(None, description="ID of uploaded document")
    content: str | None = Field(None, description="Content to analyze (alternative to doc_id)")


class ReportRequest(BaseModel):
    doc_id: str | None = Field(None, description="ID of uploaded document")
    content: str | None = Field(None, description="Content to generate report from (alternative to doc_id)")


@app.get("/")
def root():
    return {"message": "UCI-LLM Document Analysis API", "docs": "/docs"}


@api.get("/documents")
def list_documents():
    """List all uploaded documents."""
    entries = _load_index()
    return {"documents": [{"id": e["id"], "filename": e["filename"], "type": e.get("type", "unknown")} for e in entries]}


@api.post("/upload")
async def upload(file: UploadFile = File(...)):
    """Upload a document (CSV, PDF, DOCX). Parses and stores it."""
    _ensure_dirs()
    fname = file.filename or "unknown"
    content = await file.read()

    try:
        parsed = parse_document(content, fname)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    doc_id = str(uuid.uuid4())
    doc_dir = _get_doc_path(doc_id)
    doc_dir.mkdir(parents=True, exist_ok=True)

    # Save original file
    (doc_dir / fname).write_bytes(content)

    # Save parsed result (exclude raw_df for JSON)
    stored = {"text": parsed["text"], "metadata": parsed["metadata"]}
    (doc_dir / "parsed.json").write_text(json.dumps(stored, default=str))

    # Update index
    entries = _load_index()
    entries.append({"id": doc_id, "filename": fname, "type": Path(fname).suffix.lower().lstrip(".")})
    _save_index(entries)

    return {"doc_id": doc_id, "filename": fname, "parsed_preview": parsed["text"][:500] + "..." if len(parsed["text"]) > 500 else parsed["text"]}


@api.post("/summarize")
async def summarize(req: SummarizeRequest):
    """Summarize a document by doc_id or provided content."""
    if req.doc_id:
        doc_dir = _get_doc_path(req.doc_id)
        if not doc_dir.exists():
            raise HTTPException(status_code=404, detail="Document not found")
        parsed_path = doc_dir / "parsed.json"
        if not parsed_path.exists():
            raise HTTPException(status_code=404, detail="Parsed document not found")
        data = json.loads(parsed_path.read_text())
        text = data["text"]
        doc_type = "document"
    elif req.content:
        text = req.content
        doc_type = "document"
    else:
        raise HTTPException(status_code=400, detail="Provide doc_id or content")

    chunks = chunk_text(text)
    if not chunks:
        return {"summary": "(Empty document)"}

    summaries = []
    for i, chunk in enumerate(chunks):
        msgs = get_summarize_prompt(chunk, doc_type)
        try:
            out = chat(msgs, max_tokens=1024)
            summaries.append(out)
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"LLM error: {e}")

    combined = "\n\n".join(summaries) if len(summaries) > 1 else (summaries[0] if summaries else "")
    return {"summary": combined}


@api.post("/analyze")
async def analyze(req: AnalyzeRequest):
    """Analyze a document (data science insights, trends, entities)."""
    if req.doc_id:
        doc_dir = _get_doc_path(req.doc_id)
        if not doc_dir.exists():
            raise HTTPException(status_code=404, detail="Document not found")
        parsed_path = doc_dir / "parsed.json"
        if not parsed_path.exists():
            raise HTTPException(status_code=404, detail="Parsed document not found")
        data = json.loads(parsed_path.read_text())
        text = data["text"]
        # Infer task from metadata
        meta = data.get("metadata", {})
        task = "csv" if "columns" in meta else ("pdf" if "page_count" in meta else "docx")
    elif req.content:
        text = req.content
        task = "general"
    else:
        raise HTTPException(status_code=400, detail="Provide doc_id or content")

    msgs = get_analysis_prompt(text, task=task)
    try:
        out = chat(msgs, max_tokens=2048)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"LLM error: {e}")

    return {"analysis": out}


@api.post("/report")
async def report(req: ReportRequest):
    """Generate a structured UCI report (Markdown) from uploaded document data."""
    if req.doc_id:
        doc_dir = _get_doc_path(req.doc_id)
        if not doc_dir.exists():
            raise HTTPException(status_code=404, detail="Document not found")
        parsed_path = doc_dir / "parsed.json"
        if not parsed_path.exists():
            raise HTTPException(status_code=404, detail="Parsed document not found")
        data = json.loads(parsed_path.read_text())
        text = data["text"]
        meta = data.get("metadata", {})
        task = "csv" if "columns" in meta else ("pdf" if "page_count" in meta else "docx")
    elif req.content:
        text = req.content
        task = "general"
    else:
        raise HTTPException(status_code=400, detail="Provide doc_id or content")

    chunks = chunk_text(text)
    if not chunks:
        raise HTTPException(status_code=400, detail="No content to generate report from")

    msgs = get_report_prompt(chunks[0] if len(chunks) == 1 else "\n\n".join(chunks[:3]), task=task)
    try:
        out = chat(msgs, max_tokens=4096)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"LLM error: {e}")

    return {"report": out, "format": "markdown"}


@api.get("/health")
def health():
    """Check if LLM server is reachable."""
    try:
        chat([{"role": "user", "content": "Hi"}], max_tokens=5)
        return {"status": "ok", "llm": "connected"}
    except Exception as e:
        return JSONResponse(status_code=503, content={"status": "error", "llm": str(e)})


app.include_router(api)
