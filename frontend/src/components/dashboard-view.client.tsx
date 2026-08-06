"use client";

import { useState } from "react";
import { generateWorksheetAction } from "@/actions/pipeline.action";
import { generatePDFReport } from "@/utils/pdf-generator";
import ClusterVisualizer from "./cluster-visualizer.client";
import ConfidenceGauge from "./confidence-gauge.client";
import MentorshipNetwork from "./mentorship-network.client";
import PrerequisiteFlow from "./prerequisite-flow.client";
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
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const handleGenerateWorksheet = async (insight: Insight) => {
    setLoadingClusterId(insight.cluster_id);
    try {
      const worksheet = await generateWorksheetAction(insight);
      if (!worksheet || !worksheet.questions?.length) {
        throw new Error("Worksheet generation returned no questions.");
      }
      setActiveWorksheet(worksheet);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to generate worksheet.",
      );
    } finally {
      setLoadingClusterId(null);
    }
  };

  const handleExportCSV = () => {
    const rows = [];

    rows.push(["--- DASHBOARD SUMMARY ---"]);
    rows.push([
      "Total Students",
      "Total Doubts",
      "Total Clusters",
      "AI Confidence",
    ]);
    rows.push([
      data.summary.total_students,
      data.summary.total_doubts,
      data.summary.total_clusters,
      `${(data.summary.average_confidence * 100).toFixed(0)}%`,
    ]);
    rows.push([]);

    rows.push(["--- PEDAGOGICAL INSIGHTS ---"]);
    rows.push([
      "Topic",
      "Misconception",
      "Explanation",
      "Diagnostic Questions",
      "Revision Plan",
    ]);
    data.insights.forEach((i) => {
      rows.push([
        `"${(i.title || "").replace(/"/g, '""')}"`,
        `"${(i.misconception || "").replace(/"/g, '""')}"`,
        `"${(i.explanation || "").replace(/"/g, '""')}"`,
        `"${(i.diagnostic_questions || []).join(" | ").replace(/"/g, '""')}"`,
        `"${(i.revision_plan || []).join(" | ").replace(/"/g, '""')}"`,
      ]);
    });
    rows.push([]);

    rows.push(["--- PEER MENTORSHIP MATRIX ---"]);
    rows.push(["Topic", "Mentor ID", "Learner ID", "Reason"]);
    data.peer_pairings.forEach((p) => {
      rows.push([
        `"${(p.topic || "").replace(/"/g, '""')}"`,
        `"${p.mentor_student_id}"`,
        `"${p.struggling_student_id}"`,
        `"${(p.reason || "").replace(/"/g, '""')}"`,
      ]);
    });

    const csvContent = rows.map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "InsightED_Classroom_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      // Small timeout allows UI to show loading state before thread blocks for generation
      setTimeout(() => {
        generatePDFReport(data);
        setIsExportingPDF(false);
      }, 100);
    } catch (err) {
      console.error(err);
      setIsExportingPDF(false);
      alert("Failed to generate PDF.");
    }
  };

  return (
    <div className="fade-in w-full animate-in space-y-8 duration-500">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="font-bold font-display text-(--on-surface) text-3xl">
            Classroom Intelligence Analysis
          </h2>
          <p className="mt-1 text-(--on-surface-variant) text-sm">
            Real-time insights grounded in NCERT Curriculum & Multilingual NLP
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-xl border border-(--outline-variant) bg-(--surface-container-lowest) px-4 py-2 font-bold font-mono-data text-(--primary) text-xs uppercase shadow-sm transition-all hover:bg-(--surface-variant) active:scale-95"
          >
            <span className="material-symbols-outlined text-base">dataset</span>
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            disabled={isExportingPDF}
            className="flex items-center gap-2 rounded-xl bg-(--primary) px-4 py-2 font-bold font-mono-data text-white text-xs uppercase shadow-sm transition-all hover:bg-(--primary)/90 active:scale-95 disabled:cursor-wait disabled:opacity-70"
          >
            {isExportingPDF ? (
              <span className="material-symbols-outlined animate-spin text-base">
                autorenew
              </span>
            ) : (
              <span className="material-symbols-outlined text-base">
                picture_as_pdf
              </span>
            )}
            {isExportingPDF ? "Generating..." : "Save PDF"}
          </button>
        </div>
      </div>
      {/* Top Metrics Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="font-mono-data text-(--on-surface-variant) text-xs uppercase tracking-wider">
              Total Students
            </span>
            <span className="material-symbols-outlined text-(--primary)">
              groups
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-(--on-surface) text-3xl">
              {data.summary.total_students}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="font-mono-data text-(--on-surface-variant) text-xs uppercase tracking-wider">
              Analyzed Doubts
            </span>
            <span className="material-symbols-outlined text-(--secondary)">
              help
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-(--on-surface) text-3xl">
              {data.summary.total_doubts}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="font-mono-data text-(--on-surface-variant) text-xs uppercase tracking-wider">
              Semantic Clusters
            </span>
            <span className="material-symbols-outlined text-(--tertiary)">
              bubble_chart
            </span>
          </div>
          <div className="mt-2">
            <span className="font-bold font-mono-data text-(--on-surface) text-3xl">
              {data.summary.total_clusters}
            </span>
          </div>
        </div>

        <div className="ai-border flex items-center justify-between rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-5 shadow-sm">
          <div className="flex flex-col justify-between self-stretch">
            <span className="flex items-center gap-1 font-mono-data text-(--tertiary) text-xs uppercase tracking-wider">
              <span className="material-symbols-outlined text-sm">
                auto_awesome
              </span>{" "}
              AI Confidence
            </span>
            <span className="mt-2 font-bold font-mono-data text-(--on-surface) text-3xl">
              {(data.summary.average_confidence * 100).toFixed(0)}%
            </span>
          </div>
          <ConfidenceGauge value={data.summary.average_confidence} size={52} />
        </div>
      </div>
      <PrerequisiteFlow insights={data.insights} />
      <ClusterVisualizer insights={data.insights} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Pedagogical Insights Column */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <h3 className="border-(--outline-variant) border-b pb-3 font-bold font-display text-(--on-surface) text-xl">
            Pedagogical Insights
          </h3>

          {data.insights.map((insight, idx) => (
            <div
              key={insight.cluster_id}
              className="insight-card-enter ai-accent-bar flex flex-col gap-4 rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-6 pl-8 shadow-sm"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-(--tertiary-container) px-2.5 py-1 font-bold font-mono-data text-(--on-tertiary-container) text-xs">
                    {insight.cluster_id.split("-").slice(0, 2).join("-")}
                  </span>
                  <span className="flex items-center gap-1 rounded-lg border border-(--outline-variant) bg-(--surface-variant) px-2.5 py-1 font-mono-data text-(--on-surface-variant) text-xs">
                    <span className="material-symbols-outlined text-sm">
                      translate
                    </span>{" "}
                    Bharat Multilingual
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {insight.root_cause_prerequisite && (
                    <span className="flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 font-bold font-mono-data text-amber-600 text-xs">
                      <span className="material-symbols-outlined text-sm">
                        history_edu
                      </span>{" "}
                      Gap: {insight.root_cause_prerequisite}
                    </span>
                  )}
                  <ConfidenceGauge value={insight.confidence} size={40} />
                </div>

                {insight.root_cause_prerequisite && (
                  <span className="flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 font-bold font-mono-data text-amber-600 text-xs">
                    <span className="material-symbols-outlined text-sm">
                      history_edu
                    </span>{" "}
                    Gap: {insight.root_cause_prerequisite}
                  </span>
                )}
              </div>

              <h4 className="font-bold font-display text-(--on-surface) text-2xl">
                {insight.title}
              </h4>

              <div className="rounded-xl border border-(--error-container)/50 bg-(--error-container)/20 p-4">
                <h5 className="mb-1 font-bold font-mono-data text-(--error) text-xs uppercase">
                  Core Misconception
                </h5>
                <p className="font-medium text-(--on-surface) text-sm">
                  {insight.misconception}
                </p>
              </div>

              <div>
                <h5 className="mb-1 font-bold font-mono-data text-(--on-surface-variant) text-xs uppercase">
                  Teacher Actionable Explanation
                </h5>
                <p className="text-(--on-surface) text-sm leading-relaxed">
                  {insight.explanation}
                </p>
              </div>

              <div className="mt-1 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-(--outline-variant)/60 bg-(--surface-container-low) p-4">
                  <h5 className="mb-2 font-bold font-mono-data text-(--primary) text-xs uppercase">
                    Diagnostic Questions
                  </h5>
                  <ul className="list-inside list-disc space-y-1 text-(--on-surface-variant) text-xs">
                    {insight.diagnostic_questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-(--outline-variant)/60 bg-(--surface-container-low) p-4">
                  <h5 className="mb-2 font-bold font-mono-data text-(--secondary) text-xs uppercase">
                    Revision Action Plan
                  </h5>
                  <ol className="list-inside list-decimal space-y-1 text-(--on-surface-variant) text-xs">
                    {insight.revision_plan.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleGenerateWorksheet(insight)}
                  disabled={loadingClusterId === insight.cluster_id}
                  className="flex items-center gap-2 rounded-xl bg-(--primary) px-5 py-2.5 font-bold font-mono-data text-white text-xs uppercase tracking-wider shadow-md transition-all hover:bg-(--primary)/90 active:scale-95 disabled:opacity-50"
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
        <div className="flex flex-col gap-6 lg:col-span-4">
          <h3 className="border-(--outline-variant) border-b pb-3 font-bold font-display text-(--on-surface) text-xl">
            Peer Mentorship Matrix
          </h3>

          <MentorshipNetwork pairings={data.peer_pairings} />

          <div className="overflow-hidden rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) shadow-sm">
            <div className="border-(--outline-variant) border-b bg-(--surface-container-low) p-4">
              <p className="text-(--on-surface-variant) text-xs">
                AI-suggested student pairings based on complementary
                comprehension profiles.
              </p>
            </div>

            <div className="flex flex-col divide-y divide-(--outline-variant)">
              {data.peer_pairings.map((pairing) => (
                <div
                  key={`${pairing.mentor_student_id}-${pairing.struggling_student_id}`}
                  className="p-4 transition-colors hover:bg-(--surface-container-low)/50"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-md bg-(--secondary-container) px-2.5 py-0.5 font-bold font-mono-data text-(--on-secondary-container) text-xs">
                      {pairing.topic}
                    </span>
                  </div>

                  <div className="my-3 flex items-center justify-between">
                    <div className="flex flex-col items-center">
                      <div className="mb-1 flex aspect-square items-center justify-center rounded-full bg-(--primary-container) p-1 font-bold font-mono-data text-(--on-primary-container) text-xs">
                        {pairing.mentor_student_id}
                      </div>
                      <span className="font-mono-data text-(--on-surface-variant) text-[10px] uppercase">
                        Mentor
                      </span>
                    </div>

                    <span className="material-symbols-outlined text-(--outline)">
                      arrow_forward
                    </span>

                    <div className="flex flex-col items-center">
                      <div className="mb-1 flex aspect-square items-center justify-center rounded-full bg-(--error-container) p-1 font-bold font-mono-data text-(--on-error-container) text-xs">
                        {pairing.struggling_student_id}
                      </div>
                      <span className="font-mono-data text-(--on-surface-variant) text-[10px] uppercase">
                        Learner
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-(--surface-variant) p-3 text-xs">
                    <p className="text-(--on-surface) leading-relaxed">
                      <strong className="font-semibold text-(--primary)">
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
        ;
      </div>
      {activeWorksheet && (
        <WorksheetModal
          worksheet={activeWorksheet as any}
          onClose={() => setActiveWorksheet(null)}
        />
      )}
    </div>
  );
}
