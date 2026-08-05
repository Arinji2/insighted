from mcp.server.fastmcp import FastMCP
from dotenv import load_dotenv

from models.schemas import Insight
from services.parser import parse_input_file
from services.metadata import extract_metadata
from services.ai_service import generate_embeddings_for_doubts
from services.cluster import semantic_clustering
from services.grounding import ground_clusters
from services.reasoning import generate_insights, generate_worksheet

load_dotenv()

mcp = FastMCP("InsightED")

@mcp.tool()
def analyze_classroom_doubts(filename: str, file_content: str) -> dict:
    """
    Runs the complete InsightED pedagogical intelligence pipeline on raw student doubts.
    Expects unstructured text, CSV, or JSON strings.
    """
    try:
        raw_doubts = parse_input_file(filename, file_content)
        if not raw_doubts:
            return {"error": "Uploaded file contained no valid doubts."}

        meta_doubts = extract_metadata(raw_doubts)
        embedded_doubts = generate_embeddings_for_doubts(meta_doubts)
        clusters = semantic_clustering(embedded_doubts)
        grounded_clusters = ground_clusters(clusters)
        insights = generate_insights(grounded_clusters)

        return {
            "insights_extracted": [i.model_dump() for i in insights],
            "total_clusters": len(clusters),
            "total_doubts_analyzed": len(raw_doubts)
        }
    except Exception as e:
        return {"error": f"Pipeline execution failed: {str(e)}"}

@mcp.tool()
def generate_remedial_worksheet_from_misconception(topic: str, misconception: str, explanation: str) -> dict:
    """
    Generates a targeted, zero-click 5-question NCERT-aligned remedial worksheet 
    based on a specific student misconception.
    """
    try:
        mock_insight = Insight(
            cluster_id="mcp-generated",
            title=topic,
            misconception=misconception,
            explanation=explanation,
            confidence=0.9,
            diagnostic_questions=[],
            revision_plan=[]
        )
        worksheet = generate_worksheet(mock_insight)
        return worksheet.model_dump()
    except Exception as e:
        return {"error": f"Worksheet generation failed: {str(e)}"}


if __name__ == "__main__":
    print("InsightED MCP Server Started (stdio)", flush=True)
    mcp.run()
