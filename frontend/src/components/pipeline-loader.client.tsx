"use client";

import { useEffect, useState } from "react";

const STAGES = [
  "Parsing Input Formats",
  "Extracting Metadata & Hinglish Translation",
  "Generating Semantic Embeddings (Gemini v2)",
  "Clustering Concepts (HDBSCAN Density)",
  "Grounding via NCERT Knowledge Base",
  "Reasoning Classroom Insights",
  "Aggregating Dashboard Metrics",
];

export default function PipelineLoader() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const progressPct = Math.round(((currentStage + 1) / STAGES.length) * 100);

  return (
    <div className="mx-auto my-auto w-full max-w-2xl rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-8 shadow-lg">
      <header className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-(--surface-container)">
          <span className="material-symbols-outlined animate-pulse text-(--tertiary) text-3xl">
            model_training
          </span>
        </div>
        <h1 className="mb-1 font-bold font-display text-(--on-surface) text-2xl">
          Analyzing Classroom Data
        </h1>
        <p className="text-(--on-surface-variant) text-sm">
          InsightED AI is extracting actionable pedagogical metrics...
        </p>
      </header>

      {/* Progress Bar */}
      <section className="mb-8">
        <div className="mb-2 flex items-end justify-between">
          <span className="font-mono-data text-(--on-surface-variant) text-xs uppercase tracking-wider">
            Overall Pipeline Progress
          </span>
          <span className="font-bold font-mono-data text-(--tertiary) text-lg">
            {progressPct}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-(--surface-variant)">
          <div
            className="ai-processing-bg h-full rounded-full bg-linear-to-r from-(--primary) to-(--tertiary) transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Steps Checklist */}
      <section className="rounded-xl border border-(--outline-variant) bg-(--bg-surface) p-4">
        <ul className="flex flex-col gap-2">
          {STAGES.map((stage, idx) => {
            const isDone = idx < currentStage;
            const isActive = idx === currentStage;

            return (
              <li
                key={stage}
                className={`flex items-center gap-3 rounded-lg p-2.5 transition-all ${
                  isActive
                    ? "border-(--tertiary) border-l-4 bg-(--tertiary-container)/10"
                    : ""
                }`}
              >
                {isDone ? (
                  <span className="material-symbols-outlined fill text-(--secondary)">
                    check_circle
                  </span>
                ) : isActive ? (
                  <span className="material-symbols-outlined animate-spin text-(--tertiary)">
                    progress_activity
                  </span>
                ) : (
                  <span className="material-symbols-outlined text-(--outline)">
                    radio_button_unchecked
                  </span>
                )}
                <span
                  className={`flex-1 text-sm ${
                    isActive
                      ? "font-semibold text-(--on-surface)"
                      : isDone
                        ? "text-(--on-surface-variant)"
                        : "text-(--outline)"
                  }`}
                >
                  {stage}
                </span>
                {isActive && (
                  <span className="rounded bg-(--surface-container-lowest) px-2 py-0.5 font-bold font-mono-data text-(--tertiary) text-[10px] uppercase">
                    Processing
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
