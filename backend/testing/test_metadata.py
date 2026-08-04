# This is a direct test of the extract_metadata function
# python -m testing.test_metadata

import os
from models.schemas import RawDoubt
from services.metadata import extract_metadata
from dotenv import load_dotenv


load_dotenv()

# --- 1. SET YOUR API KEY HERE (or load from environment) ---
if not os.getenv("GEMINI_API_KEY"):
    os.environ["GEMINI_API_KEY"] = "YOUR_GEMINI_API_KEY_HERE"

print("API Key loaded:", "Yes" if os.getenv("GEMINI_API_KEY") else "No")


def main():
    print("[START] Starting direct test of extract_metadata...\n")

    # --- 2. CREATE DUMMY DATA ---
    mock_doubts = [
        RawDoubt(
            id="test-1",
            text="Why is 0/0 an indeterminate form and not just 0 or 1?"
        ),
        RawDoubt(
            id="test-2",
            text="Can direct substitution be used if x approaches 2 in (x^2-4)/(x-2)?"
        ),
        RawDoubt(
            id="test-3",
            text="Mujhe samajh nahi aa raha ki Newton ka third law kaise kaam karta hai"
        ),
        RawDoubt(
            id="test-4",
            text="Pranam Teacher, why is the value of cosec^-1(cosec(2pi/3)) not equal to 2pi/3? Since they are inverse functions, shouldn't they cancel directly? The principal range restriction is confusing me."
        )

    ]

    # --- 3. RUN THE SERVICE FUNCTION DIRECTLY ---
    try:
        print(f"Sending {len(mock_doubts)} doubts to Gemini API...")
        results = extract_metadata(mock_doubts)

        print("\n[OK] SUCCESS! Metadata extracted successfully.\n")

        # --- 4. INSPECT RESULTS ---
        for doubt in results:
            print(f"-- ID: {doubt.id}")
            print(f"   Text: '{doubt.text}'")
            print(f"   Language: {doubt.language}")
            print(f"   Subject: {doubt.subject}")
            print(f"   Grade: {doubt.grade}")
            print(f"   Keywords: {doubt.keywords}")
            print("-" * 50)

    except Exception as e:
        print(f"\n[FAIL] Error occurred:\n{e}")


if __name__ == "__main__":
    main()
