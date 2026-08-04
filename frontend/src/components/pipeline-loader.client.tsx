"use client";

import { CheckCircle2, CircleDashed } from "lucide-react";
import { useEffect, useState } from "react";

const STAGES = [
  "Parsing Input Formats",
  "Extracting Metadata (Gemini Flash)",
  "Generating Semantic Embeddings",
  "Clustering Concepts (HDBSCAN)",
  "Grounding via NCERT Knowledge Base",
  "Reasoning Classroom Insights",
  "Aggregating Dashboard Metrics",
];

export default function PipelineLoader() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage((prev) => {
        if (prev < STAGES.length - 1) return prev + 1;
        return prev;
      });
    }, 2500); // Advances every 2.5s

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto mt-16 p-8 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-500">
      <h3 className="text-xl font-bold text-center mb-8 text-slate-800 dark:text-white">
        Processing Pipeline
      </h3>
      <div className="space-y-4">
        {STAGES.map((stage, index) => {
          const isCompleted = index < currentStage;
          const isActive = index === currentStage;
          const isPending = index > currentStage;

          return (
            <div
              key={stage}
              className={`flex items-center gap-3 transition-opacity duration-300 ${isPending ? "opacity-40" : "opacity-100"}`}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
              ) : isActive ? (
                <CircleDashed className="w-5 h-5 text-blue-500 shrink-0 animate-spin" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-700 shrink-0" />
              )}
              <span
                className={`text-sm font-medium ${isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"}`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-8 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-500 ease-out"
          style={{
            width: `${Math.max(5, (currentStage / (STAGES.length - 1)) * 100)}%`,
          }}
        />
      </div>
    </div>
  );
}
