# This is a direct test of the semantic_clustering function
# python3 -m testing.test_clustering

import numpy as np
from models.schemas import EmbeddedDoubt, MetadataDoubt
from services.cluster import semantic_clustering

def create_mock_embedded_doubt(id_str, text, base_vector, keywords):
    """Helper to create fake 768-dimensional embedded doubts"""
    return EmbeddedDoubt(
        id=id_str,
        text=text,
        metadata=MetadataDoubt(
            id=id_str,
            text=text,
            language="English",
            subject="Mathematics",
            grade=12,
            keywords=keywords
        ),
        embedding=base_vector
    )

def main():
    print("🚀 Starting direct test of semantic_clustering...\n")

    mock_doubts = []
    
    # 1. Create 5 tight Math Doubts (Dense Group A)
    for i in range(1, 6):
        # Slightly tweak the vectors so they aren't identical, but very close
        vec_a = [1.0, (i * 0.01)] + [0.0] * 766
        mock_doubts.append(
            create_mock_embedded_doubt(
                f"math-{i}", f"Why is 0/0 indeterminate? (Variant {i})", vec_a, ["limits"]
            )
        )

    # 2. Create 5 tight Geometry Doubts (Dense Group B)
    for i in range(1, 6):
        vec_b = [0.0, 1.0, (i * 0.01)] + [0.0] * 765
        mock_doubts.append(
            create_mock_embedded_doubt(
                f"geom-{i}", f"Pythagorean theorem question? (Variant {i})", vec_b, ["geometry"]
            )
        )

    # --- 3. RUN THE SERVICE FUNCTION ---
    try:
        print(f"Running HDBSCAN Clustering on {len(mock_doubts)} doubts...")
        
        # min_cluster_size=3 means "a cluster must have at least 3 points"
        clusters = semantic_clustering(mock_doubts, min_cluster_size=3)
        
        print("\n✅ SUCCESS! Clusters generated successfully.\n")
        
        # --- 4. INSPECT RESULTS ---
        for cluster in clusters:
            print(f"┌─ Cluster ID: {cluster.id}")
            print(f"├─ Total Doubts: {len(cluster.doubts)}")
            print(f"├─ Centroid dimension count: {len(cluster.centroid)}")
            print(f"├─ Doubts in this cluster:")
            for d in cluster.doubts:
                print(f"│    - [{d.id}] {d.text}")
            print("-" * 50)

    except Exception as e:
        print(f"\n❌ FAILED! Error occurred:\n{e}")

if __name__ == "__main__":
    main()
