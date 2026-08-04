"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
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
      setErrorMessage(error.message || "Failed to process file.");
      setAppState("ERROR");
    }
  };

  const handleReset = () => {
    setAppState("IDLE");
    setDashboardData(null);
    setErrorMessage("");
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center">
      {appState === "IDLE" && <FileUpload onFileSelect={handleFileSelect} />}

      {appState === "PROCESSING" && <PipelineLoader />}

      {appState === "RESULTS" && dashboardData && (
        <div className="w-full">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              Classroom Intelligence Dashboard
            </h2>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-medium transition-colors text-sm"
            >
              <RefreshCw className="w-4 h-4" /> Start Over
            </button>
          </div>
          <DashboardView data={dashboardData} />
        </div>
      )}

      {appState === "ERROR" && (
        <div className="w-full max-w-lg mt-16 p-6 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-2xl text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-rose-900 dark:text-rose-200 mb-2">
            Processing Failed
          </h3>
          <p className="text-rose-700 dark:text-rose-400 mb-6">
            {errorMessage}
          </p>
          <button
            onClick={handleReset}
            className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
