"use client";

import React, { useState, useCallback } from "react";
import {
  Student, Subject, GradeRule, Institution,
  MarksheetTemplateId, MarksheetTemplateOption,
} from "@/types/marksheet";
import { calculateStudentResult } from "@/lib/calculator";
import {
  ClassicTemplate, ModernTemplate, MinimalTemplate,
  FormalTemplate, CompactTemplate,
} from "./MarksheetTemplates";
import {
  downloadAsPDF, downloadAsPNG, downloadAsJSON,
  downloadAsCSV, downloadAsXLSX,
} from "@/lib/downloader";
import {
  X, Printer, ChevronLeft, ChevronRight, Layers,
  FileDown, ImageDown, FileJson2, FileSpreadsheet,
  TableProperties, CheckCircle2, AlertCircle,
} from "lucide-react";

const TEMPLATES: MarksheetTemplateOption[] = [
  { id: "classic",  name: "Classic",  description: "Traditional double-border academic layout", previewColor: "bg-indigo-700" },
  { id: "modern",   name: "Modern",   description: "Sleek gradient header with metric tiles",    previewColor: "bg-blue-600" },
  { id: "minimal",  name: "Minimal",  description: "Clean monospace high-contrast layout",       previewColor: "bg-slate-700" },
  { id: "formal",   name: "Formal",   description: "Certificate-style with golden tones",         previewColor: "bg-amber-700" },
  { id: "compact",  name: "Compact",  description: "Dense layout for batch printing",             previewColor: "bg-teal-700" },
];

const DOWNLOAD_FORMATS = [
  { id: "pdf",  label: "PDF",   icon: FileDown,      color: "text-rose-400",   tip: "Download as PDF (A4)" },
  { id: "png",  label: "PNG",   icon: ImageDown,     color: "text-sky-400",    tip: "Download as PNG image" },
  { id: "json", label: "JSON",  icon: FileJson2,     color: "text-indigo-400", tip: "Export data as JSON" },
  { id: "csv",  label: "CSV",   icon: FileSpreadsheet, color: "text-emerald-400", tip: "Export marks as CSV" },
  { id: "xlsx", label: "Excel", icon: TableProperties, color: "text-amber-400", tip: "Export as Excel workbook" },
];

interface MarksheetPreviewModalProps {
  students: Student[];
  subjects: Subject[];
  gradeRules: GradeRule[];
  institution: Institution;
  selectedStudentId?: string | null;
  onClose: () => void;
}

