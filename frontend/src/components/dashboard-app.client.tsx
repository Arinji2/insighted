"use client";

import { useState } from "react";
import DashboardView from "./dashboard-view.client";
import FileUpload from "./file-upload.client";
import PipelineLoader from "./pipeline-loader.client";

type AppState = "IDLE" | "PROCESSING" | "RESULTS" | "ERROR";

export type PipelineState = {
  stage: number;
  message: string;
  sneakPeeks: Array<{ title: string; misconception: string }>;
};

export default function DashboardApp() {
  const [appState, setAppState] = useState<AppState>("IDLE");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [pipelineState, setPipelineState] = useState<PipelineState>({
    stage: 0,
    message: "Initializing...",
    sneakPeeks: [],
  });

  const handleFileSelect = async (file: File) => {
    setAppState("PROCESSING");
    setPipelineState({ stage: 0, message: "Initializing...", sneakPeeks: [] });

    try {
      const formData = new FormData();
      formData.append("file", file);

      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

      const response = await fetch(`${backendUrl}/api/pipeline/run-stream`, {
        method: "POST",
        body: formData,
      });

      if (!response.body) throw new Error("No response body received");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";

        for (const part of parts) {
          if (part.startsWith("data: ")) {
            const dataStr = part.replace("data: ", "");
            const data = JSON.parse(dataStr);

            if (data.error) throw new Error(data.error);

            if (data.result) {
              setPipelineState((prev) => ({
                ...prev,
                stage: 7,
                message: "Finalizing Dashboard & Generating Matrix...",
              }));

              setTimeout(() => {
                setDashboardData(data.result);
                setAppState("RESULTS");
              }, 1200);
            } else {
              setPipelineState((prev) => {
                const newPeeks = data.sneak_peek
                  ? [data.sneak_peek, ...prev.sneakPeeks].slice(0, 3)
                  : prev.sneakPeeks;
                return {
                  stage: data.stage,
                  message: data.message || prev.message,
                  sneakPeeks: newPeeks,
                };
              });
            }
          }
        }
      }
    } catch (error: unknown) {
      setErrorMessage(
        (error as Error).message || "Failed to process query dataset.",
      );
      setAppState("ERROR");
    }
  };

  const handleReset = () => {
    setAppState("IDLE");
    setDashboardData(null);
    setErrorMessage("");
    setPipelineState({ stage: 0, message: "Initializing...", sneakPeeks: [] });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center p-6 md:p-10">
      {appState === "IDLE" && <FileUpload onFileSelect={handleFileSelect} />}

      {appState === "PROCESSING" && <PipelineLoader state={pipelineState} />}

      {appState === "RESULTS" && dashboardData && (
        <div className="w-full space-y-6">
          <div className="fade-in flex animate-in justify-end duration-700">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl bg-(--surface-container-high) px-4 py-2 font-bold font-mono-data text-(--on-surface) text-xs uppercase shadow-sm transition-all hover:bg-(--surface-variant) active:scale-95"
            >
              <span className="material-symbols-outlined text-base">
                refresh
              </span>{" "}
              Start Over
            </button>
          </div>
          <DashboardView data={dashboardData as any} />
        </div>
      )}

      {appState === "ERROR" && (
        <div className="zoom-in-95 my-auto w-full max-w-lg animate-in rounded-2xl border border-(--error)/40 bg-(--error-container)/20 p-8 text-center">
          <span className="material-symbols-outlined mb-2 text-(--error) text-4xl">
            warning
          </span>
          <h3 className="mb-2 font-bold font-display text-(--on-surface) text-xl">
            Processing Failed
          </h3>
          <p className="mb-6 text-(--on-surface-variant) text-sm">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl bg-(--error) px-6 py-2.5 font-bold font-mono-data text-white text-xs uppercase shadow-md transition-all active:scale-95"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
