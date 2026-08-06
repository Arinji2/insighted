/** biome-ignore-all lint/suspicious/noArrayIndexKey: no unique key*/
import type { PipelineState } from "./dashboard-app.client";

const STAGES = [
  "Parsing Input Formats",
  "Extracting Metadata & Hinglish Translation",
  "Generating Semantic Embeddings (Batch API)",
  "Clustering Concepts (HDBSCAN Density)",
  "Grounding via NCERT Knowledge Base",
  "Reasoning Classroom Insights (Parallel)",
  "Aggregating Dashboard Metrics",
];

export default function PipelineLoader({ state }: { state: PipelineState }) {
  const currentStage = Math.min(state.stage, STAGES.length);
  const isComplete = currentStage >= STAGES.length;

  let progressPct = 0;
  if (isComplete) {
    progressPct = 100;
  } else {
    progressPct = Math.round(((currentStage + 0.5) / STAGES.length) * 100);
  }

  return (
    <div className="fade-in zoom-in-[0.98] mx-auto my-auto flex w-full max-w-4xl animate-in flex-col items-stretch gap-6 duration-700 lg:flex-row">
      {/* Loading Steps Card */}
      <div className="flex-1 rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-8 shadow-lg">
        <header className="mb-8 flex flex-col items-center text-center">
          <div
            className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-colors duration-500 ${
              isComplete
                ? "bg-(--secondary-container) text-(--secondary)"
                : "bg-(--surface-container) text-(--tertiary)"
            }`}
          >
            <span
              className={`material-symbols-outlined text-3xl ${
                isComplete ? "" : "animate-pulse"
              }`}
            >
              {isComplete ? "check_circle" : "model_training"}
            </span>
          </div>
          <h1 className="mb-1 font-bold font-display text-(--on-surface) text-2xl transition-colors">
            {isComplete ? "Analysis Complete!" : "Analyzing Classroom Data"}
          </h1>
          <p className="text-(--on-surface-variant) text-sm">{state.message}</p>
        </header>

        {/* Progress Bar */}
        <section className="mb-8">
          <div className="mb-2 flex items-end justify-between">
            <span className="font-mono-data text-(--on-surface-variant) text-xs uppercase tracking-wider">
              Overall Pipeline Progress
            </span>
            <span
              className={`font-bold font-mono-data text-lg transition-colors duration-500 ${
                isComplete ? "text-(--secondary)" : "text-(--tertiary)"
              }`}
            >
              {progressPct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-(--surface-variant)">
            <div
              className={`h-full rounded-full transition-all ease-in-out ${
                isComplete
                  ? "bg-(--secondary) duration-500"
                  : "ai-processing-bg bg-linear-to-r from-(--primary) to-(--tertiary) duration-1000"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>

        {/* Steps Checklist */}
        <section className="rounded-xl border border-(--outline-variant) bg-(--bg-surface) p-4">
          <ul className="flex flex-col gap-2">
            {STAGES.map((stageName, idx) => {
              const isDone = idx < currentStage;
              const isActive = idx === currentStage && !isComplete;

              return (
                <li
                  key={stageName}
                  className={`flex items-center gap-3 rounded-lg p-2.5 transition-all duration-500 ${
                    isActive
                      ? "border-(--tertiary) border-l-4 bg-(--tertiary-container)/10"
                      : "border-l-0"
                  }`}
                >
                  {isDone ? (
                    <span className="material-symbols-outlined fill zoom-in animate-in text-(--secondary)">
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
                    className={`flex-1 text-sm transition-colors duration-300 ${
                      isActive
                        ? "font-semibold text-(--on-surface)"
                        : isDone
                          ? "text-(--on-surface-variant)"
                          : "text-(--outline)"
                    }`}
                  >
                    {stageName}
                  </span>
                  {isActive && (
                    <span className="fade-in animate-in rounded bg-(--surface-container-lowest) px-2 py-0.5 font-bold font-mono-data text-(--tertiary) text-[10px] uppercase shadow-sm">
                      Processing
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Sneak Peeks / Real-time Insights Card */}
      <div className="flex w-full flex-col gap-4 lg:w-80">
        <h3 className="mb-1 flex items-center gap-2 font-bold font-display text-(--on-surface) text-sm">
          <span className="material-symbols-outlined text-(--secondary) text-lg">
            bolt
          </span>
          Live Insights Discovered
        </h3>

        {state.sneakPeeks.length === 0 ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex animate-pulse flex-col gap-2 rounded-xl border border-(--outline-variant) bg-(--surface-container-lowest) p-4 shadow-sm"
              >
                <div className="h-4 w-1/3 rounded bg-(--surface-variant)" />
                <div className="h-3 w-full rounded bg-(--surface-variant)" />
                <div className="h-3 w-4/5 rounded bg-(--surface-variant)" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-3">
            {state.sneakPeeks.map((peek, i) => (
              <div
                key={i}
                className="insight-card-enter rounded-xl border border-(--outline-variant) bg-(--surface-container-lowest) p-4 shadow-sm"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <span className="mb-1 inline-block rounded bg-(--secondary-container) px-1.5 py-0.5 font-bold font-mono-data text-(--on-secondary-container) text-[10px] uppercase">
                  {peek.title}
                </span>
                <p className="line-clamp-3 text-(--on-surface) text-xs leading-relaxed">
                  <strong className="text-(--error)">Misconception:</strong>{" "}
                  {peek.misconception}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
