
from collections import Counter
import logging
from models.schemas import Insight, Summary, Dashboard, GroundedCluster, PeerPairing

logger = logging.getLogger("insightED.dashboard")

def generate_dashboard(
    insights: list[Insight], 
    grounded_clusters: list[GroundedCluster] = []
) -> Dashboard:
    if not insights:
        return Dashboard(
            summary=Summary(total_students=0, total_doubts=0, total_clusters=0, average_confidence=0.0),
            chapter_distribution=[],
            misconception_distribution=[],
            insights=[],
            peer_pairings=[]
        )

    total_clusters = len(insights)
    avg_confidence = sum(i.confidence for i in insights) / total_clusters if total_clusters > 0 else 0.0

    
    cluster_doubt_map = {}
    all_students = set()
    total_doubts_count = 0

    if grounded_clusters:
        for gc in grounded_clusters:
            c_id = gc.cluster.id
            doubt_count = len(gc.cluster.doubts)
            cluster_doubt_map[c_id] = doubt_count
            total_doubts_count += doubt_count
            
            for d in gc.cluster.doubts:
                s_id = d.metadata.student_id or f"Student_{d.id}"
                all_students.add(s_id)

    
    chapter_distribution = []
    for insight in insights:
        count = cluster_doubt_map.get(insight.cluster_id, 1)
        chapter_distribution.append({
            "chapter": insight.title,
            "count": count
        })
    
    chapter_distribution.sort(key=lambda x: x["count"], reverse=True)

    
    misconception_counter = Counter()
    for insight in insights:
        count = cluster_doubt_map.get(insight.cluster_id, 1)
        misconception_counter[insight.misconception] += count

    misconception_distribution = [
        {"misconception": misconception, "count": count}
        for misconception, count in misconception_counter.most_common()
    ]

    
    peer_pairings: list[PeerPairing] = []

    if grounded_clusters:
        cluster_student_map = {}
        for gc in grounded_clusters:
            c_id = gc.cluster.id
            students_in_cluster = set()
            for d in gc.cluster.doubts:
                s_id = d.metadata.student_id or f"Student_{d.id}"
                students_in_cluster.add(s_id)
            cluster_student_map[c_id] = students_in_cluster

        for insight in insights:
            struggling_students = list(cluster_student_map.get(insight.cluster_id, set()))
            potential_mentors = list(all_students - cluster_student_map.get(insight.cluster_id, set()))

            
            if not potential_mentors and all_students:
                potential_mentors = list(all_students)

            for i, struggling_id in enumerate(struggling_students[:3]):
            
                valid_mentors = [m for m in potential_mentors if m != struggling_id]
                if valid_mentors:
                    mentor_id = valid_mentors[i % len(valid_mentors)]
                    peer_pairings.append(
                        PeerPairing(
                            mentor_student_id=mentor_id,
                            struggling_student_id=struggling_id,
                            topic=insight.title,
                            reason=f"Mentor has demonstrated understanding of '{insight.title}' while {struggling_id} is struggling with: {insight.misconception[:60]}..."
                        )
                    )

    summary = Summary(
        total_students=len(all_students) if all_students else total_clusters,
        total_doubts=total_doubts_count if total_doubts_count > 0 else total_clusters,
        total_clusters=total_clusters,
        average_confidence=round(avg_confidence, 2)
    )

    
    return Dashboard(
        summary=summary,
        chapter_distribution=chapter_distribution,
        misconception_distribution=misconception_distribution,
        insights=insights,           
        peer_pairings=peer_pairings
    )
