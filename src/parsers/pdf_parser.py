"""PDF parser - raw text + table extraction."""
from __future__ import annotations

import tempfile
from pathlib import Path

import pdfplumber
from pypdf import PdfReader


def parse_pdf(content: bytes | Path) -> dict:
    """
    Parse PDF and return structured text + metadata.

    Uses pypdf for raw text and pdfplumber for tables.
    Returns:
        dict with keys: text, metadata (page_count, has_tables)
    """
    if isinstance(content, Path):
        content = content.read_bytes()

    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as f:
        f.write(content)
        temp_path = f.name

    try:
        reader = PdfReader(temp_path)
        page_count = len(reader.pages)

        text_parts = []
        tables_found = []

        with pdfplumber.open(temp_path) as pdf:
            for i, page in enumerate(pdf.pages):
                # Raw text
                raw_text = page.extract_text()
                if raw_text:
                    text_parts.append(f"--- Page {i + 1} ---\n{raw_text}")

                # Tables
                tables = page.extract_tables()
                if tables:
                    for t_idx, table in enumerate(tables):
                        if table:
                            tables_found.append((i + 1, t_idx + 1))
                            # Format as markdown-like
                            rows = [" | ".join(str(c) if c else "" for c in row) for row in table]
                            text_parts.append(f"\n[Table on Page {i + 1}]\n" + "\n".join(rows))

        text = "\n\n".join(text_parts) if text_parts else "(No extractable text)"

        metadata = {
            "page_count": page_count,
            "has_tables": len(tables_found) > 0,
            "table_locations": tables_found,
        }
        return {"text": text, "metadata": metadata}
    finally:
        Path(temp_path).unlink(missing_ok=True)
