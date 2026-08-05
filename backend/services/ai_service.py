from google import genai
from google.genai import types
from models.schemas import MetadataDoubt, EmbeddedDoubt

def generate_embeddings_for_doubts(doubts: list[MetadataDoubt]) -> list[EmbeddedDoubt]:
    if not doubts:
        return []

    client = genai.Client()
    embedded_doubts = []
    
    contents_to_embed = []
    for doubt in doubts:
        text_for_embedding = doubt.english_translation if doubt.english_translation else doubt.text
        raw_content = f"Subject: {doubt.subject}, Keywords: {', '.join(doubt.keywords)}. Doubt: {text_for_embedding}"
        contents_to_embed.append(f"task: search result | query: {raw_content}")
        
    chunk_size = 100 
    
    for i in range(0, len(doubts), chunk_size):
        chunk_doubts = doubts[i:i + chunk_size]
        chunk_contents = contents_to_embed[i:i + chunk_size]
        
        response = client.models.embed_content(
            model='gemini-embedding-2', 
            contents=chunk_contents,
            config=types.EmbedContentConfig(output_dimensionality=768)
        )
        
        if not response.embeddings or len(response.embeddings) == 0:
            raise ValueError(f"Gemini API returned no embeddings for chunk starting at index {i}")
            
        for j, emb in enumerate(response.embeddings):
            vector = emb.values
            if not vector:
                continue
                
            embedded_doubts.append(
                EmbeddedDoubt(
                    id=chunk_doubts[j].id,
                    text=chunk_doubts[j].text,
                    metadata=chunk_doubts[j],
                    embedding=vector
                )
            )
        
    return embedded_doubts
