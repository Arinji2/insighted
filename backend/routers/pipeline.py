from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List

from models.schemas import (
    RawDoubt, 
     Insight, Dashboard, RemedialWorksheet
)

from services.parser import parse_uploaded_file
from services.metadata import extract_metadata as extract_metadata_service
from services.ai_service import generate_embeddings_for_doubts
from services.cluster import semantic_clustering
from services.grounding import ground_clusters
from services.reasoning import generate_insights, generate_worksheet
from services.dashboard import generate_dashboard as generate_dashboard_service

router = APIRouter(prefix="/api/pipeline", tags=["Pipeline"])

@router.post("/parse", response_model=List[RawDoubt])
async def parse_input(file: UploadFile = File(...)):
    try:
        content_bytes = await file.read()
        filename = file.filename or "uploaded_file"
        return parse_uploaded_file(filename, content_bytes)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Parsing error: {str(e)}")

@router.post("/worksheet", response_model=RemedialWorksheet)
async def generate_remedial_worksheet(insight: Insight):
    """FEATURE 1: Zero-Click Remedial Worksheet Endpoint."""
    try:
        return generate_worksheet(insight)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Worksheet generation failed: {str(e)}")

@router.post("/run", response_model=Dashboard)
async def run_full_pipeline(file: UploadFile = File(...)):
    try:
        bytes_data = await file.read()
        filename = file.filename or "uploaded_file"
        raw_doubts = parse_uploaded_file(filename, bytes_data)
        if not raw_doubts:
            raise ValueError("Uploaded file contained no valid doubts.")

        meta_doubts = extract_metadata_service(raw_doubts)
        embedded_doubts = generate_embeddings_for_doubts(meta_doubts)
        clusters = semantic_clustering(embedded_doubts)
        grounded_clusters = ground_clusters(clusters)
        insights = generate_insights(grounded_clusters)
        dashboard = generate_dashboard_service(insights, grounded_clusters)

        return dashboard

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Pipeline execution error: {str(e)}")
