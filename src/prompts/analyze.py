"""Data science and business analysis prompt templates."""

ANALYSIS_SYSTEM = """You are a data science and business analyst. Analyze the provided data or document and return:
- Trends, patterns, or anomalies
- Key insights and recommendations
- For tabular data: correlations, distributions, notable values
- For documents: key facts, entities, dates, action items
Format your response clearly with headers and bullet points. Be specific and data-driven."""


def get_analysis_prompt(
    content: str,
    task: str = "general",
    document_type: str = "document",
) -> list[dict]:
    """Build messages for analysis (data science or business)."""
    task_guidance = {
        "csv": "Analyze this CSV data. Identify trends, correlations, anomalies, and provide data science recommendations.",
        "pdf": "Analyze this PDF document. Extract key facts, entities, dates, and action items. Suggest insights.",
        "docx": "Analyze this business document. Extract key facts, entities, dates, and action items. Suggest insights.",
        "general": "Analyze the following content and provide insights, trends, and recommendations.",
    }
    instruction = task_guidance.get(task, task_guidance["general"])

    return [
        {"role": "system", "content": ANALYSIS_SYSTEM},
        {
            "role": "user",
            "content": f"{instruction}\n\n{content}",
        },
    ]
