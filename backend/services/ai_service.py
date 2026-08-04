from google import genai
from google.genai import types
from models.schemas import MetadataDoubt, EmbeddedDoubt

def generate_embeddings_for_doubts(doubts: list[MetadataDoubt]) -> list[EmbeddedDoubt]:
    client = genai.Client()
    embedded_doubts = []
    
    for doubt in doubts:
        text_for_embedding = doubt.english_translation if doubt.english_translation else doubt.text
        raw_content = f"Subject: {doubt.subject}, Keywords: {', '.join(doubt.keywords)}. Doubt: {text_for_embedding}"
        
        content_to_embed = f"task: search result | query: {raw_content}"
        
        response = client.models.embed_content(
            model='gemini-embedding-2', 
            contents=content_to_embed,
            config=types.EmbedContentConfig(output_dimensionality=768)
        )
        
        if response.embeddings is None or len(response.embeddings) == 0:
            raise ValueError(f"Gemini API returned no embeddings for doubt {doubt.id}")
            
        vector = response.embeddings[0].values
        if vector is None:
            raise ValueError(f"Gemini API returned an empty vector for doubt {doubt.id}")
        
        embedded_doubts.append(
            EmbeddedDoubt(
                id=doubt.id,
                text=doubt.text,
                metadata=doubt,
                embedding=vector
            )
        )
        
    return embedded_doubts