export const MarksheetPreviewModal: React.FC<MarksheetPreviewModalProps> = ({
  students, subjects, gradeRules, institution,
  selectedStudentId, onClose,
}) => {
  const [template, setTemplate]   = useState<MarksheetTemplateId>("modern");
  const [isBulk, setIsBulk]       = useState(selectedStudentId === null);
  const [currentIdx, setIdx]       = useState(() => {
    if (selectedStudentId) {
      const i = students.findIndex((s) => s.id === selectedStudentId);
      return i >= 0 ? i : 0;
    }
    return 0;
  });
  const [loading, setLoading]     = useState<string | null>(null);
  const [notification, setNote]   = useState<{ type: "success" | "error"; text: string } | null>(null);

  const currentStudent = students[currentIdx] ?? students[0];
  const results = students.map((s) => calculateStudentResult(s, subjects, gradeRules));

  const notify = (type: "success" | "error", text: string) => {
    setNote({ type, text });
    setTimeout(() => setNote(null), 3500);
  };

  const handleDownload = useCallback(async (format: string) => {
    setLoading(format);
    try {
      const elementId = isBulk ? "bulk-print-area" : "single-print-area";
      const studentName = currentStudent.fullName.replace(/\s+/g, "_");
      const filename = isBulk
        ? `all_marksheets_${institution.name.replace(/\s+/g, "_")}`
        : `marksheet_${studentName}_${currentStudent.rollNumber}`;

      switch (format) {
        case "pdf":
          await downloadAsPDF(elementId, filename);
          break;
        case "png":
          await downloadAsPNG(elementId, filename);
          break;
        case "json":
          downloadAsJSON(
            isBulk
              ? { institution, subjects, gradeRules, students }
              : { institution, subjects, gradeRules, student: currentStudent, result: results[currentIdx] },
            filename
          );
          break;
        case "csv":
          downloadAsCSV(
            isBulk ? students : [currentStudent],
            subjects,
            isBulk ? results : [results[currentIdx]],
            filename
          );
          break;
        case "xlsx":
          await downloadAsXLSX(
            isBulk ? students : [currentStudent],
            subjects,
            isBulk ? results : [results[currentIdx]],
            institution,
            filename
          );
          break;
      }
      notify("success", `${format.toUpperCase()} downloaded successfully.`);
    } catch (err) {
      notify("error", `Download failed: ${String(err)}`);
    }
    setLoading(null);
  }, [isBulk, currentStudent, currentIdx, students, results, subjects, gradeRules, institution]);

  const renderTemplate = (student: Student) => {
    const result = calculateStudentResult(student, subjects, gradeRules);
    const props = { student, institution, result };
    switch (template) {
      case "classic":  return <ClassicTemplate  {...props} />;
      case "modern":   return <ModernTemplate   {...props} />;
      case "minimal":  return <MinimalTemplate  {...props} />;
      case "formal":   return <FormalTemplate   {...props} />;
      case "compact":  return <CompactTemplate  {...props} />;
      default:         return <ModernTemplate   {...props} />;
    }
  };

  if (students.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-md overflow-hidden">

      {/* Control Bar */}
      <div className="no-print flex-shrink-0 border-b border-white/[0.06] bg-slate-950/95 px-4 py-3">
        <div className="max-w-screen-xl mx-auto flex flex-wrap items-center justify-between gap-3">

          {/* Left: View Toggle + Navigator */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsBulk(!isBulk)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                isBulk
                  ? "border-indigo-500/35 bg-indigo-500/15 text-indigo-300"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {isBulk ? "All Students" : "Single View"}
            </button>

            {!isBulk && students.length > 1 && (
              <div className="flex items-center rounded-lg border border-white/10 bg-white/5">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setIdx((i) => Math.max(0, i - 1))}
                  className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="border-x border-white/10 px-3 py-1">
                  <p className="text-xs font-bold text-white">{currentStudent.fullName}</p>
                  <p className="text-[10px] text-slate-500 font-mono">Roll #{currentStudent.rollNumber} &bull; {currentIdx + 1}/{students.length}</p>
                </div>
                <button
                  disabled={currentIdx === students.length - 1}
                  onClick={() => setIdx((i) => Math.min(students.length - 1, i + 1))}
                  className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Center: Template Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/80 rounded-xl border border-white/[0.06] p-1">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  template === t.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${t.previewColor}`} />
                {t.name}
              </button>
            ))}
          </div>

          {/* Right: Downloads + Print + Close */}
          <div className="flex items-center gap-2">
            {/* Download Format Buttons */}
            {DOWNLOAD_FORMATS.map(({ id, label, icon: Icon, color, tip }) => (
              <button
                key={id}
                onClick={() => handleDownload(id)}
                disabled={!!loading}
                className="btn-icon relative group"
                data-tooltip={tip}
              >
                {loading === id
                  ? <div className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  : <Icon className={`h-3.5 w-3.5 ${color}`} />
                }
              </button>
            ))}

            <div className="w-px h-6 bg-white/10 mx-1" />

            <button
              onClick={() => window.print()}
              className="btn-primary"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>

            <button onClick={onClose} className="btn-icon">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mt-2 mx-auto max-w-screen-xl flex items-center gap-2 rounded-lg border p-2.5 text-xs font-medium animate-fadeIn ${
            notification.type === "success"
              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
              : "border-red-500/25 bg-red-500/10 text-red-400"
          }`}>
            {notification.type === "success"
              ? <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" />
              : <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />}
            {notification.text}
          </div>
        )}
      </div>

      {/* Print Area (scrollable on screen, printed clean) */}
      <div className="flex-1 overflow-y-auto bg-slate-900/50 p-6 sm:p-10">
        {isBulk ? (
          <div id="bulk-print-area" className="space-y-8">
            {students.map((s) => (
              <div key={s.id} className="page-break-after">
                {renderTemplate(s)}
              </div>
            ))}
          </div>
        ) : (
          <div id="single-print-area">
            {renderTemplate(currentStudent)}
          </div>
        )}
      </div>
    </div>
  );
};
