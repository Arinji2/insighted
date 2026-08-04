# This is a direct test of the generate_dashboard function
# python -m testing.test_dashboard

from models.schemas import Insight
from services.dashboard import generate_dashboard


def main():
    print("[START] Starting direct test of generate_dashboard...\n")

    # --- 1. CREATE DUMMY DATA ---
    mock_insights = [
        Insight(
            cluster_id="cluster-1",
            title="Limits and Continuity",
            misconception="Students believe 0/0 equals 0 or 1",
            explanation="0/0 is an indeterminate form, not a defined value. Students confuse division results with limit evaluation.",
            confidence=0.92,
            diagnostic_questions=[
                "What is the value of lim x->0 (sin x / x)?",
                "Is 0/0 a number or a form?"
            ],
            revision_plan=[
                "Revisit Chapter 13: Limits and Derivatives",
                "Use graphical approach to show indeterminate forms"
            ]
        ),
        Insight(
            cluster_id="cluster-2",
            title="Limits and Continuity",
            misconception="Direct substitution always works for limits",
            explanation="Students skip checking for indeterminate forms before substituting, leading to incorrect answers.",
            confidence=0.85,
            diagnostic_questions=[
                "Can you substitute x=2 in (x^2-4)/(x-2)?",
                "When does direct substitution fail?"
            ],
            revision_plan=[
                "Teach factorization before substitution",
                "Practice problems with removable discontinuities"
            ]
        ),
        Insight(
            cluster_id="cluster-3",
            title="Newton's Laws of Motion",
            misconception="Third law means forces cancel each other out",
            explanation="Students think action-reaction pairs act on the same body and therefore cancel, rather than on different bodies.",
            confidence=0.88,
            diagnostic_questions=[
                "Do action and reaction act on the same body?",
                "If a horse pulls a cart, what pulls the horse forward?"
            ],
            revision_plan=[
                "Use free body diagrams to show forces on separate objects",
                "Demonstrate with real-world examples"
            ]
        )
    ]

    # --- 2. RUN THE SERVICE FUNCTION DIRECTLY ---
    try:
        print(f"Generating dashboard from {len(mock_insights)} insights...")
        result = generate_dashboard(mock_insights)

        print("\n[OK] SUCCESS! Dashboard generated successfully.\n")

        # --- 3. INSPECT SUMMARY ---
        print("== SUMMARY ==")
        print(f"   Total Students: {result.summary.total_students}")
        print(f"   Total Doubts: {result.summary.total_doubts}")
        print(f"   Total Clusters: {result.summary.total_clusters}")
        print(f"   Average Confidence: {result.summary.average_confidence}")
        print("-" * 50)

        # --- 4. INSPECT CHAPTER DISTRIBUTION ---
        print("\n== CHAPTER DISTRIBUTION ==")
        for entry in result.chapter_distribution:
            print(f"   {entry['chapter']}: {entry['count']} cluster(s)")
        print("-" * 50)

        # --- 5. INSPECT MISCONCEPTION DISTRIBUTION ---
        print("\n== MISCONCEPTION DISTRIBUTION ==")
        for entry in result.misconception_distribution:
            print(f"   {entry['misconception']}: {entry['count']} occurrence(s)")
        print("-" * 50)

        # --- 6. INSPECT INSIGHTS ---
        print(f"\n== INSIGHTS ({len(result.insights)} total) ==")
        for insight in result.insights:
            print(f"-- Cluster: {insight.cluster_id}")
            print(f"   Title: {insight.title}")
            print(f"   Misconception: {insight.misconception}")
            print(f"   Confidence: {insight.confidence}")
            print(f"   Diagnostic Qs: {insight.diagnostic_questions}")
            print(f"   Revision Plan: {insight.revision_plan}")
            print("-" * 50)

    except Exception as e:
        print(f"\n[FAIL] Error occurred:\n{e}")


if __name__ == "__main__":
    main()
