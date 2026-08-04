from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List

from models.schemas import (
    RawDoubt, MetadataDoubt, EmbeddedDoubt, 
    Cluster, GroundedCluster, Insight, Dashboard
)

from services.parser import parse_uploaded_file
from services.metadata import extract_metadata as extract_metadata_service
from services.ai_service import generate_embeddings_for_doubts
from services.cluster import semantic_clustering
from services.grounding import ground_clusters
from services.reasoning import generate_insights
from services.dashboard import generate_dashboard as generate_dashboard_service

router = APIRouter(prefix="/api/pipeline", tags=["Pipeline"])


@router.post("/parse", response_model=List[RawDoubt])
async def parse_input(file: UploadFile = File(...)):
    """Stage 1: Parse uploaded CSV, JSON, or TXT file into RawDoubts."""
    try:
        content_bytes = await file.read()
        filename = file.filename or "uploaded_file"
        return parse_uploaded_file(filename, content_bytes)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Parsing error: {str(e)}")


@router.post("/metadata", response_model=List[MetadataDoubt])
async def extract_metadata(doubts: List[RawDoubt]):
    """Stage 2: Extract subject, grade, keywords, language using Gemini Flash."""
    try:
        return extract_metadata_service(doubts)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Metadata extraction failed: {str(e)}")


@router.post("/embeddings", response_model=List[EmbeddedDoubt])
async def generate_embeddings(doubts: List[MetadataDoubt]):
    """Stage 3: Generate 768-dim embeddings using Gemini Embedding 2."""
    try:
        return generate_embeddings_for_doubts(doubts)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Embedding generation failed: {str(e)}")


@router.post("/cluster", response_model=List[Cluster])
async def semantic_cluster_doubts(doubts: List[EmbeddedDoubt], min_cluster_size: int = 2):
    """Stage 4: Group doubts using Cosine Similarity + HDBSCAN."""
    try:
        return semantic_clustering(doubts, min_cluster_size=min_cluster_size)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Clustering failed: {str(e)}")


@router.post("/ground", response_model=List[GroundedCluster])
async def ncert_grounding(clusters: List[Cluster]):
    """Stage 5: Match cluster centroids against embedded NCERT concepts."""
    try:
        return ground_clusters(clusters)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"NCERT Grounding failed: {str(e)}")


@router.post("/reason", response_model=List[Insight])
async def classroom_reasoning(grounded_clusters: List[GroundedCluster]):
    """Stage 6: Generate pedagogical insights and revision plans using Gemini Flash."""
    try:
        return generate_insights(grounded_clusters)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Reasoning stage failed: {str(e)}")


@router.post("/dashboard", response_model=Dashboard)
async def generate_dashboard(insights: List[Insight]):
    """Stage 7: Aggregate insights into structured dashboard metrics."""
    try:
        return generate_dashboard_service(insights)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dashboard aggregation failed: {str(e)}")


@router.post("/run", response_model=Dashboard)
async def run_full_pipeline(file: UploadFile = File(...)):
    """End-to-End: Upload file and execute full pipeline in a single request."""
    try:
        # 1. Parse
        bytes_data = await file.read()
        filename = file.filename or "uploaded_file"
        raw_doubts = parse_uploaded_file(filename, bytes_data)
        if not raw_doubts:
            raise ValueError("Uploaded file contained no valid doubts.")

        # 2. Metadata
        meta_doubts = extract_metadata_service(raw_doubts)

        # 3. Embeddings
        embedded_doubts = generate_embeddings_for_doubts(meta_doubts)

        # 4. Cluster
        clusters = semantic_clustering(embedded_doubts)

        # 5. Ground
        grounded_clusters = ground_clusters(clusters)

        # 6. Reason
        insights = generate_insights(grounded_clusters)

        # 7. Dashboard
        dashboard = generate_dashboard_service(insights)

        # Override summary counts with real numbers
        dashboard.summary.total_students = len(raw_doubts)
        dashboard.summary.total_doubts = len(raw_doubts)

        return dashboard

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Pipeline execution error: {str(e)}")
