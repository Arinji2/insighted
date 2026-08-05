import concurrent.futures
import logging
from google import genai
from google.genai import types
from models.schemas import MetadataDoubt, EmbeddedDoubt

logger = logging.getLogger("insightED.embeddings")
logging.basicConfig(level=logging.INFO)

def _embed_single_doubt(client, doubt: MetadataDoubt) -> EmbeddedDoubt | None:
    """Helper function to run in a separate thread for a single doubt."""
    text_for_embedding = doubt.english_translation if doubt.english_translation else doubt.text
    raw_content = f"Subject: {doubt.subject}, Keywords: {', '.join(doubt.keywords)}. Doubt: {text_for_embedding}"
    content_to_embed = f"task: search result | query: {raw_content}"
    
    try:
        response = client.models.embed_content(
            model='gemini-embedding-2', 
            contents=content_to_embed,
            config=types.EmbedContentConfig(
                output_dimensionality=768,
                task_type="RETRIEVAL_QUERY"
            )
        )
        
        if response.embeddings and len(response.embeddings) > 0:
            vector = response.embeddings[0].values
            if vector:
                return EmbeddedDoubt(
                    id=doubt.id,
                    text=doubt.text,
                    metadata=doubt,
                    embedding=vector
                )
    except Exception as e:
        logger.error(f"Error generating embedding for doubt {doubt.id}: {e}")
    
    return None

def generate_embeddings_for_doubts(doubts: list[MetadataDoubt]) -> list[EmbeddedDoubt]:
    if not doubts:
        return []

    client = genai.Client()
    embedded_doubts = []
    
    logger.info(f"🚀 Launching {len(doubts)} embedding requests in parallel...")
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as executor:
        future_to_doubt = {executor.submit(_embed_single_doubt, client, d): d for d in doubts}
        
        
        for future in concurrent.futures.as_completed(future_to_doubt):
            result = future.result()
            if result:
                embedded_doubts.append(result)
                
    logger.info(f"✅ Successfully generated {len(embedded_doubts)} embeddings in parallel.")
    return embedded_doubts
