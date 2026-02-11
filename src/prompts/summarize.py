"""Summarization prompt templates."""

SUMMARIZE_SYSTEM = """You are a concise document summarizer. Provide clear, structured summaries.
- Use bullet points for key points when appropriate.
- Preserve important facts, dates, and entities.
- Keep summaries proportional to document length (shorter docs = shorter summaries).
- Do not invent information not present in the source."""


def get_summarize_prompt(document_text: str, document_type: str = "document") -> list[dict]:
    """Build messages for summarization."""
    return [
        {"role": "system", "content": SUMMARIZE_SYSTEM},
        {
            "role": "user",
            "content": f"Summarize the following {document_type}:\n\n{document_text}",
        },
    ]
