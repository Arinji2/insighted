import json
import re
import concurrent.futures
from google.genai import types
from models.schemas import GroundedCluster, Insight, RemedialWorksheet
from services.ai_service import execute_with_fallback, MODEL_FLASH

def safe_json_loads(raw_text: str):
    """Strips markdown fences and automatically escapes rogue LaTeX backslashes to prevent JSON decode errors."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```\w*\s*\n?", "", cleaned)
        cleaned = re.sub(r"\n?```\s*$", "", cleaned)
        cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        fixed = re.sub(r'\\(?![/"bfnrtu\\])', r'\\\\', cleaned)
        return json.loads(fixed)


def generate_single_insight(gc: GroundedCluster) -> Insight:
    """Helper function to generate insight for a SINGLE cluster using rotation + backoff."""
    cluster_id = gc.cluster.id
    doubts_text = "\n".join([f"- [Student: {d.metadata.student_id or d.id}] {d.text} (Translated: {d.metadata.english_translation})" for d in gc.cluster.doubts])
    
    concepts_text = ""
    for c in gc.concepts:
        concepts_text += f"\nChapter: {c.chapter} | Concept: {c.title}\n"
        concepts_text += f"Description: {c.description}\n"
        concepts_text += f"Known Misconceptions: {', '.join(c.misconceptions)}\n"

    prompt = f"""
    --- CLUSTER ID: {cluster_id} ---
    STUDENT DOUBTS:
    {doubts_text}
    
    NCERT CONCEPTS FOR GROUNDING:
    {concepts_text if concepts_text.strip() else "No direct concepts retrieved."}
    """

    system_instruction = """
    You are an expert pedagogy assistant for a teacher. Analyze this single cluster of student doubts in the context of the provided NCERT curriculum concepts.
    
    IMPORTANT: You MUST properly escape all backslashes in your JSON strings (e.g. use \\\\lim instead of \\lim).
    
    TASK: Return a JSON object exactly matching this schema:
    - cluster_id: The exact ID string provided for the cluster.
    - title: A short 3-5 word summary of the issue.
    - misconception: The core misunderstanding the students are facing.
    - explanation: How a teacher should explain this concept to clear the doubt.
    - confidence: A float between 0.0 and 1.0 representing how confident you are in this analysis.
    - diagnostic_questions: Array of 2-3 short questions the teacher can ask the class to test if they still have this misconception.
    - revision_plan: Array of 2-3 actionable steps for the teacher to revise this topic.
    """
    
    def _call(client):
        return client.models.generate_content(
            model=MODEL_FLASH,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.3 
            )
        )

    response = execute_with_fallback(_call)

    if not response.text:
        raise ValueError(f"Gemini returned an empty response for cluster {cluster_id}")

    parsed = safe_json_loads(response.text)
    return Insight(**parsed)

def generate_insights(grounded_clusters: list[GroundedCluster]) -> list[Insight]:
    if not grounded_clusters:
        return []

    insights = []
    
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        future_to_cluster = {executor.submit(generate_single_insight, gc): gc for gc in grounded_clusters}
        
        for future in concurrent.futures.as_completed(future_to_cluster):
            try:
                insights.append(future.result())
            except Exception as e:
                print(f"Failed to process insight: {e}")
                pass

    return insights

def generate_worksheet(insight: Insight) -> RemedialWorksheet:
    """FEATURE 1: Zero-Click Remedial Worksheet Generation."""
    prompt = f"""
    You are an expert NCERT Mathematics master teacher. Create a targeted, 5-question remedial practice worksheet and complete step-by-step solution key to help students fix a specific misconception.

    TOPIC: {insight.title}
    CORE MISCONCEPTION: {insight.misconception}
    EXPLANATION: {insight.explanation}

    IMPORTANT: You MUST properly escape all backslashes in your JSON strings (e.g. use \\\\lim instead of \\lim).

    TASK:
    Generate a JSON object conforming strictly to the RemedialWorksheet schema:
    - cluster_id: "{insight.cluster_id}"
    - topic: "{insight.title}"
    - misconception: "{insight.misconception}"
    - questions: Exactly 5 clear, targeted practice questions (use standard LaTeX math notation).
    - answers: Exactly 5 detailed step-by-step answer explanations corresponding to each question.
    """

    def _call(client):
        return client.models.generate_content(
            model=MODEL_FLASH,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RemedialWorksheet,
                temperature=0.2
            )
        )

    response = execute_with_fallback(_call)

    if not response.text:
        raise ValueError("Gemini returned an empty response for worksheet generation")
    
    
    parsed = safe_json_loads(response.text)
    return RemedialWorksheet(**parsed)
