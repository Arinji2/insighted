from google import genai
from google.genai import types
from models.schemas import GroundedCluster, Insight

def generate_insights(grounded_clusters: list[GroundedCluster]) -> list[Insight]:
    """
    Takes GroundedClusters, analyzes student doubts against NCERT concepts,
    and uses Gemini Flash to generate pedagogical insights.
    """
    if not grounded_clusters:
        return []

    client = genai.Client()
    insights = []

    for gc in grounded_clusters:
        cluster_id = gc.cluster.id
        
        doubts_text = "\n".join([f"- {d.text}" for d in gc.cluster.doubts])
        
        concepts_text = ""
        for c in gc.concepts:
            concepts_text += f"\nChapter: {c.chapter} | Concept: {c.title}\n"
            concepts_text += f"Description: {c.description}\n"
            concepts_text += f"Known Misconceptions: {', '.join(c.misconceptions)}\n"

        prompt = f"""
        You are an expert pedagogy assistant for a teacher. Analyze the following cluster of student doubts in the context of the provided NCERT curriculum concepts.

        Cluster ID: {cluster_id}

        STUDENT DOUBTS:
        {doubts_text}

        NCERT CONCEPTS FOR GROUNDING:
        {concepts_text if concepts_text.strip() else "No direct concepts retrieved."}

        TASK:
        Generate a teaching insight in JSON format. 
        - title: A short 3-5 word summary of the issue.
        - misconception: The core misunderstanding the students are facing.
        - explanation: How a teacher should explain this concept to clear the doubt.
        - confidence: A float between 0.0 and 1.0 representing how confident you are in this analysis.
        - diagnostic_questions: 2-3 short questions the teacher can ask the class to test if they still have this misconception.
        - revision_plan: 2-3 actionable steps for the teacher to revise this topic.
        - cluster_id: MUST be exactly "{cluster_id}".
        """

        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=Insight, 
                temperature=0.3 
            )
        )

        if not response.text:
            raise ValueError(f"Gemini returned an empty response for cluster {cluster_id}")

        insight = Insight.model_validate_json(response.text)
        insights.append(insight)

    return insights
