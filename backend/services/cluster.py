import numpy as np
import hdbscan
from uuid import uuid4
from sklearn.preprocessing import normalize
from models.schemas import EmbeddedDoubt, Cluster

def semantic_clustering(
    doubts: list[EmbeddedDoubt], 
    min_cluster_size: int = 2,
    cluster_selection_epsilon: float = 0.55  
) -> list[Cluster]:
    """
    Groups EmbeddedDoubts into fine-grained conceptual clusters using HDBSCAN.
    """
    if not doubts:
        return []

    embeddings = np.array([doubt.embedding for doubt in doubts])
    normalized_embeddings = normalize(embeddings, norm='l2')

    if len(doubts) < 3:
        labels = np.zeros(len(doubts), dtype=int)
    else:
        effective_min_size = min(min_cluster_size, len(doubts))
        
        clusterer = hdbscan.HDBSCAN(
            min_cluster_size=effective_min_size,
            min_samples=1,
            metric='euclidean',
            cluster_selection_epsilon=cluster_selection_epsilon,
            allow_single_cluster=True
        )
        labels = clusterer.fit_predict(normalized_embeddings)

    clusters_dict = {}
    for doubt, label in zip(doubts, labels):
        # Group noise/outliers into individual distinct clusters or by label
        key = label if label != -1 else f"outlier-{doubt.id}"
        if key not in clusters_dict:
            clusters_dict[key] = []
        clusters_dict[key].append(doubt)

    result_clusters = []
    for key, cluster_doubts in clusters_dict.items():
        cluster_embeddings = [d.embedding for d in cluster_doubts]
        centroid = np.mean(cluster_embeddings, axis=0).tolist()

        prefix = "cluster-outlier" if str(key).startswith("outlier") else f"cluster-{key}"
        cluster_id = f"{prefix}-{uuid4().hex[:6]}"

        result_clusters.append(
            Cluster(
                id=cluster_id,
                centroid=centroid,
                doubts=cluster_doubts
            )
        )

    return result_clusters
