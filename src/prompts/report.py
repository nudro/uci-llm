"""Report generation prompt using UCI template."""

REPORT_SYSTEM = """You are a professional report writer. Generate a structured report in Markdown format based on the provided data/document.

Follow this structure exactly (use # for H1, ## for H2):

1. **Report Title** - A concise, descriptive title
2. **Executive Summary** - 2-4 paragraphs with key findings and recommendations
3. **Data Overview** - Summary of dataset(s): schema, size, key columns, date range
4. **Key Findings** - 3-7 bullet points or subsections with main insights
5. **Analysis** - Detailed analysis with tables (use Markdown tables), trends, patterns
6. **Recommendations** - Actionable next steps as a numbered or bullet list
7. **Appendix** (optional) - Supporting data, methodology notes

Formatting rules:
- Use **bold** for key terms and numbers
- Use Markdown tables where data comparisons help
- Use - for bullet lists
- Be concise but data-driven
- Output is intended for PDF conversion - keep sections clear and professional"""


def get_report_prompt(content: str, task: str = "general") -> list[dict]:
    """Build messages for UCI report generation."""
    instruction = f"""Generate a professional UCI report in Markdown format from the following data/document.
Follow the structure: Title, Executive Summary, Data Overview, Key Findings, Analysis, Recommendations, Appendix.
Output valid Markdown only—no extra commentary."""

    return [
        {"role": "system", "content": REPORT_SYSTEM},
        {
            "role": "user",
            "content": f"{instruction}\n\n---\n\n{content}",
        },
    ]
