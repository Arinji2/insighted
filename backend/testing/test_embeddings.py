# This is a direct test of the generate_embeddings_for_doubts function
# python3 -m testing.test_embeddings

import os
from models.schemas import MetadataDoubt
from services.ai_service import generate_embeddings_for_doubts
from dotenv import load_dotenv


load_dotenv()

# --- 1. SET YOUR API KEY HERE (or load from environment) ---
if not os.getenv("GEMINI_API_KEY"):
    os.environ["GEMINI_API_KEY"] = "YOUR_GEMINI_API_KEY_HERE"

print(os.getenv("GEMINI_API_KEY"))


def main():
    print("🚀 Starting direct test of generate_embeddings_for_doubts...\n")

    # --- 2. CREATE DUMMY DATA ---
    mock_doubts = [
        MetadataDoubt(
            id="test-1",
            text="Why is 0/0 an indeterminate form and not just 0 or 1?",
            language="English",
            subject="Mathematics",
            grade=12,
            keywords=["limit", "division by zero", "indeterminate form"]
        ),
        MetadataDoubt(
            id="test-2",
            text="Can direct substitution be used if x approaches 2 in (x^2-4)/(x-2)?",
            language="English",
            subject="Mathematics",
            grade=12,
            keywords=["substitution", "limit", "continuity"]
        )
    ]

    # --- 3. RUN THE SERVICE FUNCTION DIRECTLY ---
    try:
        print(f"Sending {len(mock_doubts)} doubts to Gemini API...")
        results = generate_embeddings_for_doubts(mock_doubts)
        
        print("\n✅ SUCCESS! Embeddings generated successfully.\n")
        
        # --- 4. INSPECT RESULTS ---
        for doubt in results:
            print(f"┌─ ID: {doubt.id}")
            print(f"├─ Text: '{doubt.text}'")
            print(f"├─ Dimensions: {len(doubt.embedding)} numbers")
            print(f"└─ Vector Sample (first 5 values): {doubt.embedding[:5]}")
            print("-" * 50)

    except Exception as e:
        print(f"\n❌ FAILED! Error occurred:\n{e}")


if __name__ == "__main__":
    main()
