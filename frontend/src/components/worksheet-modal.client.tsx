"use client";

import { useState } from "react";

type RemedialWorksheet = {
  cluster_id: string;
  topic: string;
  misconception: string;
  questions: string[];
  answers: string[];
};

export default function WorksheetModal({
  worksheet,
  onClose,
}: {
  worksheet: RemedialWorksheet;
  onClose: () => void;
}) {
  const [showAnswers, setShowAnswers] = useState(false);

  if (!worksheet || !worksheet.questions || !worksheet.answers) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative my-auto flex min-h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] shadow-2xl">
        {/* Modal Header */}
        <header className="sticky top-0 z-10 flex items-start justify-between border-[var(--outline-variant)] border-b bg-[var(--surface-container-low)] p-6">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[var(--tertiary)]">
              <span className="material-symbols-outlined fill text-sm">
                auto_awesome
              </span>
              <span className="font-bold font-mono-data text-xs uppercase tracking-wider">
                AI-Generated Remedial Intervention
              </span>
            </div>
            <h1 className="font-bold font-display text-2xl text-[var(--on-surface)]">
              {worksheet.topic}
            </h1>
            <p className="mt-1 flex items-center gap-1 font-medium text-[var(--error)] text-xs">
              <span className="material-symbols-outlined text-sm">warning</span>
              Target Misconception: {worksheet.misconception}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAnswers(!showAnswers)}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--outline-variant)] px-3.5 py-2 font-bold font-mono-data text-xs uppercase transition-colors hover:bg-[var(--surface-variant)]"
            >
              <span className="material-symbols-outlined text-sm">
                {showAnswers ? "visibility_off" : "visibility"}
              </span>
              {showAnswers ? "Hide Solutions" : "Show Solutions"}
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 font-bold font-mono-data text-white text-xs uppercase shadow-sm transition-colors hover:bg-[var(--primary)]/90"
            >
              <span className="material-symbols-outlined text-sm">print</span>
              Print
            </button>

            <button
              onClick={onClose}
              className="rounded-xl p-2 text-[var(--on-surface-variant)] hover:text-[var(--on-surface)]"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </header>

        {/* Modal Worksheet Content */}
        <div className="flex-1 space-y-8 overflow-y-auto p-8">
          <div className="ai-border rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
            <h2 className="mb-1 font-bold font-mono-data text-[var(--on-surface)] text-xs uppercase">
              Instructions
            </h2>
            <p className="text-[var(--on-surface-variant)] text-xs">
              Solve the following 5 diagnostic practice questions. Show complete
              step-by-step working.
            </p>
          </div>

          <div className="space-y-6">
            {worksheet.questions.map((q, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-5"
              >
                <div className="flex gap-3">
                  <span className="font-bold font-mono-data text-[var(--outline)] text-lg">
                    Q{idx + 1}.
                  </span>
                  <div className="flex-1">
                    <p className="font-mono-data font-semibold text-[var(--on-surface)] text-base">
                      {q}
                    </p>
                  </div>
                </div>

                {!showAnswers && (
                  <div className="flex h-28 items-center justify-center rounded-xl border-2 border-[var(--outline-variant)] border-dashed bg-[var(--surface-container-low)]/50 p-4 text-[var(--outline)] text-xs italic">
                    Show step-by-step working here...
                  </div>
                )}

                {showAnswers && (
                  <div className="space-y-1 rounded-xl border-[var(--secondary)] border-l-4 bg-[var(--secondary-container)]/20 p-4 text-xs">
                    <div className="mb-1 flex items-center gap-1 font-bold font-mono-data text-[var(--secondary)] text-xs">
                      <span className="material-symbols-outlined fill text-sm">
                        check_circle
                      </span>
                      Step-by-Step Solution Key
                    </div>
                    <p className="text-[var(--on-surface)] leading-relaxed">
                      {worksheet.answers[idx]}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
