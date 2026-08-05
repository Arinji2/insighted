import json
import logging
import re
import concurrent.futures
from google import genai
from google.genai import types
from models.schemas import RawDoubt, MetadataDoubt

logger = logging.getLogger("insightED.metadata")
logging.basicConfig(level=logging.INFO)

SYSTEM_INSTRUCTION = (
    "You are a metadata extraction assistant for an Indian classroom "
    "intelligence platform called InsightED.\n\n"
    "Your ONLY job is to read each student doubt and return structured "
    "metadata. Do NOT answer the doubt. Do NOT explain the concept.\n\n"
    "For every doubt you must determine:\n"
    "  • language  — the language the doubt is written in.\n"
    "  • subject   — the academic subject.\n"
    "  • grade     — the most likely NCERT grade level (1–12) as an integer.\n"
    "  • keywords  — 2 to 5 short, specific topic keywords relevant to the doubt.\n"
    "  • english_translation — an accurate English translation and conceptual normalization.\n\n"
    "Rules:\n"
    "  1. Return ONLY a JSON array matching the schema.\n"
    "  2. Preserve the original id and text from the input verbatim.\n"
    "  3. grade must be an integer between 1 and 12.\n"
    "  4. keywords must be a JSON array of strings.\n"
)

def _process_chunk(client, chunk, chunk_idx, total_chunks, originals):
    """Helper function to process a single chunk in a thread."""
    payload = [{"id": d.id, "text": d.text} for d in chunk]
    logger.info(f"🚀 Thread started for Chunk {chunk_idx}/{total_chunks} ({len(chunk)} doubts)...")

    user_prompt = (
        "Extract structured metadata and English translation for each of the following student doubts. "
        "Return a JSON array.\n\n"
        f"{json.dumps(payload, ensure_ascii=False)}"
    )

    chunk_results = []
    try:
        response = client.models.generate_content(
            model='gemini-flash-latest',
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.1,
                max_output_tokens=8192,
                response_mime_type="application/json",
                response_schema=list[MetadataDoubt], 
            ),
        )

        raw_text = response.text
        if raw_text:
            items = _parse_response(raw_text)
            for item in items:
                doubt_id = str(item.get("id", ""))
                original = originals.get(doubt_id)
                if original:
                    item["text"] = original.text
                    item["student_id"] = original.student_id or item.get("student_id", f"Student_{doubt_id}")
                
                try:
                    item["grade"] = int(item.get("grade", 12))
                except (ValueError, TypeError):
                    item["grade"] = 12

                chunk_results.append(MetadataDoubt(**item))
            logger.info(f"✅ Chunk {chunk_idx} completed successfully.")
        else:
            logger.error(f"❌ Chunk {chunk_idx}: Returned empty text!")
            
    except Exception as e:
        logger.error(f"🔥 Error in Chunk {chunk_idx}: {str(e)}")
        
    return chunk_results

def extract_metadata(doubts: list[RawDoubt]) -> list[MetadataDoubt]:
    if not doubts:
        return []

    total_doubts = len(doubts)
    chunk_size = 15
    total_chunks = (total_doubts + chunk_size - 1) // chunk_size

    logger.info(f"🔍 Starting PARALLEL metadata extraction for {total_doubts} doubts across {total_chunks} chunk(s).")

    client = genai.Client()
    originals = {str(d.id): d for d in doubts}
    results = []
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        futures = []
        for chunk_idx, i in enumerate(range(0, total_doubts, chunk_size), start=1):
            chunk = doubts[i:i + chunk_size]
            futures.append(executor.submit(_process_chunk, client, chunk, chunk_idx, total_chunks, originals))
            
        for future in concurrent.futures.as_completed(futures):
            results.extend(future.result())

    logger.info(f"🎉 Parallel metadata extraction completed! {len(results)}/{total_doubts} doubts processed.")
    return results

def _parse_response(raw_text: str) -> list[dict]:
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
        logger.warning(f"⚠️ Direct json.loads failed. Attempting array extraction...")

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
                extracted_str = cleaned[start : i + 1]
                return json.loads(extracted_str)

    raise ValueError("Failed to parse Gemini response as a JSON array")
