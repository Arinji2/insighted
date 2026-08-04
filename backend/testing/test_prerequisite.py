# This is a direct test of the trace_prerequisites function
# python -m testing.test_prerequisite

import os
from models.schemas import (
    MetadataDoubt, EmbeddedDoubt, Cluster,
    Concept, GroundedCluster
)
from services.prerequisite import trace_prerequisites
from dotenv import load_dotenv


load_dotenv()

# --- 1. SET YOUR API KEY HERE (or load from environment) ---
if not os.getenv("GEMINI_API_KEY"):
    os.environ["GEMINI_API_KEY"] = "YOUR_GEMINI_API_KEY_HERE"

print("API Key loaded:", "Yes" if os.getenv("GEMINI_API_KEY") else "No")


def main():
    print("[START] Starting direct test of trace_prerequisites...\n")

    # --- 2. CREATE DUMMY DATA ---
    # Build two grounded clusters to test prerequisite tracing

    # Cluster 1: Limits — root cause should trace to Grade 10 factorization
    doubt_1a = EmbeddedDoubt(
        id="d-1",
        text="Why is 0/0 an indeterminate form and not just 0 or 1?",
        metadata=MetadataDoubt(
            id="d-1",
            text="Why is 0/0 an indeterminate form and not just 0 or 1?",
            language="English",
            subject="Mathematics",
            grade=12,
            keywords=["limit", "indeterminate form", "division by zero"]
        ),
        embedding=[0.0] * 10
    )
    doubt_1b = EmbeddedDoubt(
        id="d-2",
        text="Can direct substitution be used if x approaches 2 in (x^2-4)/(x-2)?",
        metadata=MetadataDoubt(
            id="d-2",
            text="Can direct substitution be used if x approaches 2 in (x^2-4)/(x-2)?",
            language="English",
            subject="Mathematics",
            grade=12,
            keywords=["substitution", "limit", "continuity"]
        ),
        embedding=[0.0] * 10
    )
    cluster_1 = Cluster(
        id="cluster-limits-1",
        centroid=[0.0] * 10,
        doubts=[doubt_1a, doubt_1b]
    )
    concept_1 = Concept(
        id="ncert-math-12-ch13",
        chapter="Chapter 13: Limits and Derivatives",
        title="Evaluating Limits of Rational Functions",
        description="Methods to evaluate limits including factorization, rationalization, and L'Hopital's rule.",
        keywords=["limits", "derivatives", "indeterminate forms"],
        misconceptions=["0/0 is zero", "direct substitution always works"],
        learning_objectives=["Evaluate limits using algebraic simplification"],
        revision_suggestions=["Review polynomial factorization from Grade 10"],
        embedding=[0.0] * 10
    )
    grounded_1 = GroundedCluster(cluster=cluster_1, concepts=[concept_1])

    # Cluster 2: Newton's Third Law — may or may not have a prerequisite gap
    doubt_2a = EmbeddedDoubt(
        id="d-3",
        text="If action = reaction, why does anything move at all?",
        metadata=MetadataDoubt(
            id="d-3",
            text="If action = reaction, why does anything move at all?",
            language="English",
            subject="Physics",
            grade=11,
            keywords=["newton", "third law", "action reaction"]
        ),
        embedding=[0.0] * 10
    )
    cluster_2 = Cluster(
        id="cluster-newton-2",
        centroid=[0.0] * 10,
        doubts=[doubt_2a]
    )
    concept_2 = Concept(
        id="ncert-phy-11-ch5",
        chapter="Chapter 5: Laws of Motion",
        title="Newton's Third Law of Motion",
        description="Every action has an equal and opposite reaction, acting on different bodies.",
        keywords=["newton", "third law", "force pairs"],
        misconceptions=["action-reaction cancel out", "forces act on same body"],
        learning_objectives=["Identify action-reaction pairs on separate bodies"],
        revision_suggestions=["Use free body diagrams"],
        embedding=[0.0] * 10
    )
    grounded_2 = GroundedCluster(cluster=cluster_2, concepts=[concept_2])

    mock_grounded_clusters = [grounded_1, grounded_2]

    # --- 3. RUN THE SERVICE FUNCTION DIRECTLY ---
    try:
        print(f"Sending {len(mock_grounded_clusters)} grounded clusters to Gemini API...")
        results = trace_prerequisites(mock_grounded_clusters)

        print("\n[OK] SUCCESS! Prerequisite tracing completed.\n")

        # --- 4. INSPECT RESULTS ---
        for insight in results:
            print(f"-- Cluster: {insight.cluster_id}")
            print(f"   Title: {insight.title}")
            print(f"   Misconception: {insight.misconception}")
            print(f"   Root Cause Prerequisite: {insight.root_cause_prerequisite}")
            print(f"   Explanation: {insight.explanation}")
            print(f"   Confidence: {insight.confidence}")
            print(f"   Diagnostic Qs: {insight.diagnostic_questions}")
            print(f"   Revision Plan: {insight.revision_plan}")
            print("-" * 50)

    except Exception as e:
        print(f"\n[FAIL] Error occurred:\n{e}")


if __name__ == "__main__":
    main()
