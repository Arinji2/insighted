import json
import asyncio
import concurrent.futures
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from typing import List

from models.schemas import (
    RawDoubt, 
    Insight,  RemedialWorksheet
)

from services.parser import parse_uploaded_file
from services.metadata import extract_metadata as extract_metadata_service
from services.ai_service import generate_embeddings_for_doubts
from services.cluster import semantic_clustering
from services.grounding import ground_clusters
from services.reasoning import generate_single_insight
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
    try:
        from services.reasoning import generate_worksheet
        return generate_worksheet(insight)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Worksheet generation failed: {str(e)}")

@router.post("/run-stream")
async def run_full_pipeline_stream(file: UploadFile = File(...)):
    """SSE streaming endpoint for real-time frontend updates & sneak peeks."""
    async def event_stream():
        try:
            bytes_data = await file.read()
            filename = file.filename or "uploaded_file"
            
            yield f"data: {json.dumps({'stage': 0, 'message': 'Parsing Input Formats'})}\n\n"
            await asyncio.sleep(0.1)
            raw_doubts = parse_uploaded_file(filename, bytes_data)
            if not raw_doubts:
                raise ValueError("Uploaded file contained no valid doubts.")

            yield f"data: {json.dumps({'stage': 1, 'message': 'Extracting Metadata & Hinglish Translation'})}\n\n"
            meta_doubts = extract_metadata_service(raw_doubts)

            yield f"data: {json.dumps({'stage': 2, 'message': 'Generating Semantic Embeddings (Batch API)'})}\n\n"
            embedded_doubts = generate_embeddings_for_doubts(meta_doubts)

            yield f"data: {json.dumps({'stage': 3, 'message': 'Clustering Concepts (HDBSCAN Density)'})}\n\n"
            clusters = semantic_clustering(embedded_doubts)

            yield f"data: {json.dumps({'stage': 4, 'message': 'Grounding via NCERT Knowledge Base'})}\n\n"
            grounded_clusters = ground_clusters(clusters)

            yield f"data: {json.dumps({'stage': 5, 'message': 'Reasoning Classroom Insights (Parallel)'})}\n\n"
            
            
            valid_clusters = [gc for gc in grounded_clusters if len(gc.cluster.doubts) > 1]
            valid_clusters = sorted(valid_clusters, key=lambda x: len(x.cluster.doubts), reverse=True)
            
            
            if not valid_clusters and grounded_clusters:
                valid_clusters = sorted(grounded_clusters, key=lambda x: len(x.cluster.doubts), reverse=True)[:3]

            insights = []
            
            with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
                future_to_cluster = {executor.submit(generate_single_insight, gc): gc for gc in valid_clusters}
                for future in concurrent.futures.as_completed(future_to_cluster):
                    try:
                        insight = future.result()
                        insights.append(insight)
                        yield f"data: {json.dumps({'stage': 5, 'message': 'Reasoning Classroom Insights (Parallel)', 'sneak_peek': {'title': insight.title, 'misconception': insight.misconception}})}\n\n"
                    except Exception as e:
                        print(f"Failed insight: {e}")
                        pass

            yield f"data: {json.dumps({'stage': 6, 'message': 'Aggregating Dashboard Metrics'})}\n\n"
            
            dashboard = generate_dashboard_service(insights, grounded_clusters)

            yield f"data: {json.dumps({'stage': 7, 'result': dashboard.model_dump()})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
