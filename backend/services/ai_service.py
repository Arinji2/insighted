import os
import time
import random
import logging
from dotenv import load_dotenv
from google import genai
from google.genai import types
from models.schemas import MetadataDoubt, EmbeddedDoubt

load_dotenv()

logger = logging.getLogger("insightED.llm")
logging.basicConfig(level=logging.INFO)

KEYS_ENV = os.getenv("GEMINI_API_KEYS") or os.getenv("GEMINI_API_KEY", "")
API_KEYS = [k.strip() for k in KEYS_ENV.split(",") if k.strip()]

MODEL_FLASH = os.getenv("GEMINI_FLASH_MODEL", "gemini-1.5-flash")
MODEL_EMBEDDING = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-2")

def execute_with_fallback(call_fn, max_retries=5):
    """
    Executes an LLM API call. If a rate limit (429) or quota error occurs, 
    it rotates the API key (if multiple are provided) and applies exponential backoff.
    """
    if not API_KEYS:
        logger.warning("No GEMINI_API_KEYS found. Falling back to default SDK behavior...")
        client = genai.Client()
        return call_fn(client)
        
    last_err: Exception | None = None
    for attempt in range(max_retries):
        key = random.choice(API_KEYS)
        client = genai.Client(api_key=key)
        try:
            return call_fn(client)
        except Exception as e:
            last_err = e
            err_str = str(e).lower()
            if "429" in err_str or "quota" in err_str or "exhausted" in err_str or "503" in err_str:
                sleep_time = (attempt + 1) * 2.0
                logger.warning(f"Rate limit/Quota hit (Attempt {attempt+1}/{max_retries}). Retrying in {sleep_time}s...")
                time.sleep(sleep_time)
                continue
            else:
                raise e

    logger.error("Max retries exceeded for LLM call.")
    if last_err is not None:
        raise last_err
    raise RuntimeError("Max retries exceeded for LLM call.")


def generate_embeddings_for_doubts(doubts: list[MetadataDoubt]) -> list[EmbeddedDoubt]:
    if not doubts:
        return []

    embedded_doubts = []
    logger.info(f"🚀 Generating embeddings for {len(doubts)} doubts using Batch mode...")
    
    contents_to_embed = []
    for d in doubts:
        text_for_embedding = d.english_translation if d.english_translation else d.text
        raw_content = f"Subject: {d.subject}, Keywords: {', '.join(d.keywords)}. Doubt: {text_for_embedding}"
        formatted_query = f"task: search result | query: {raw_content}"
        
        contents_to_embed.append(
            types.Content(parts=[types.Part.from_text(text=formatted_query)])
        )
    
    chunk_size = 100
    for i in range(0, len(contents_to_embed), chunk_size):
        chunk = contents_to_embed[i:i + chunk_size]
        chunk_doubts = doubts[i:i + chunk_size]
        
        def _embed_call(client):
            return client.models.embed_content(
                model=MODEL_EMBEDDING, 
                contents=chunk,
                config=types.EmbedContentConfig(
                    output_dimensionality=768
                )
            )
            
        try:
            response = execute_with_fallback(_embed_call)
            if response and response.embeddings:
                for doubt, embedding_obj in zip(chunk_doubts, response.embeddings):
                    if embedding_obj.values:
                        embedded_doubts.append(
                            EmbeddedDoubt(
                                id=doubt.id,
                                text=doubt.text,
                                metadata=doubt,
                                embedding=embedding_obj.values
                            )
                        )
        except Exception as e:
            logger.error(f"Error generating embeddings for batch {i}: {e}")
            
    logger.info(f"✅ Successfully generated {len(embedded_doubts)} embeddings.")
    return embedded_doubts
