import os
import json
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONCEPTS_FILE = os.path.join(BASE_DIR, "knowledge", "concepts.json")
BACKUP_FILE = os.path.join(BASE_DIR, "knowledge", "concepts.backup.json")

load_dotenv(os.path.join(BASE_DIR, ".env"))

def build_concept_text(concept: dict) -> str:
    """
    Combines the JSON fields into a single rich text string 
    that accurately represents the concept for the embedding model.
    """
    chapter = concept.get("chapter", "")
    desc = concept.get("description", "")
    keywords = ", ".join(concept.get("keywords", []))
    misconceptions = " ".join(concept.get("misconceptions", []))
    
    return f"Chapter: {chapter}. Description: {desc}. Keywords: {keywords}. Common Misconceptions: {misconceptions}."

def main():
    print("📚 Starting NCERT Knowledge Embedding Script...")

    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Error: GEMINI_API_KEY is missing!")
        return

    if not os.path.exists(CONCEPTS_FILE):
        print(f"❌ Error: Cannot find {CONCEPTS_FILE}")
        return

    with open(CONCEPTS_FILE, "r", encoding="utf-8") as f:
        concepts = json.load(f)

    print(f"Total concepts loaded: {len(concepts)}")

    with open(BACKUP_FILE, "w", encoding="utf-8") as f:
        json.dump(concepts, f, indent=2)
    print("✅ Backup created at knowledge/concepts.backup.json")

    client = genai.Client()
    updated_count = 0
    skipped_count = 0

    try:
        
        for i, concept in enumerate(concepts):
            concept_id = concept.get("id", f"UNKNOWN_{i}")
            
        
            if concept.get("embedding") and len(concept["embedding"]) > 0:
                skipped_count += 1
                continue
                
            print(f"⏳ Embedding [{i+1}/{len(concepts)}]: {concept_id}...")
            
            text_to_embed = build_concept_text(concept)
            
            
            response = client.models.embed_content(
                model='gemini-embedding-2', 
                contents=text_to_embed,
                config=types.EmbedContentConfig(
                    output_dimensionality=768,
                    
                    task_type="RETRIEVAL_DOCUMENT" 
                )
            )
            
            if response.embeddings and len(response.embeddings) > 0:
                concept["embedding"] = response.embeddings[0].values
                updated_count += 1
            else:
                print(f"⚠️ Warning: No embedding returned for {concept_id}")

            
            time.sleep(0.5)

    except KeyboardInterrupt:
        print("\n🛑 Script interrupted by user! Saving progress...")
    except Exception as e:
        print(f"\n❌ Error occurred during embedding: {e}")
        print("Saving progress before exiting...")

    
    with open(CONCEPTS_FILE, "w", encoding="utf-8") as f:
        json.dump(concepts, f, indent=2)

    print("\n🎉 DONE!")
    print(f"📊 Summary: {updated_count} embedded, {skipped_count} skipped (already had embeddings).")
    print(f"💾 Saved to {CONCEPTS_FILE}")

if __name__ == "__main__":
    main()
