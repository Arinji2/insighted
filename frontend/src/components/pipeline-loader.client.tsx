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
    <div className="mx-auto my-auto w-full max-w-2xl rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-8 shadow-lg">
      <header className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-container)]">
          <span className="material-symbols-outlined animate-pulse text-3xl text-[var(--tertiary)]">
            model_training
          </span>
        </div>
        <h1 className="mb-1 font-bold font-display text-2xl text-[var(--on-surface)]">
          Analyzing Classroom Data
        </h1>
        <p className="text-[var(--on-surface-variant)] text-sm">
          InsightED AI is extracting actionable pedagogical metrics...
        </p>
      </header>

      {/* Progress Bar */}
      <section className="mb-8">
        <div className="mb-2 flex items-end justify-between">
          <span className="font-mono-data text-[var(--on-surface-variant)] text-xs uppercase tracking-wider">
            Overall Pipeline Progress
          </span>
          <span className="font-bold font-mono-data text-[var(--tertiary)] text-lg">
            {progressPct}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-variant)]">
          <div
            className="ai-processing-bg h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--tertiary)] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Steps Checklist */}
      <section className="rounded-xl border border-[var(--outline-variant)] bg-[var(--bg-surface)] p-4">
        <ul className="flex flex-col gap-2">
          {STAGES.map((stage, idx) => {
            const isDone = idx < currentStage;
            const isActive = idx === currentStage;

            return (
              <li
                key={stage}
                className={`flex items-center gap-3 rounded-lg p-2.5 transition-all ${
                  isActive
                    ? "border-[var(--tertiary)] border-l-4 bg-[var(--tertiary-container)]/10"
                    : ""
                }`}
              >
                {isDone ? (
                  <span className="material-symbols-outlined fill text-[var(--secondary)]">
                    check_circle
                  </span>
                ) : isActive ? (
                  <span className="material-symbols-outlined animate-spin text-[var(--tertiary)]">
                    progress_activity
                  </span>
                ) : (
                  <span className="material-symbols-outlined text-[var(--outline)]">
                    radio_button_unchecked
                  </span>
                )}
                <span
                  className={`flex-1 text-sm ${
                    isActive
                      ? "font-semibold text-[var(--on-surface)]"
                      : isDone
                        ? "text-[var(--on-surface-variant)]"
                        : "text-[var(--outline)]"
                  }`}
                >
                  {stage}
                </span>
                {isActive && (
                  <span className="rounded bg-[var(--surface-container-lowest)] px-2 py-0.5 font-bold font-mono-data text-[10px] text-[var(--tertiary)] uppercase">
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
