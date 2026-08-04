"""
InsightED — Metadata Extraction Service
========================================

Component 2 of the InsightED pipeline.

Responsibility:
    Convert a list of raw classroom doubts into structured MetadataDoubt
    objects by calling Gemini Flash to infer language, subject, grade,
    and keywords for each doubt.

Usage:
    from services.metadata import extract_metadata
    results = await extract_metadata(raw_doubts)

Environment Variables:
    GEMINI_API_KEY  — Required. Your Google AI / Gemini API key.
    GEMINI_MODEL    — Optional. Model name (default: gemini-2.0-flash-lite).
    METADATA_BATCH  — Optional. Max doubts per Gemini call (default: 25).
"""

from __future__ import annotations

import json
import logging
import os
import re
from typing import Any, List

from google import genai
from google.genai import types

from models.schemas import MetadataDoubt, RawDoubt

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

logger = logging.getLogger("insighted.metadata")

_GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.0-flash-lite")
_BATCH_SIZE: int = int(os.getenv("METADATA_BATCH", "25"))
_MAX_RETRIES: int = 2

# ---------------------------------------------------------------------------
# Gemini client (lazy singleton)
# ---------------------------------------------------------------------------

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    """Return a cached Gemini client, creating one on first call."""
    global _client
    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY environment variable is not set. "
                "Please set it before calling the metadata extraction service."
            )
        _client = genai.Client(api_key=api_key)
    return _client


# ---------------------------------------------------------------------------
# Prompt
# ---------------------------------------------------------------------------

_SYSTEM_INSTRUCTION = (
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


def _build_user_prompt(doubts: List[RawDoubt]) -> str:
    """Build the user-turn message containing the doubts to process."""
    payload = [{"id": d.id, "text": d.text} for d in doubts]
    return (
        "Extract structured metadata for each of the following student "
        "doubts. Return a JSON array.\n\n"
        f"{json.dumps(payload, ensure_ascii=False)}"
    )


# ---------------------------------------------------------------------------
# Response parsing
# ---------------------------------------------------------------------------


def _strip_markdown_fences(text: str) -> str:
    """Remove ```json ... ``` wrappers if present."""
    text = text.strip()
    if text.startswith("```"):
        # Remove opening fence (with optional language tag)
        text = re.sub(r"^```\w*\s*\n?", "", text)
        # Remove closing fence
        text = re.sub(r"\n?```\s*$", "", text)
    return text.strip()


def _extract_json_array(text: str) -> str:
    """Extract the first JSON array from a string via bracket matching."""
    start = text.find("[")
    if start == -1:
        raise ValueError("No JSON array found in response")
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "[":
            depth += 1
        elif text[i] == "]":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    raise ValueError("Unbalanced JSON array in response")


def _parse_gemini_response(
    raw_text: str,
    original_doubts: List[RawDoubt],
) -> List[MetadataDoubt]:
    """
    Parse the raw Gemini text response into validated MetadataDoubt objects.

    Falls back to regex-based JSON array extraction when the response
    contains extra commentary outside the array.
    """
    cleaned = _strip_markdown_fences(raw_text)

    # First pass — try direct parse
    try:
        items: list[dict[str, Any]] = json.loads(cleaned)
    except json.JSONDecodeError:
        # Second pass — try extracting just the array
        try:
            array_str = _extract_json_array(cleaned)
            items = json.loads(array_str)
        except (ValueError, json.JSONDecodeError) as exc:
            logger.error("Failed to parse Gemini response: %s", exc)
            logger.debug("Raw response:\n%s", raw_text)
            raise ValueError(
                "Gemini returned an unparseable response for metadata "
                "extraction. Raw text has been logged."
            ) from exc

    if not isinstance(items, list):
        raise ValueError(
            f"Expected a JSON array from Gemini, got {type(items).__name__}"
        )

    # Build a lookup of original doubts for validation
    originals = {d.id: d for d in original_doubts}

    results: List[MetadataDoubt] = []
    for item in items:
        doubt_id = str(item.get("id", ""))

        # Ensure the original text is preserved verbatim
        if doubt_id in originals:
            item["text"] = originals[doubt_id].text

        # Coerce grade to int (Gemini sometimes returns a string)
        grade_raw = item.get("grade", 10)
        try:
            item["grade"] = int(grade_raw)
        except (ValueError, TypeError):
            item["grade"] = 10  # safe fallback

        # Ensure keywords is always a list of strings
        kw = item.get("keywords", [])
        if isinstance(kw, str):
            item["keywords"] = [k.strip() for k in kw.split(",") if k.strip()]
        elif not isinstance(kw, list):
            item["keywords"] = []

        results.append(MetadataDoubt(**item))

    return results


# ---------------------------------------------------------------------------
# Core service function
# ---------------------------------------------------------------------------


async def extract_metadata(
    doubts: List[RawDoubt],
) -> List[MetadataDoubt]:
    """
    Extract structured metadata for a list of raw classroom doubts.

    The doubts are batched (default 25 per call) to stay within Gemini
    context limits and to improve reliability.  Each batch is sent as a
    single prompt; the model returns a JSON array of MetadataDoubt items.

    Parameters
    ----------
    doubts : list[RawDoubt]
        The raw doubts produced by Component 1 (Input Parser).

    Returns
    -------
    list[MetadataDoubt]
        Structured metadata for every input doubt.

    Raises
    ------
    RuntimeError
        If the GEMINI_API_KEY environment variable is not set.
    ValueError
        If Gemini returns a response that cannot be parsed after retries.
    """
    if not doubts:
        return []

    client = _get_client()
    all_results: List[MetadataDoubt] = []

    # Process in batches
    for batch_start in range(0, len(doubts), _BATCH_SIZE):
        batch = doubts[batch_start : batch_start + _BATCH_SIZE]
        user_prompt = _build_user_prompt(batch)

        last_error: Exception | None = None

        for attempt in range(1, _MAX_RETRIES + 1):
            try:
                logger.info(
                    "Metadata extraction — batch %d–%d (attempt %d)",
                    batch_start + 1,
                    batch_start + len(batch),
                    attempt,
                )

                response = client.models.generate_content(
                    model=_GEMINI_MODEL,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=_SYSTEM_INSTRUCTION,
                        temperature=0.1,
                        max_output_tokens=4096,
                        response_mime_type="application/json",
                    ),
                )

                raw_text = response.text
                if not raw_text:
                    raise ValueError("Gemini returned an empty response")

                parsed = _parse_gemini_response(raw_text, batch)
                all_results.extend(parsed)
                break  # success — move to next batch

            except Exception as exc:
                last_error = exc
                logger.warning(
                    "Metadata extraction attempt %d failed: %s", attempt, exc
                )

        else:
            # All retries exhausted for this batch
            raise ValueError(
                f"Metadata extraction failed after {_MAX_RETRIES} attempts "
                f"for doubts {batch_start + 1}–{batch_start + len(batch)}. "
                f"Last error: {last_error}"
            )

    logger.info(
        "Metadata extraction complete — %d doubts processed", len(all_results)
    )
    return all_results
