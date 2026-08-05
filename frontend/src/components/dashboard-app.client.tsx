"use client";

import { useState } from "react";
import { runFullPipeline } from "@/actions/pipeline.action";
import DashboardView from "./dashboard-view.client";
import FileUpload from "./file-upload.client";
import PipelineLoader from "./pipeline-loader.client";

type AppState = "IDLE" | "PROCESSING" | "RESULTS" | "ERROR";

export default function DashboardApp() {
  const [appState, setAppState] = useState<AppState>("IDLE");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleFileSelect = async (file: File) => {
    setAppState("PROCESSING");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const data = await runFullPipeline(formData);
      setDashboardData(data);
      setAppState("RESULTS");
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to process query dataset.");
      setAppState("ERROR");
    }
  };

  const handleReset = () => {
    setAppState("IDLE");
    setDashboardData(null);
    setErrorMessage("");
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center p-6 md:p-10">
      {appState === "IDLE" && <FileUpload onFileSelect={handleFileSelect} />}

      {appState === "PROCESSING" && <PipelineLoader />}

      {appState === "RESULTS" && dashboardData && (
        <div className="w-full space-y-6">
          <div className="flex justify-end">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl bg-[var(--surface-container-high)] px-4 py-2 font-bold font-mono-data text-[var(--on-surface)] text-xs uppercase shadow-sm transition-all hover:bg-[var(--surface-variant)] active:scale-95"
            >
              <span className="material-symbols-outlined text-base">
                refresh
              </span>{" "}
              Start Over
            </button>
          </div>
          <DashboardView data={dashboardData} />
        </div>
      )}

      {appState === "ERROR" && (
        <div className="my-auto w-full max-w-lg rounded-2xl border border-[var(--error)]/40 bg-[var(--error-container)]/20 p-8 text-center">
          <span className="material-symbols-outlined mb-2 text-4xl text-[var(--error)]">
            warning
          </span>
          <h3 className="mb-2 font-bold font-display text-[var(--on-surface)] text-xl">
            Processing Failed
          </h3>
          <p className="mb-6 text-[var(--on-surface-variant)] text-sm">
            {errorMessage}
          </p>
          <button
            onClick={handleReset}
            className="rounded-xl bg-[var(--error)] px-6 py-2.5 font-bold font-mono-data text-white text-xs uppercase shadow-md transition-all active:scale-95"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
