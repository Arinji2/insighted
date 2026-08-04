# This is a direct test of the generate_insights function
# Run from backend directory: python3 -m testing.test_reasoning

import os
from dotenv import load_dotenv
from models.schemas import GroundedCluster, Cluster, EmbeddedDoubt, MetadataDoubt, Concept
from services.reasoning import generate_insights

load_dotenv()

def create_mock_grounded_cluster():
    """Helper to create a fake cluster with doubts and retrieved concepts"""
    
    # Fake Doubts
    d1 = EmbeddedDoubt(
        id="d1", text="Why can't I just put x=2 in (x^2-4)/(x-2)? It gives 0/0 which is 0 right?",
        metadata=MetadataDoubt(id="d1", text="", language="en", subject="Math", grade=12, keywords=[]),
        embedding=[]
    )
    d2 = EmbeddedDoubt(
        id="d2", text="If the denominator is 0, isn't the limit just infinity? Why do we factorize?",
        metadata=MetadataDoubt(id="d2", text="", language="en", subject="Math", grade=12, keywords=[]),
        embedding=[]
    )
    
    cluster = Cluster(id="cluster-limits-123", centroid=[], doubts=[d1, d2])
    
    # Fake NCERT Concept
    concept = Concept(
        id="NCERT_MATH_11_LIM_01",
        chapter="Limits and Derivatives",
        title="Evaluating Indeterminate Forms",
        description="Understanding that the limit of f(x) as x approaches 'a' represents the value f(x) gets close to. Direct substitution works only when the function is continuous.",
        keywords=["limit", "substitution", "indeterminate form"],
        misconceptions=["Believing 0/0 is equal to 0 or 1.", "Assuming a limit cannot exist if direct substitution yields an undefined result."],
        learning_objectives=["Evaluate simple algebraic limits using factorization."],
        revision_suggestions=["Graph f(x) and highlight the hole."],
        embedding=[]
    )
    
    return GroundedCluster(cluster=cluster, concepts=[concept])


def main():
    print("🚀 Starting direct test of Classroom Reasoning (Gemini Flash)...\n")
    
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Error: GEMINI_API_KEY is missing in your environment/ .env file")
        return

    mock_data = [create_mock_grounded_cluster()]

    try:
        print("Sending cluster to Gemini Flash for analysis...")
        insights = generate_insights(mock_data)
        
        print("\n✅ SUCCESS! Insight generated successfully.\n")
        
        for insight in insights:
            print(f"📌 Cluster ID: {insight.cluster_id}")
            print(f"📚 Title: {insight.title}")
            print(f"⚠️  Misconception: {insight.misconception}")
            print(f"💡 Explanation: {insight.explanation}")
            print(f"📊 Confidence: {insight.confidence}")
            
            print("\n❓ Diagnostic Questions:")
            for q in insight.diagnostic_questions:
                print(f"   - {q}")
                
            print("\n📝 Revision Plan:")
            for r in insight.revision_plan:
                print(f"   - {r}")
            print("-" * 50)

    except Exception as e:
        print(f"\n❌ FAILED! Error occurred:\n{e}")

if __name__ == "__main__":
    main()
