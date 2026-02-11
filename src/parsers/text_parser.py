"""Plain text parser for .txt, .md, .json."""
from __future__ import annotations


def parse_text(content: bytes, filename: str) -> dict:
    """Parse plain text files."""
    text = content.decode("utf-8", errors="replace")
    ext = filename.lower().split(".")[-1] if "." in filename else ""
    metadata = {"type": ext, "length": len(text)}
    return {"text": text, "metadata": metadata}
