import json
import re
from google import genai
from google.genai import types
from models.schemas import GroundedCluster, Insight

SYSTEM_INSTRUCTION = (
    "You are a prerequisite tracing engine for an Indian classroom "
    "intelligence platform called InsightED.\n\n"
    "You receive semantic clusters of student doubts that have already been "
    "grounded against the NCERT curriculum. Your job is to perform ROOT CAUSE "
    "ANALYSIS on each cluster.\n\n"
    "For every cluster you must determine:\n"
    "  1. title — a short descriptive title for the misconception cluster.\n"
    "  2. misconception — what students collectively misunderstand.\n"
    "  3. root_cause_prerequisite — the MOST IMPORTANT output. Trace whether "
    "the current misconception actually stems from a foundational gap in an "
    "EARLIER grade. Format as 'Grade N: Topic Name' "
    "(e.g. 'Grade 10: Algebraic Polynomial Factorization'). "
    "If the misconception is genuinely at the current grade level and has no "
    "prerequisite gap, set this to null.\n"
    "  4. explanation — why this misconception exists, referencing the "
    "prerequisite gap if one was found.\n"
    "  5. confidence — a float between 0.0 and 1.0 indicating your certainty.\n"
    "  6. diagnostic_questions — 2 to 4 questions a teacher can ask to verify "
    "whether students have the prerequisite gap.\n"
    "  7. revision_plan — 2 to 4 actionable steps the teacher can take, "
    "starting from the prerequisite topic if applicable.\n\n"
    "Rules:\n"
    "  1. Return ONLY a JSON array — no markdown fences, no commentary.\n"
    "  2. Each element must have exactly the keys: cluster_id, title, "
    "misconception, root_cause_prerequisite, explanation, confidence, "
    "diagnostic_questions, revision_plan.\n"
    "  3. Use your knowledge of the full NCERT curriculum (Grades 1–12) "
    "to trace prerequisites across grades.\n"
    "  4. diagnostic_questions should test the PREREQUISITE, not the "
    "current topic.\n"
    "  5. confidence must be a float between 0.0 and 1.0.\n"
)


def trace_prerequisites(grounded_clusters: list[GroundedCluster]) -> list[Insight]:
    """
    Takes a list of GroundedClusters, calls Gemini Flash to perform
    root cause analysis and prerequisite tracing, and returns
    Insights with root_cause_prerequisite filled in.
    """
    if not grounded_clusters:
        return []

    client = genai.Client()

    # Build the prompt payload from grounded clusters
    payload = []
    for gc in grounded_clusters:
        cluster_data = {
            "cluster_id": gc.cluster.id,
            "doubts": [d.text for d in gc.cluster.doubts],
            "matched_concepts": [
                {
                    "chapter": c.chapter,
                    "title": c.title,
                    "description": c.description,
                    "keywords": c.keywords,
                    "misconceptions": c.misconceptions
                }
                for c in gc.concepts
            ]
        }
        payload.append(cluster_data)

    user_prompt = (
        "Analyze the following grounded clusters of student doubts. "
        "For each cluster, identify the misconception and trace whether "
        "it stems from a prerequisite gap in an earlier NCERT grade. "
        "Return a JSON array.\n\n"
        f"{json.dumps(payload, ensure_ascii=False)}"
    )

    response = client.models.generate_content(
        model='gemini-3.6-flash',
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.2,
            max_output_tokens=8192,
            # Force structured JSON output from Gemini
            response_mime_type="application/json",
        ),
    )

    raw_text = response.text
    if not raw_text:
        raise ValueError("Gemini returned an empty response for prerequisite tracing")

    items = _parse_response(raw_text)

    results = []
    for item in items:
        # Coerce confidence to float
        try:
            item["confidence"] = float(item.get("confidence", 0.5))
        except (ValueError, TypeError):
            item["confidence"] = 0.5

        # Ensure list fields are always lists
        if not isinstance(item.get("diagnostic_questions"), list):
            item["diagnostic_questions"] = []
        if not isinstance(item.get("revision_plan"), list):
            item["revision_plan"] = []

        # root_cause_prerequisite can be null/None — that's valid
        if item.get("root_cause_prerequisite") == "null":
            item["root_cause_prerequisite"] = None

        results.append(Insight(**item))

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
