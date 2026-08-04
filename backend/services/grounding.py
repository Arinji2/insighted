import os
import json
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from models.schemas import Cluster, Concept, GroundedCluster

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONCEPTS_FILE = os.path.join(BASE_DIR, "knowledge", "concepts.json")

def load_ncert_concepts() -> list[dict]:
    """Loads embedded concepts from concepts.json"""
    if not os.path.exists(CONCEPTS_FILE):
        raise FileNotFoundError(f"Concepts file not found at {CONCEPTS_FILE}")
    
    with open(CONCEPTS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def ground_clusters(clusters: list[Cluster], top_k: int = 3) -> list[GroundedCluster]:
    """
    Takes a list of Clusters, compares each cluster's centroid against embedded
    NCERT concepts using Cosine Similarity, and returns the top_k grounded concepts.
    """
    if not clusters:
        return []

    raw_concepts = load_ncert_concepts()
    
    # Filter concepts that have valid non-empty embeddings
    valid_concepts = [c for c in raw_concepts if c.get("embedding") and len(c["embedding"]) > 0]
    
    if not valid_concepts:
        raise ValueError("No embedded concepts found in concepts.json. Run embed_ncert.py first.")

    concept_matrix = np.array([c["embedding"] for c in valid_concepts])

    grounded_clusters = []

    for cluster in clusters:
        if not cluster.centroid:
            grounded_clusters.append(GroundedCluster(cluster=cluster, concepts=[]))
            continue

        centroid_vector = np.array(cluster.centroid).reshape(1, -1)
        
        similarities = cosine_similarity(centroid_vector, concept_matrix)[0]
        
        top_indices = np.argsort(similarities)[::-1][:top_k]

        matched_concepts = []
        for idx in top_indices:
            raw_c = valid_concepts[idx]
            concept_obj = Concept(
                id=raw_c.get("id", ""),
                chapter=raw_c.get("chapter", ""),
                title=raw_c.get("title") or raw_c.get("chapter", "NCERT Concept"),
                description=raw_c.get("description", ""),
                keywords=raw_c.get("keywords", []),
                misconceptions=raw_c.get("misconceptions", []),
                learning_objectives=raw_c.get("learning_objectives", []),
                revision_suggestions=raw_c.get("revision_suggestions", []),
                embedding=[] 
            )
            matched_concepts.append(concept_obj)

        grounded_clusters.append(
            GroundedCluster(
                cluster=cluster,
                concepts=matched_concepts
            )
        )

    return grounded_clusters
