"use client";

import {
  AlertTriangle,
  BookOpen,
  FileQuestion,
  FileText,
  Languages,
  Lightbulb,
  Network,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import { generateWorksheetAction } from "@/actions/pipeline.action";
import WorksheetModal from "./worksheet-modal.client";

type PeerPairing = {
  mentor_student_id: string;
  struggling_student_id: string;
  topic: string;
  reason: string;
};

type Insight = {
  cluster_id: string;
  title: string;
  misconception: string;
  explanation: string;
  confidence: number;
  diagnostic_questions: string[];
  revision_plan: string[];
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
  const [loadingWorksheetClusterId, setLoadingWorksheetClusterId] = useState<
    string | null
  >(null);

  const handleGenerateWorksheet = async (insight: Insight) => {
    setLoadingWorksheetClusterId(insight.cluster_id);
    try {
      const worksheet = await generateWorksheetAction(insight);
      setActiveWorksheet(worksheet);
    } catch (err) {
      alert("Failed to generate worksheet. Check backend logs.");
    } finally {
      setLoadingWorksheetClusterId(null);
    }
  };

  return (
    <div className="w-full space-y-8 animate-in slide-in-from-bottom-8 fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Users />}
          title="Total Students"
          value={data.summary.total_students}
          color="bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
        />
        <StatCard
          icon={<FileQuestion />}
          title="Analyzed Doubts"
          value={data.summary.total_doubts}
          color="bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-400"
        />
        <StatCard
          icon={<Network />}
          title="Semantic Clusters"
          value={data.summary.total_clusters}
          color="bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-400"
        />
        <StatCard
          icon={<Lightbulb />}
          title="AI Confidence"
          value={`${(data.summary.average_confidence * 100).toFixed(0)}%`}
          color="bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400"
        />
      </div>

      {data.peer_pairings && data.peer_pairings.length > 0 && (
        <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-950 p-6 rounded-2xl text-white shadow-xl border border-indigo-800/50">
          <div className="flex items-center gap-2 mb-4">
            <UserCheck className="w-6 h-6 text-indigo-400" />
            <h3 className="text-xl font-bold">
              Student Peer-to-Peer Mentorship Matrix
            </h3>
            <span className="text-xs bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-2 py-0.5 rounded-full font-medium ml-auto">
              Automated Peer Learning
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.peer_pairings.map((pairing, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">
                    {pairing.topic}
                  </div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold rounded-lg">
                      Mentor: {pairing.mentor_student_id}
                    </span>
                    <span className="text-xs text-slate-400">➔</span>
                    <span className="px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-400/30 text-xs font-bold rounded-lg">
                      Learner: {pairing.struggling_student_id}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 italic">
                  {pairing.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5" /> Chapter Distribution
          </h3>
          <div className="space-y-4">
            {data.chapter_distribution.map((item, idx) => {
              const max = Math.max(
                ...data.chapter_distribution.map((d) => d.count),
              );
              const pct = (item.count / max) * 100;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{item.chapter}</span>
                    <span className="text-slate-500">{item.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-500 h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5" /> Top Misconceptions
          </h3>
          <div className="space-y-4">
            {data.misconception_distribution.map((item, idx) => {
              const max = Math.max(
                ...data.misconception_distribution.map((d) => d.count),
              );
              const pct = (item.count / max) * 100;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium truncate max-w-[80%]">
                      {item.misconception}
                    </span>
                    <span className="text-slate-500">{item.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-rose-500 h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Insights Section */}
      <h3 className="text-2xl font-bold pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        Pedagogical Insights
      </h3>
      <div className="grid grid-cols-1 gap-6">
        {data.insights.map((insight, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col gap-4"
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-xs font-semibold rounded text-slate-600 dark:text-slate-300">
                    {insight.cluster_id.split("-").slice(0, 2).join("-")}
                  </span>
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 text-xs font-semibold rounded">
                    <Languages className="w-3 h-3" /> Bharat Multilingual
                    Normalized
                  </span>
                </div>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  {insight.title}
                </h4>
                <p className="text-rose-600 dark:text-rose-400 font-medium mt-1">
                  Misconception: {insight.misconception}
                </p>
              </div>

              <button
                onClick={() => handleGenerateWorksheet(insight)}
                disabled={loadingWorksheetClusterId === insight.cluster_id}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all shrink-0"
              >
                {loadingWorksheetClusterId === insight.cluster_id ? (
                  <Sparkles className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                Generate Remedial Worksheet
              </button>
            </div>

            <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-sm leading-relaxed border border-slate-100 dark:border-slate-800">
              <strong className="block mb-1 text-slate-900 dark:text-white">
                Explanation for Teacher:
              </strong>
              {insight.explanation}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-xl">
                <strong className="text-indigo-800 dark:text-indigo-300 text-sm block mb-2">
                  Diagnostic Questions
                </strong>
                <ul className="list-disc list-inside text-sm text-indigo-900/80 dark:text-indigo-200 space-y-1">
                  {insight.diagnostic_questions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 rounded-xl">
                <strong className="text-emerald-800 dark:text-emerald-300 text-sm block mb-2">
                  Revision Action Plan
                </strong>
                <ul className="list-none text-sm text-emerald-900/80 dark:text-emerald-200 space-y-2">
                  {insight.revision_plan.map((r, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-200 dark:bg-emerald-800 flex items-center justify-center text-xs font-bold shrink-0">
                        {i + 1}
                      </span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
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

function StatCard({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}
