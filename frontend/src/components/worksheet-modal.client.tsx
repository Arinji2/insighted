"use client";

import { CheckCircle, Eye, EyeOff, FileText, Printer, X } from "lucide-react";
import { useState } from "react";

type RemedialWorksheet = {
  cluster_id: string;
  topic: string;
  misconception: string;
  questions: string[];
  answers: string[];
};

export default function WorksheetModal({
  worksheet,
  onClose,
}: {
  worksheet: RemedialWorksheet;
  onClose: () => void;
}) {
  const [showAnswers, setShowAnswers] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center print:bg-white print:border-none">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
              <FileText className="w-4 h-4" /> Remedial Intervention Practice
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {worksheet.topic}
            </h2>
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">
              Target Misconception: {worksheet.misconception}
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={() => setShowAnswers(!showAnswers)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
            >
              {showAnswers ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              {showAnswers ? "Hide Solutions" : "Show Solutions"}
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 print:p-0">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 print:border-slate-300">
            <p className="text-xs text-slate-500">
              <strong>Instructions:</strong> Solve the following 5 diagnostic
              questions. Show complete steps for full credit.
            </p>
          </div>

          <div className="space-y-6">
            {worksheet.questions.map((q, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800/80 print:bg-white print:border-slate-300"
              >
                <p className="font-semibold text-slate-900 dark:text-white text-base mb-2">
                  Q{idx + 1}. {q}
                </p>
                <div className="h-16 border-b border-dashed border-slate-200 dark:border-slate-700 print:h-24"></div>

                {showAnswers && (
                  <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-xs text-emerald-900 dark:text-emerald-200 animate-in fade-in duration-150">
                    <strong className="flex items-center gap-1 mb-1 text-emerald-700 dark:text-emerald-400 font-bold">
                      <CheckCircle className="w-3.5 h-3.5" /> Solution / Key:
                    </strong>
                    {worksheet.answers[idx]}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
