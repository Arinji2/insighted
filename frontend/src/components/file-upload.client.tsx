/** biome-ignore-all lint/a11y/useSemanticElements: dropzone */
"use client";

import { useRef, useState } from "react";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
}

export default function FileUpload({ onFileSelect }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) onFileSelect(e.dataTransfer.files[0]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files?.[0]) onFileSelect(e.target.files[0]);
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-1 flex-col gap-6 py-8">
      {/* Information / Context Card */}
      <div className="relative overflow-hidden rounded-xl border border-(--outline-variant) bg-(--surface-container-lowest) p-5 shadow-sm">
        <div className="absolute top-0 bottom-0 left-0 w-1 bg-(--tertiary)"></div>
        <div className="flex items-start gap-4">
          <div className="shrink-0 rounded-full bg-(--surface-container-high) p-2.5 text-(--primary)">
            <span className="material-symbols-outlined fill">info</span>
          </div>
          <div>
            <h3 className="mb-1 font-bold font-mono-data text-(--on-surface) text-xs uppercase tracking-wider">
              AI Pipeline Requirements & Bharat Multilingual Processing
            </h3>
            <p className="text-(--on-surface-variant) text-sm leading-relaxed">
              InsightED processes unstructured student queries to generate
              actionable classroom intelligence. Upload transcripts, chat logs,
              or assignment data. The AI supports multi-lingual normalization,
              expertly handling doubts expressed in{" "}
              <span className="font-semibold text-(--on-surface)">
                English, Hinglish, and regional dialects
              </span>
              .
            </p>
          </div>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        className={`group relative flex min-h-96 flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-(--surface-container-lowest) p-8 transition-all duration-300 ${
          dragActive
            ? "border-(--primary) bg-blue-500/10"
            : "border-(--outline-variant) hover:border-(--primary) hover:bg-blue-500/5"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.json,.txt"
          onChange={handleChange}
          className="hidden"
        />

        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-(--surface-container-highest) shadow-sm transition-transform duration-300 group-hover:scale-110">
          <span className="material-symbols-outlined text-(--primary) text-4xl">
            upload_file
          </span>
        </div>

        <h3 className="mb-2 font-bold font-display text-(--on-surface) text-2xl">
          Drag & Drop Student Queries Here
        </h3>
        <p className="mb-6 max-w-sm text-center text-(--on-surface-variant) text-sm">
          Upload raw query dataset to initiate semantic clustering & NCERT
          grounding.
        </p>

        <div className="mb-8 flex flex-wrap justify-center gap-3">
          <span className="inline-flex items-center rounded-full border border-(--outline-variant)/40 bg-(--surface-container-high) px-3 py-1 font-mono-data font-semibold text-(--primary) text-xs">
            .CSV
          </span>
          <span className="inline-flex items-center rounded-full border border-(--outline-variant)/40 bg-(--surface-container-high) px-3 py-1 font-mono-data font-semibold text-(--primary) text-xs">
            .JSON
          </span>
          <span className="inline-flex items-center rounded-full border border-(--outline-variant)/40 bg-(--surface-container-high) px-3 py-1 font-mono-data font-semibold text-(--primary) text-xs">
            .TXT
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="flex items-center gap-2 rounded-xl bg-(--primary) px-6 py-3 font-bold font-mono-data text-white text-xs uppercase tracking-wider shadow-md transition-all hover:bg-(--primary)/90 active:scale-95"
        >
          <span>Browse Files</span>
          <span className="material-symbols-outlined text-sm">search</span>
        </button>
      </div>
    </div>
  );
}
