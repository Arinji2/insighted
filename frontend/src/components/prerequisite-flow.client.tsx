"use client";

type FlowInsight = {
  cluster_id: string;
  title: string;
  root_cause_prerequisite?: string;
};

export default function PrerequisiteFlow({
  insights,
}: {
  insights: FlowInsight[];
}) {
  const gapped = insights.filter((i) => i.root_cause_prerequisite);
  if (gapped.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-amber-600 text-xl">
          history_edu
        </span>
        <h3 className="font-bold font-display text-(--on-surface) text-lg">
          Root-Cause Prerequisite Map
        </h3>
      </div>
      <p className="text-(--on-surface-variant) text-xs">
        Misconceptions traced back to gaps in earlier NCERT grades
      </p>

      <div className="flex flex-col gap-3">
        {gapped.map((insight) => (
          <div
            key={insight.cluster_id}
            className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center"
          >
            <div className="flex-1 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-2.5">
              <span className="block font-mono-data text-[10px] text-amber-600 uppercase tracking-wide">
                Root Cause
              </span>
              <span className="font-semibold text-(--on-surface) text-sm">
                {insight.root_cause_prerequisite}
              </span>
            </div>

            {/* Horizontal connector (desktop) */}
            <svg
              width="40"
              height="24"
              viewBox="0 0 40 24"
              className="mx-auto hidden shrink-0 sm:block"
            >
              <line
                x1="2"
                y1="12"
                x2="32"
                y2="12"
                stroke="var(--tertiary)"
                strokeWidth="2"
                strokeDasharray="4 3"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="14"
                  to="0"
                  dur="0.8s"
                  repeatCount="indefinite"
                />
              </line>
              <polygon points="32,6 40,12 32,18" fill="var(--tertiary)" />
            </svg>

            {/* Vertical connector (mobile) */}
            <svg
              width="24"
              height="20"
              viewBox="0 0 24 20"
              className="mx-auto block shrink-0 sm:hidden"
            >
              <line
                x1="12"
                y1="2"
                x2="12"
                y2="12"
                stroke="var(--tertiary)"
                strokeWidth="2"
                strokeDasharray="4 3"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="14"
                  to="0"
                  dur="0.8s"
                  repeatCount="indefinite"
                />
              </line>
              <polygon points="6,12 12,20 18,12" fill="var(--tertiary)" />
            </svg>

            <div className="flex-1 rounded-xl border border-(--outline-variant) bg-(--surface-container-low) px-4 py-2.5">
              <span className="block font-mono-data text-(--on-surface-variant) text-[10px] uppercase tracking-wide">
                Current Misconception
              </span>
              <span className="font-semibold text-(--on-surface) text-sm">
                {insight.title}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
