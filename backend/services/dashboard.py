from collections import Counter
from models.schemas import Insight, Summary, Dashboard


def generate_dashboard(insights: list[Insight]) -> Dashboard:
    """
    Takes a list of Insights from the reasoning stage
    and aggregates them into a Dashboard with summary stats,
    chapter distribution, and misconception distribution.
    """
    if not insights:
        return Dashboard(
            summary=Summary(
                total_students=0,
                total_doubts=0,
                total_clusters=0,
                average_confidence=0.0
            ),
            chapter_distribution=[],
            misconception_distribution=[],
            insights=[]
        )

    total_clusters = len(insights)

    # Average confidence across all insight clusters
    avg_confidence = sum(i.confidence for i in insights) / total_clusters

    # --- Chapter Distribution ---
    # Each insight title typically maps to a chapter/topic area
    chapter_counter = Counter()
    for insight in insights:
        chapter_counter[insight.title] += 1

    chapter_distribution = [
        {"chapter": chapter, "count": count}
        for chapter, count in chapter_counter.most_common()
    ]

    # --- Misconception Distribution ---
    misconception_counter = Counter()
    for insight in insights:
        misconception_counter[insight.misconception] += 1

    misconception_distribution = [
        {"misconception": misconception, "count": count}
        for misconception, count in misconception_counter.most_common()
    ]

    # --- Build Summary ---
    # total_students and total_doubts are set to total_clusters as a
    # baseline since Insight objects don't carry per-student counts.
    # The caller (pipeline/router) can override these with real numbers.
    summary = Summary(
        total_students=total_clusters,
        total_doubts=total_clusters,
        total_clusters=total_clusters,
        average_confidence=round(avg_confidence, 2)
    )

    return Dashboard(
        summary=summary,
        chapter_distribution=chapter_distribution,
        misconception_distribution=misconception_distribution,
        insights=insights
    )
