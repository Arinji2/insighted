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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[var(--surface-container-lowest)] w-full max-w-4xl min-h-[80vh] rounded-2xl shadow-2xl border border-[var(--outline-variant)] flex flex-col relative my-auto overflow-hidden">
        {/* Modal Header */}
        <header className="flex items-start justify-between p-6 border-b border-[var(--outline-variant)] bg-[var(--surface-container-low)] sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-1.5 text-[var(--tertiary)] mb-1">
              <span className="material-symbols-outlined fill text-sm">
                auto_awesome
              </span>
              <span className="font-mono-data text-xs font-bold uppercase tracking-wider">
                AI-Generated Remedial Intervention
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--on-surface)]">
              {worksheet.topic}
            </h1>
            <p className="text-xs text-[var(--error)] font-medium flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-sm">warning</span>
              Target Misconception: {worksheet.misconception}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAnswers(!showAnswers)}
              className="px-3.5 py-2 text-xs font-mono-data uppercase font-bold rounded-xl border border-[var(--outline-variant)] hover:bg-[var(--surface-variant)] flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">
                {showAnswers ? "visibility_off" : "visibility"}
              </span>
              {showAnswers ? "Hide Solutions" : "Show Solutions"}
            </button>

            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 text-xs font-mono-data uppercase font-bold rounded-xl bg-[var(--primary)] text-white flex items-center gap-1.5 hover:bg-[var(--primary)]/90 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">print</span>
              Print
            </button>

            <button
              onClick={onClose}
              className="p-2 text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] rounded-xl"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </header>

        {/* Modal Worksheet Content */}
        <div className="p-8 space-y-8 overflow-y-auto flex-1">
          <div className="p-4 bg-[var(--surface-container-low)] rounded-xl border border-[var(--outline-variant)] ai-border">
            <h2 className="font-mono-data text-xs uppercase font-bold text-[var(--on-surface)] mb-1">
              Instructions
            </h2>
            <p className="text-xs text-[var(--on-surface-variant)]">
              Solve the following 5 diagnostic practice questions. Show complete
              step-by-step working.
            </p>
          </div>

          <div className="space-y-6">
            {worksheet.questions.map((q, idx) => (
              <div
                key={idx}
                className="p-5 bg-[var(--surface-container-lowest)] rounded-xl border border-[var(--outline-variant)] flex flex-col gap-3"
              >
                <div className="flex gap-3">
                  <span className="font-mono-data text-lg font-bold text-[var(--outline)]">
                    Q{idx + 1}.
                  </span>
                  <div className="flex-1">
                    <p className="font-mono-data text-base font-semibold text-[var(--on-surface)]">
                      {q}
                    </p>
                  </div>
                </div>

                {!showAnswers && (
                  <div className="h-28 border-2 border-dashed border-[var(--outline-variant)] rounded-xl p-4 flex items-center justify-center text-xs italic text-[var(--outline)] bg-[var(--surface-container-low)]/50">
                    Show step-by-step working here...
                  </div>
                )}

                {showAnswers && (
                  <div className="p-4 bg-[var(--secondary-container)]/20 border-l-4 border-[var(--secondary)] rounded-xl text-xs space-y-1">
                    <div className="font-mono-data text-xs font-bold text-[var(--secondary)] flex items-center gap-1 mb-1">
                      <span className="material-symbols-outlined text-sm fill">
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
