"use client";

import { useState } from "react";
import { generateWorksheetAction } from "@/actions/pipeline.action";
import ClusterVisualizer from "./cluster-visualizer.client";
import WorksheetModal from "./worksheet-modal.client";

type Insight = {
  cluster_id: string;
  title: string;
  misconception: string;
  root_cause_prerequisite?: string;
  explanation: string;
  confidence: number;
  diagnostic_questions: string[];
  revision_plan: string[];
};

type PeerPairing = {
  mentor_student_id: string;
  struggling_student_id: string;
  topic: string;
  reason: string;
};

type DashboardData = {
  summary: {
    total_students: number;
    total_doubts: number;
    total_clusters: number;
    average_confidence: number;
  };
  chapter_distribution: { chapter: string; count: number }[];
  misconception_distribution: { misconception: string; count: number }[];
  insights: Insight[];
  peer_pairings: PeerPairing[];
};

export default function DashboardView({ data }: { data: DashboardData }) {
  const [activeWorksheet, setActiveWorksheet] = useState<any>(null);
  const [loadingClusterId, setLoadingClusterId] = useState<string | null>(null);

  const handleGenerateWorksheet = async (insight: Insight) => {
    setLoadingClusterId(insight.cluster_id);
    try {
      const worksheet = await generateWorksheetAction(insight);
      setActiveWorksheet(worksheet);
    } catch (err) {
      alert("Failed to generate worksheet.");
    } finally {
      setLoadingClusterId(null);
    }
  };

  return (
    <div className="fade-in w-full animate-in space-y-8 duration-500">
      {/* Header Bar */}
      <div>
        <h2 className="font-bold font-display text-3xl text-[var(--on-surface)]">
          Classroom Intelligence Analysis
        </h2>
        <p className="mt-1 text-[var(--on-surface-variant)] text-sm">
          Real-time insights grounded in NCERT Curriculum & Multilingual NLP
        </p>
      </div>

      {/* Top Metrics Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="font-mono-data text-[var(--on-surface-variant)] text-xs uppercase tracking-wider">
              Total Students
            </span>
            <span className="material-symbols-outlined text-[var(--primary)]">
              groups
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-3xl text-[var(--on-surface)]">
              {data.summary.total_students}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="font-mono-data text-[var(--on-surface-variant)] text-xs uppercase tracking-wider">
              Analyzed Doubts
            </span>
            <span className="material-symbols-outlined text-[var(--secondary)]">
              help
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-3xl text-[var(--on-surface)]">
              {data.summary.total_doubts}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="font-mono-data text-[var(--on-surface-variant)] text-xs uppercase tracking-wider">
              Semantic Clusters
            </span>
            <span className="material-symbols-outlined text-[var(--tertiary)]">
              bubble_chart
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-3xl text-[var(--on-surface)]">
              {data.summary.total_clusters}
            </span>
          </div>
        </div>

        <div className="ai-border flex flex-col justify-between rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-1 font-mono-data text-[var(--tertiary)] text-xs uppercase tracking-wider">
              <span className="material-symbols-outlined text-sm">
                auto_awesome
              </span>{" "}
              AI Confidence
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-3xl text-[var(--on-surface)]">
              {(data.summary.average_confidence * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* NEW FEATURE: Spatial Cluster Visualizer Graph */}
      <ClusterVisualizer insights={data.insights} />

      {/* Main Grid: Insights & Mentorship Matrix */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Pedagogical Insights Column */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <h3 className="border-[var(--outline-variant)] border-b pb-3 font-bold font-display text-[var(--on-surface)] text-xl">
            Pedagogical Insights
          </h3>

          {data.insights.map((insight, idx) => (
            <div
              key={idx}
              className="ai-accent-bar flex flex-col gap-4 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-6 pl-8 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[var(--tertiary-container)] px-2.5 py-1 font-bold font-mono-data text-[var(--on-tertiary-container)] text-xs">
                    {insight.cluster_id.split("-").slice(0, 2).join("-")}
                  </span>
                  <span className="flex items-center gap-1 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-variant)] px-2.5 py-1 font-mono-data text-[var(--on-surface-variant)] text-xs">
                    <span className="material-symbols-outlined text-sm">
                      translate
                    </span>{" "}
                    Bharat Multilingual
                  </span>
                </div>

                {/* Prerequisite Time-Travel Gap Badge */}
                {insight.root_cause_prerequisite && (
                  <span className="flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 font-bold font-mono-data text-amber-600 text-xs">
                    <span className="material-symbols-outlined text-sm">
                      history_edu
                    </span>{" "}
                    Gap: {insight.root_cause_prerequisite}
                  </span>
                )}
              </div>

              <h4 className="font-bold font-display text-2xl text-[var(--on-surface)]">
                {insight.title}
              </h4>

              <div className="rounded-xl border border-[var(--error-container)]/50 bg-[var(--error-container)]/20 p-4">
                <h5 className="mb-1 font-bold font-mono-data text-[var(--error)] text-xs uppercase">
                  Core Misconception
                </h5>
                <p className="font-medium text-[var(--on-surface)] text-sm">
                  {insight.misconception}
                </p>
              </div>

              <div>
                <h5 className="mb-1 font-bold font-mono-data text-[var(--on-surface-variant)] text-xs uppercase">
                  Teacher Actionable Explanation
                </h5>
                <p className="text-[var(--on-surface)] text-sm leading-relaxed">
                  {insight.explanation}
                </p>
              </div>

              <div className="mt-1 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[var(--outline-variant)]/60 bg-[var(--surface-container-low)] p-4">
                  <h5 className="mb-2 font-bold font-mono-data text-[var(--primary)] text-xs uppercase">
                    Diagnostic Questions
                  </h5>
                  <ul className="list-inside list-disc space-y-1 text-[var(--on-surface-variant)] text-xs">
                    {insight.diagnostic_questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[var(--outline-variant)]/60 bg-[var(--surface-container-low)] p-4">
                  <h5 className="mb-2 font-bold font-mono-data text-[var(--secondary)] text-xs uppercase">
                    Revision Action Plan
                  </h5>
                  <ol className="list-inside list-decimal space-y-1 text-[var(--on-surface-variant)] text-xs">
                    {insight.revision_plan.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-2 flex justify-end">
                <button
                  onClick={() => handleGenerateWorksheet(insight)}
                  disabled={loadingClusterId === insight.cluster_id}
                  className="flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 font-bold font-mono-data text-white text-xs uppercase tracking-wider shadow-md transition-all hover:bg-[var(--primary)]/90 active:scale-95"
                >
                  <span className="material-symbols-outlined text-base">
                    auto_awesome
                  </span>
                  {loadingClusterId === insight.cluster_id
                    ? "Generating..."
                    : "Generate Remedial Worksheet"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Peer Mentorship Matrix Column */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          <h3 className="border-[var(--outline-variant)] border-b pb-3 font-bold font-display text-[var(--on-surface)] text-xl">
            Peer Mentorship Matrix
          </h3>

          <div className="overflow-hidden rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] shadow-sm">
            <div className="border-[var(--outline-variant)] border-b bg-[var(--surface-container-low)] p-4">
              <p className="text-[var(--on-surface-variant)] text-xs">
                AI-suggested student pairings based on complementary
                comprehension profiles.
              </p>
            </div>

            <div className="flex flex-col">
              {data.peer_pairings.map((pairing, idx) => (
                <div
                  key={idx}
                  className="border-[var(--outline-variant)] border-b p-4 transition-colors last:border-b-0 hover:bg-[var(--surface-container-low)]/50"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-md bg-[var(--secondary-container)] px-2.5 py-0.5 font-bold font-mono-data text-[var(--on-secondary-container)] text-xs">
                      {pairing.topic}
                    </span>
                  </div>

                  <div className="my-3 flex items-center justify-between">
                    <div className="flex flex-col items-center">
                      <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary-container)] font-bold font-mono-data text-[var(--on-primary-container)] text-xs">
                        {pairing.mentor_student_id}
                      </div>
                      <span className="font-mono-data text-[10px] text-[var(--on-surface-variant)] uppercase">
                        Mentor
                      </span>
                    </div>

                    <span className="material-symbols-outlined text-[var(--outline)]">
                      arrow_forward
                    </span>

                    <div className="flex flex-col items-center">
                      <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--error-container)] font-bold font-mono-data text-[var(--on-error-container)] text-xs">
                        {pairing.struggling_student_id}
                      </div>
                      <span className="font-mono-data text-[10px] text-[var(--on-surface-variant)] uppercase">
                        Learner
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-variant)] p-3 text-xs">
                    <p className="text-[var(--on-surface)] leading-relaxed">
                      <strong className="font-semibold text-[var(--primary)]">
                        Automated Reason:
                      </strong>{" "}
                      {pairing.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {activeWorksheet && (
        <WorksheetModal
          worksheet={activeWorksheet}
          onClose={() => setActiveWorksheet(null)}
        />
      )}
    </div>
  );
}
