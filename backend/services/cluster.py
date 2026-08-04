import numpy as np
import hdbscan
from uuid import uuid4
from sklearn.preprocessing import normalize
from models.schemas import EmbeddedDoubt, Cluster

def semantic_clustering(doubts: list[EmbeddedDoubt], min_cluster_size: int = 2) -> list[Cluster]:
    """
    Takes a list of EmbeddedDoubts, groups them using HDBSCAN based on Cosine Similarity,
    calculates centroids, and returns a list of Cluster objects.
    """
    if not doubts:
        return []

    embeddings = np.array([doubt.embedding for doubt in doubts])
    
    normalized_embeddings = normalize(embeddings, norm='l2')

    effective_min_size = min(min_cluster_size, len(doubts))
    
    if effective_min_size < 2:
        labels = np.zeros(len(doubts), dtype=int)
    else:
        clusterer = hdbscan.HDBSCAN(min_cluster_size=effective_min_size, metric='euclidean')
        labels = clusterer.fit_predict(normalized_embeddings)

    clusters_dict = {}
    for doubt, label in zip(doubts, labels):
        if label not in clusters_dict:
            clusters_dict[label] = []
        clusters_dict[label].append(doubt)

    result_clusters = []
    for label, cluster_doubts in clusters_dict.items():
        cluster_embeddings = [d.embedding for d in cluster_doubts]
        centroid = np.mean(cluster_embeddings, axis=0).tolist()

        prefix = "cluster-outliers" if label == -1 else f"cluster-{label}"
        cluster_id = f"{prefix}-{uuid4().hex[:8]}"

        result_clusters.append(
            Cluster(
                id=cluster_id,
                centroid=centroid,
                doubts=cluster_doubts
            )
        )

    return result_clusters
