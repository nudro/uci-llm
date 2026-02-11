"""CSV parser - schema, head rows, basic stats."""
from __future__ import annotations

import io
from pathlib import Path

import pandas as pd


def parse_csv(content: bytes | str | Path) -> dict:
    """
    Parse CSV and return structured text + metadata for LLM consumption.

    Returns:
        dict with keys: text, metadata (shape, dtypes, null_counts, head)
    """
    if isinstance(content, Path):
        content = content.read_bytes()
    if isinstance(content, bytes):
        content = content.decode("utf-8", errors="replace")

    df = pd.read_csv(io.StringIO(content))

    # Schema
    schema_lines = [
        f"Column: {col}, dtype: {dtype}"
        for col, dtype in zip(df.columns, df.dtypes)
    ]
    schema_text = "\n".join(schema_lines)

    # Shape
    shape_text = f"Rows: {len(df)}, Columns: {len(df.columns)}"

    # Null counts
    nulls = df.isnull().sum()
    null_lines = [f"  {col}: {n} nulls" for col, n in nulls.items() if n > 0]
    null_text = "\n".join(null_lines) if null_lines else "No null values"

    # Head rows (first 10)
    head_df = df.head(10)
    head_text = head_df.to_string(index=False)

    text = f"""CSV Data Summary
================

Schema:
{schema_text}

Shape: {shape_text}

Null values:
{null_text}

First 10 rows:
{head_text}
"""
    metadata = {
        "shape": list(df.shape),
        "columns": list(df.columns),
        "dtypes": {c: str(d) for c, d in df.dtypes.items()},
    }
    return {"text": text, "metadata": metadata, "raw_df": df}


def get_csv_for_analysis(df: pd.DataFrame, max_rows: int = 50) -> str:
    """Get CSV content as string for LLM analysis (schema + sample)."""
    schema = "\n".join(f"- {c}: {d}" for c, d in zip(df.columns, df.dtypes))
    sample = df.head(max_rows).to_string(index=False)
    return f"Schema:\n{schema}\n\nSample data:\n{sample}"
