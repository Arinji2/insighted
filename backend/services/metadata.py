import json
import re
from google import genai
from google.genai import types
from models.schemas import RawDoubt, MetadataDoubt

SYSTEM_INSTRUCTION = (
    "You are a metadata extraction assistant for an Indian classroom "
    "intelligence platform called InsightED.\n\n"
    "Your ONLY job is to read each student doubt and return structured "
    "metadata. Do NOT answer the doubt. Do NOT explain the concept.\n\n"
    "For every doubt you must determine:\n"
    "  • language  — the language the doubt is written in "
    "(e.g. English, Hindi, Hinglish).\n"
    "  • subject   — the academic subject "
    "(e.g. Mathematics, Physics, Chemistry, Biology, Computer Science).\n"
    "  • grade     — the most likely NCERT grade level (1–12) as an integer.\n"
    "  • keywords  — 2 to 5 short, specific topic keywords relevant to "
    "the doubt (e.g. ['limit', 'substitution', 'indeterminate form']).\n\n"
    "Rules:\n"
    "  1. Return ONLY a JSON array — no markdown fences, no commentary.\n"
    "  2. Each element must have exactly the keys: "
    "id, text, language, subject, grade, keywords.\n"
    "  3. Preserve the original id and text from the input verbatim.\n"
    "  4. If a doubt is ambiguous, make your best educated guess; "
    "never leave a field empty.\n"
    "  5. grade must be an integer between 1 and 12.\n"
    "  6. keywords must be a JSON array of strings.\n"
)


def extract_metadata(doubts: list[RawDoubt]) -> list[MetadataDoubt]:
    """
    Takes a list of RawDoubts, calls Gemini Flash to infer
    language, subject, grade, and keywords for each doubt,
    and returns them as MetadataDoubts.
    """
    if not doubts:
        return []

    client = genai.Client()


    payload = [{"id": d.id, "text": d.text} for d in doubts]
    user_prompt = (
        "Extract structured metadata for each of the following student "
        "doubts. Return a JSON array.\n\n"
        f"{json.dumps(payload, ensure_ascii=False)}"
    )

    response = client.models.generate_content(
        model='gemini-2.0-flash-lite',
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.1,
            max_output_tokens=4096,
            response_mime_type="application/json",
        ),
    )

    raw_text = response.text
    if not raw_text:
        raise ValueError("Gemini returned an empty response for metadata extraction")

    items = _parse_response(raw_text)

    
    originals = {d.id: d for d in doubts}
    results = []

    for item in items:
        doubt_id = str(item.get("id", ""))

       
        if doubt_id in originals:
            item["text"] = originals[doubt_id].text

       
        try:
            item["grade"] = int(item.get("grade", 10))
        except (ValueError, TypeError):
            item["grade"] = 10

      
        kw = item.get("keywords", [])
        if isinstance(kw, str):
            item["keywords"] = [k.strip() for k in kw.split(",") if k.strip()]
        elif not isinstance(kw, list):
            item["keywords"] = []

        results.append(MetadataDoubt(**item))

    return results


def _parse_response(raw_text: str) -> list[dict]:
    """
    Parses the raw Gemini text response into a list of dicts.
    Handles markdown fences and extracts the JSON array.
    """
    cleaned = raw_text.strip()

    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```\w*\s*\n?", "", cleaned)
        cleaned = re.sub(r"\n?```\s*$", "", cleaned)
        cleaned = cleaned.strip()

    
    try:
        items = json.loads(cleaned)
        if isinstance(items, list):
            return items
    except json.JSONDecodeError:
        pass

    start = cleaned.find("[")
    if start == -1:
        raise ValueError("No JSON array found in Gemini response")

    depth = 0
    for i in range(start, len(cleaned)):
        if cleaned[i] == "[":
            depth += 1
        elif cleaned[i] == "]":
            depth -= 1
            if depth == 0:
                return json.loads(cleaned[start : i + 1])

    raise ValueError("Failed to parse Gemini response as a JSON array")
