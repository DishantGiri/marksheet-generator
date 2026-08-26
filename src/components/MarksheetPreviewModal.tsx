"use client";

import React, { useState, useCallback } from "react";
import {
  Student, Subject, GradeRule, Institution,
  MarksheetTemplateId, MarksheetTemplateOption,
} from "@/types/marksheet";
import { calculateStudentResult } from "@/lib/calculator";
import {
  ClassicTemplate, ModernTemplate, MinimalTemplate,
  FormalTemplate, CompactTemplate, UniversityTemplate,
  NepalBoardTemplate, TranscriptTemplate, ReportCardTemplate,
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
  { id: "classic",    name: "Classic",     description: "Traditional double-border academic layout", previewColor: "bg-indigo-600" },
  { id: "modern",     name: "Modern",      description: "Sleek gradient header with metric tiles",    previewColor: "bg-blue-600" },
  { id: "minimal",    name: "Minimal",     description: "Clean monospace high-contrast layout",       previewColor: "bg-slate-700" },
  { id: "formal",     name: "Formal",      description: "Certificate-style with golden tones",         previewColor: "bg-amber-700" },
  { id: "compact",    name: "Compact",     description: "Dense layout for batch printing",             previewColor: "bg-teal-600" },
  { id: "university", name: "University",  description: "Corporate banner with comments column",      previewColor: "bg-orange-600" },
  { id: "nepal_board", name: "Board / SLC", description: "Official Govt Board layout with divisions",  previewColor: "bg-sky-700" },
  { id: "transcript", name: "Transcript",  description: "Star watermark & grade scale legend",        previewColor: "bg-purple-600" },
  { id: "report_card", name: "Report Card", description: "Curved emblem cutout with behavior summary", previewColor: "bg-emerald-600" },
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
      case "classic":     return <ClassicTemplate     {...props} />;
      case "modern":      return <ModernTemplate      {...props} />;
      case "minimal":     return <MinimalTemplate     {...props} />;
      case "formal":      return <FormalTemplate      {...props} />;
      case "compact":     return <CompactTemplate     {...props} />;
      case "university":  return <UniversityTemplate  {...props} />;
      case "nepal_board": return <NepalBoardTemplate  {...props} />;
      case "transcript":  return <TranscriptTemplate  {...props} />;
      case "report_card": return <ReportCardTemplate  {...props} />;
      default:            return <ModernTemplate      {...props} />;
    }
  };

  if (students.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden" style={{ background: "rgb(var(--bg-page))" }}>

      {/* Control Bar */}
      <div className="no-print flex-shrink-0 border-b px-4 py-3" style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-card))" }}>
        <div className="max-w-screen-xl mx-auto flex flex-wrap items-center justify-between gap-3">

          {/* Left: View Toggle + Navigator */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsBulk(!isBulk)}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
              style={isBulk
                ? { borderColor: "rgba(99,102,241,0.3)", background: "rgba(99,102,241,0.1)", color: "#6366f1" }
                : { borderColor: "rgb(var(--border))", background: "rgb(var(--bg-input))", color: "rgb(var(--fg-muted))" }
              }
            >
              <Layers className="h-3.5 w-3.5" />
              {isBulk ? "All Students" : "Single View"}
            </button>

            {!isBulk && students.length > 1 && (
              <div className="flex items-center rounded-lg border" style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-input))" }}>
                <button disabled={currentIdx === 0} onClick={() => setIdx(i => Math.max(0, i - 1))}
                  className="p-1.5 disabled:opacity-30 transition-colors" style={{ color: "rgb(var(--fg-muted))" }}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="border-x px-3 py-1" style={{ borderColor: "rgb(var(--border))" }}>
                  <p className="text-xs font-bold" style={{ color: "rgb(var(--fg))" }}>{currentStudent.fullName}</p>
                  <p className="text-[10px] font-mono" style={{ color: "rgb(var(--fg-muted))" }}>Roll #{currentStudent.rollNumber} · {currentIdx + 1}/{students.length}</p>
                </div>
                <button disabled={currentIdx === students.length - 1} onClick={() => setIdx(i => Math.min(students.length - 1, i + 1))}
                  className="p-1.5 disabled:opacity-30 transition-colors" style={{ color: "rgb(var(--fg-muted))" }}>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Center: Template Switcher */}
          <div className="flex items-center gap-1 rounded-xl border p-1" style={{ background: "rgb(var(--bg-page))", borderColor: "rgb(var(--border))" }}>
            {TEMPLATES.map((t) => (
              <button key={t.id} onClick={() => setTemplate(t.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${template === t.id ? "bg-indigo-500 text-white shadow-sm" : ""}`}
                style={template !== t.id ? { color: "rgb(var(--fg-muted))" } : undefined}>
                <span className={`h-2 w-2 rounded-full ${t.previewColor}`} />
                {t.name}
              </button>
            ))}
          </div>

          {/* Right: Downloads + Print + Close */}
          <div className="flex items-center gap-2">
            {DOWNLOAD_FORMATS.map(({ id, label, icon: Icon, color, tip }) => (
              <button key={id} onClick={() => handleDownload(id)} disabled={!!loading} className="btn-icon relative group" data-tooltip={tip}>
                {loading === id
                  ? <div className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  : <Icon className={`h-3.5 w-3.5 ${color}`} />}
              </button>
            ))}
            <div className="w-px h-6 mx-1" style={{ background: "rgb(var(--border))" }} />
            <button onClick={() => window.print()} className="btn-primary"><Printer className="h-3.5 w-3.5" />Print</button>
            <button onClick={onClose} className="btn-icon"><X className="h-4 w-4" /></button>
          </div>
        </div>

        {notification && (
          <div className="mt-2 mx-auto max-w-screen-xl flex items-center gap-2 rounded-lg border p-2.5 text-xs font-medium animate-fadeIn"
            style={notification.type === "success"
              ? { borderColor: "rgba(16,185,129,0.25)", background: "rgba(16,185,129,0.08)", color: "#059669" }
              : { borderColor: "rgba(239,68,68,0.25)",  background: "rgba(239,68,68,0.08)",  color: "#dc2626" }}>
            {notification.type === "success" ? <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />}
            {notification.text}
          </div>
        )}
      </div>

      {/* Print Area */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-10" style={{ background: "rgb(var(--bg-page))" }}>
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
