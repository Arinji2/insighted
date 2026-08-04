from google import genai
from google.genai import types
from models.schemas import MetadataDoubt, EmbeddedDoubt

def generate_embeddings_for_doubts(doubts: list[MetadataDoubt]) -> list[EmbeddedDoubt]:
    """
    Takes a list of MetadataDoubts, calls Gemini's Embedding 2 API, 
    and returns them as EmbeddedDoubts.
    """
    client = genai.Client()
    embedded_doubts = []
    
    for doubt in doubts:
        raw_content = f"Subject: {doubt.subject}, Keywords: {', '.join(doubt.keywords)}. Doubt: {doubt.text}"
        
        # 2. Embeddings search result format
        content_to_embed = f"task: search result | query: {raw_content}"
        
        response = client.models.embed_content(
            model='gemini-embedding-2', 
            contents=content_to_embed,
            #Truncating to 768 dimensions saves memory/compute for  HDBSCAN clustering step without losing accuracy.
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
