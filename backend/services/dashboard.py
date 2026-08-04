from collections import Counter
from models.schemas import Insight, Summary, Dashboard, GroundedCluster, PeerPairing

def generate_dashboard(
    insights: list[Insight], 
    grounded_clusters: list[GroundedCluster] = None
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
    avg_confidence = sum(i.confidence for i in insights) / total_clusters

    # Chapter Distribution
    chapter_counter = Counter()
    for insight in insights:
        chapter_counter[insight.title] += 1

    chapter_distribution = [
        {"chapter": chapter, "count": count}
        for chapter, count in chapter_counter.most_common()
    ]

    # Misconception Distribution
    misconception_counter = Counter()
    for insight in insights:
        misconception_counter[insight.misconception] += 1

    misconception_distribution = [
        {"misconception": misconception, "count": count}
        for misconception, count in misconception_counter.most_common()
    ]

    # --- FEATURE 4: Student-Pairing Matrix Logic ---
    peer_pairings: list[PeerPairing] = []
    all_students = set()

    if grounded_clusters:
        cluster_student_map = {} # cluster_id -> set of student_ids

        for gc in grounded_clusters:
            c_id = gc.cluster.id
            students_in_cluster = set()
            for d in gc.cluster.doubts:
                s_id = d.metadata.student_id or f"Student_{d.id}"
                students_in_cluster.add(s_id)
                all_students.add(s_id)
            cluster_student_map[c_id] = students_in_cluster

        # Find mentors (students present in class but NOT in this misconception cluster)
        for insight in insights:
            struggling_students = list(cluster_student_map.get(insight.cluster_id, set()))
            potential_mentors = list(all_students - cluster_student_map.get(insight.cluster_id, set()))

            for i, struggling_id in enumerate(struggling_students[:3]):
                if potential_mentors:
                    mentor_id = potential_mentors[i % len(potential_mentors)]
                    peer_pairings.append(
                        PeerPairing(
                            mentor_student_id=mentor_id,
                            struggling_student_id=struggling_id,
                            topic=insight.title,
                            reason=f"Mentor has mastered '{insight.title}' while {struggling_id} is struggling with: {insight.misconception[:50]}..."
                        )
                    )

    summary = Summary(
        total_students=len(all_students) if all_students else total_clusters,
        total_doubts=sum(len(gc.cluster.doubts) for gc in grounded_clusters) if grounded_clusters else total_clusters,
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
