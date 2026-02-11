"""XLSX parser - uses pandas read_excel, same output format as CSV."""
from __future__ import annotations

import io
from pathlib import Path

import pandas as pd


def parse_xlsx(content: bytes | Path) -> dict:
    """Parse XLSX and return same structure as parse_csv."""
    if isinstance(content, Path):
        content = content.read_bytes()
    df = pd.read_excel(io.BytesIO(content), engine="openpyxl")

    schema_lines = [
        f"Column: {col}, dtype: {dtype}"
        for col, dtype in zip(df.columns, df.dtypes)
    ]
    schema_text = "\n".join(schema_lines)
    shape_text = f"Rows: {len(df)}, Columns: {len(df.columns)}"
    nulls = df.isnull().sum()
    null_lines = [f"  {col}: {n} nulls" for col, n in nulls.items() if n > 0]
    null_text = "\n".join(null_lines) if null_lines else "No null values"
    head_text = df.head(10).to_string(index=False)

    text = f"""XLSX Data Summary
==================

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
