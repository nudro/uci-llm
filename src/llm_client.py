"""OpenAI-compatible client for Nemotron (llama.cpp server)."""
from __future__ import annotations

import os
from typing import Any

from openai import OpenAI


def get_client(base_url: str | None = None, api_key: str = "EMPTY") -> OpenAI:
    """Create OpenAI client pointing at local llama.cpp server."""
    url = base_url or os.environ.get("NEMOTRON_API_URL", "http://localhost:30000/v1")
    return OpenAI(base_url=url, api_key=api_key)


def chat(
    messages: list[dict[str, str]],
    max_tokens: int = 4096,
    temperature: float = 0.7,
    stream: bool = False,
) -> str:
    """
    Send chat completion request to Nemotron.
    Returns the assistant message content.
    """
    client = get_client()
    resp = client.chat.completions.create(
        model="nemotron",
        messages=messages,
        max_tokens=max_tokens,
        temperature=temperature,
        stream=stream,
    )
    if stream:
        return "".join(
            c.content or ""
            for c in resp
            if hasattr(c, "choices") and c.choices and c.choices[0].delta
        )
    return resp.choices[0].message.content or ""
