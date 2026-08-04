"use client";

import {
  AlertTriangle,
  BookOpen,
  FileQuestion,
  Lightbulb,
  Network,
  Users,
} from "lucide-react";

// Types mapping to backend schema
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
};

export default function DashboardView({ data }: { data: DashboardData }) {
  return (
    <div className="w-full space-y-6 animate-in slide-in-from-bottom-8 fade-in duration-700">
      {/* Top Summary Cards */}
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

      {/* Charts / Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chapters */}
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

        {/* Misconceptions */}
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

      {/* AI Insights List */}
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
                <span className="inline-block px-2 py-1 bg-slate-100 dark:bg-slate-800 text-xs font-semibold rounded mb-2 text-slate-600 dark:text-slate-300">
                  {insight.cluster_id.split("-").slice(0, 2).join("-")}
                </span>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  {insight.title}
                </h4>
                <p className="text-rose-600 dark:text-rose-400 font-medium mt-1">
                  Misconception: {insight.misconception}
                </p>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">
                  Confidence
                </span>
                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                  {(insight.confidence * 100).toFixed(0)}%
                </span>
              </div>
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
