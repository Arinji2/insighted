/** biome-ignore-all lint/a11y/noStaticElementInteractions: dropzone */
/** biome-ignore-all lint/a11y/useKeyWithClickEvents: dropzone */
"use client";

import { FileText, UploadCloud } from "lucide-react";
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
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files?.[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3">Upload Class Doubts</h2>
        <p className="text-slate-500 dark:text-slate-400">
          Upload a CSV, JSON, or TXT file of raw student doubts. InsightED will
          analyze, cluster, and ground them in the NCERT curriculum.
        </p>
      </div>

      <div
        className={`relative flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-2xl transition-all duration-200 cursor-pointer ${
          dragActive
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
            : "border-slate-300 dark:border-slate-700 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.json,.txt"
          onChange={handleChange}
          className="hidden"
        />

        <div className="bg-blue-100 dark:bg-blue-900/50 p-4 rounded-full mb-4">
          <UploadCloud className="w-8 h-8 text-blue-600 dark:text-blue-400" />
        </div>
        <p className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-1">
          Drag & drop your file here
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          or click to browse from your computer
        </p>
        <div className="flex gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
            <FileText className="w-3 h-3" /> CSV
          </span>
          <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
            <FileText className="w-3 h-3" /> JSON
          </span>
          <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
            <FileText className="w-3 h-3" /> TXT
          </span>
        </div>
      </div>
    </div>
  );
}
