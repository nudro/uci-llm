"""Document parsers for CSV, PDF, DOCX, XLSX, TXT, MD, JSON."""
from .csv_parser import get_csv_for_analysis, parse_csv
from .docx_parser import parse_docx
from .pdf_parser import parse_pdf
from .text_parser import parse_text
from .xlsx_parser import parse_xlsx


def parse_document(content: bytes, filename: str) -> dict:
    """
    Route to appropriate parser based on file extension.
    Returns dict with text, metadata, and optionally raw_df (CSV/XLSX only).
    """
    name = filename.lower()
    if name.endswith(".csv"):
        return parse_csv(content)
    if name.endswith(".xlsx") or name.endswith(".xls"):
        return parse_xlsx(content)
    if name.endswith(".pdf"):
        return parse_pdf(content)
    if name.endswith(".docx"):
        return parse_docx(content)
    if name.endswith((".txt", ".md", ".json")):
        return parse_text(content, name)
    raise ValueError(
        f"Unsupported format: {filename}. Supported: .csv, .xlsx, .pdf, .docx, .txt, .md, .json"
    )


def chunk_text(text: str, max_chars: int = 16000) -> list[str]:
    """
    Split text into chunks (~4K tokens, ~4 chars/token).
    Tries to break at paragraph/newline boundaries.
    """
    if len(text) <= max_chars:
        return [text] if text.strip() else []

    chunks = []
    start = 0
    while start < len(text):
        end = min(start + max_chars, len(text))
        if end < len(text):
            last_newline = text.rfind("\n", start, end + 1)
            if last_newline > start:
                end = last_newline + 1
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start = end
    return chunks
