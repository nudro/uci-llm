"""DOCX parser - text + headings, tables."""
from __future__ import annotations

import io
from pathlib import Path

from docx import Document


def parse_docx(content: bytes | Path) -> dict:
    """
    Parse DOCX and return structured text + metadata.

    Returns:
        dict with keys: text, metadata (paragraph_count, table_count, headings)
    """
    if isinstance(content, Path):
        doc = Document(content)
    elif isinstance(content, bytes):
        doc = Document(io.BytesIO(content))
    else:
        raise ValueError("content must be bytes or Path")

    text_parts = []
    headings = []

    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            continue
        style = para.style.name if para.style else ""
        if "Heading" in style or "Title" in style:
            headings.append(text)
            text_parts.append(f"\n## {text}\n")
        else:
            text_parts.append(text)

    for table in doc.tables:
        rows = []
        for row in table.rows:
            cells = [str(cell.text).strip() for cell in row.cells]
            rows.append(" | ".join(cells))
        text_parts.append("\n[Table]\n" + "\n".join(rows))

    text = "\n".join(text_parts).strip()

    metadata = {
        "paragraph_count": len([p for p in doc.paragraphs if p.text.strip()]),
        "table_count": len(doc.tables),
        "headings": headings,
    }
    return {"text": text, "metadata": metadata}
