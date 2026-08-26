"use client";

import React, { useState } from "react";
import { Student, Subject, GradeRule, Institution } from "@/types/marksheet";
import { calculateStudentResult } from "@/lib/calculator";
import {
  downloadAsPDF, downloadAsPNG, downloadAsJSON,
  downloadAsCSV, downloadAsXLSX,
} from "@/lib/downloader";
import {
  CheckCircle2, AlertCircle, Download, Upload,
  FileSpreadsheet, FileJson2, Database,
} from "lucide-react";

interface ImportExportProps {
  students: Student[];
  subjects: Subject[];
  gradeRules: GradeRule[];
  institution: Institution;
  onImportData: (data: {
    students?: Student[];
    subjects?: Subject[];
    gradeRules?: GradeRule[];
    institution?: Institution;
  }) => void;
}

export const ImportExport: React.FC<ImportExportProps> = ({
  students, subjects, gradeRules, institution, onImportData,
}) => {
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const notify = (type: "success" | "error", text: string) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 4000);
  };

  const results = students.map((s) => calculateStudentResult(s, subjects, gradeRules));

  const handleJSONExport = async () => {
    setLoading("json");
    try {
      downloadAsJSON({ version: "1.0", exportedAt: new Date().toISOString(), institution, subjects, gradeRules, students }, "marksheet-backup");
      notify("success", "JSON backup downloaded successfully.");
    } catch { notify("error", "Export failed."); }
    setLoading(null);
  };

  const handleCSVExport = async () => {
    setLoading("csv");
    try {
      downloadAsCSV(students, subjects, results, "marksheet-results");
      notify("success", "CSV results file downloaded.");
    } catch { notify("error", "Export failed."); }
    setLoading(null);
  };

  const handleXLSXExport = async () => {
    setLoading("xlsx");
    try {
      await downloadAsXLSX(students, subjects, results, institution, "marksheet-results");
      notify("success", "Excel workbook downloaded.");
    } catch { notify("error", "Export failed."); }
    setLoading(null);
  };

  const handleJSONImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (parsed.students && parsed.subjects) {
          onImportData(parsed);
          notify("success", `Imported ${parsed.students.length} students and ${parsed.subjects.length} subjects.`);
        } else {
          notify("error", "Invalid backup file — missing students or subjects.");
        }
      } catch { notify("error", "Failed to parse JSON file."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleCSVTemplateDownload = () => {
    let headers = "FullName,RollNumber,RegistrationNumber,ClassName,Section,DaysPresent,TotalWorkingDays";
    subjects.forEach((s) => {
      headers += `,${s.code}_Theory,${s.code}_Practical,${s.code}_Internal`;
    });
    const sampleRow = `Jane Doe,104,REG-2026-004,Grade 12,A,180,200${subjects
      .map((s) => `,${Math.floor(s.theoryMaximum * 0.7)},${Math.floor(s.practicalMaximum * 0.7)},${Math.floor(s.internalMaximum * 0.7)}`)
      .join("")}`;
    const blob = new Blob([`${headers}\n${sampleRow}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "student_import_template.csv"; a.click();
    URL.revokeObjectURL(url);
    notify("success", "CSV template downloaded — fill it in and re-upload.");
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const lines = (ev.target?.result as string).split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) { notify("error", "CSV must have a header row and at least 1 student."); return; }
        const headers = lines[0].split(",").map((h) => h.trim());
        const imported: Student[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",").map((c) => c.trim());
          if (cols.length < 7) continue;
          const subjectsMarks = subjects.map((sub) => ({
            subjectId: sub.id,
            theory:   Number(cols[headers.indexOf(`${sub.code}_Theory`)] ?? 0)   || 0,
            practical: Number(cols[headers.indexOf(`${sub.code}_Practical`)] ?? 0) || 0,
            internal: Number(cols[headers.indexOf(`${sub.code}_Internal`)] ?? 0)  || 0,
            absent: false,
          }));
          imported.push({
            id: `stu-csv-${Date.now()}-${i}`,
            fullName: cols[0], rollNumber: cols[1], registrationNumber: cols[2],
            className: cols[3], section: cols[4],
            daysPresent: Number(cols[5]) || 180, totalWorkingDays: Number(cols[6]) || 200,
            admissionNumber: `ADM-${9000 + i}`, guardianName: "Guardian",
            academicYear: "2025-2026", examination: "Annual Board Examination 2026",
            dateOfBirth: "2008-01-01", subjectsMarks,
            createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
          });
        }
        if (imported.length > 0) {
          onImportData({ students: [...students, ...imported] });
          notify("success", `Imported ${imported.length} student records from CSV.`);
        } else {
          notify("error", "No valid student rows found in CSV.");
        }
      } catch { notify("error", "Failed to parse CSV."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-4 animate-slideUp max-w-3xl">
      {msg && (
        <div className={`flex items-center gap-2 rounded-xl border p-4 text-xs font-semibold animate-fadeIn ${
          msg.type === "success"
            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
            : "border-red-500/25 bg-red-500/10 text-red-400"
        }`}>
          {msg.type === "success"
            ? <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            : <AlertCircle className="h-4 w-4 flex-shrink-0" />}
          {msg.text}
        </div>
      )}

      {/* Export Section */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/[0.06]">
          <div className="h-8 w-8 rounded-lg bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
            <Download className="h-4 w-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Export Data</h3>
            <p className="text-xs text-slate-500 mt-0.5">Download your full dataset in multiple formats.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={handleJSONExport}
            disabled={!!loading}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/[0.07] bg-slate-900/60 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all group"
          >
            <FileJson2 className="h-7 w-7 text-indigo-400 group-hover:scale-110 transition-transform" />
            <div className="text-center">
              <p className="text-xs font-bold text-slate-200">JSON Backup</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Full database backup</p>
            </div>
            {loading === "json" && <div className="h-3 w-3 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />}
          </button>

          <button
            onClick={handleCSVExport}
            disabled={!!loading}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/[0.07] bg-slate-900/60 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all group"
          >
            <FileSpreadsheet className="h-7 w-7 text-emerald-400 group-hover:scale-110 transition-transform" />
            <div className="text-center">
              <p className="text-xs font-bold text-slate-200">CSV Results</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Student marks & grades</p>
            </div>
            {loading === "csv" && <div className="h-3 w-3 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />}
          </button>

          <button
            onClick={handleXLSXExport}
            disabled={!!loading}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/[0.07] bg-slate-900/60 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all group"
          >
            <Database className="h-7 w-7 text-amber-400 group-hover:scale-110 transition-transform" />
            <div className="text-center">
              <p className="text-xs font-bold text-slate-200">Excel Workbook</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Summary + detailed sheets</p>
            </div>
            {loading === "xlsx" && <div className="h-3 w-3 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />}
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/[0.06]">
          <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/25 flex items-center justify-center">
            <Upload className="h-4 w-4 text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Import Data</h3>
            <p className="text-xs text-slate-500 mt-0.5">Restore from backup or bulk import students via CSV.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* JSON Restore */}
          <div className="rounded-xl border border-white/[0.07] bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FileJson2 className="h-4 w-4 text-indigo-400" />
              <p className="text-xs font-bold text-slate-200">Restore from JSON Backup</p>
            </div>
            <p className="text-[10px] text-slate-600 leading-relaxed">
              Imports students, subjects, grade rules and institution data from a previously exported JSON backup file.
            </p>
            <label className="btn-ghost cursor-pointer w-full justify-center">
              <Upload className="h-3.5 w-3.5" />
              Select JSON File
              <input type="file" accept=".json" onChange={handleJSONImport} className="hidden" />
            </label>
          </div>

          {/* CSV Import */}
          <div className="rounded-xl border border-white/[0.07] bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              <p className="text-xs font-bold text-slate-200">Bulk CSV Student Import</p>
            </div>
            <p className="text-[10px] text-slate-600 leading-relaxed">
              Download the pre-configured CSV template with your subject columns, fill in student marks, then upload.
            </p>
            <div className="flex gap-2">
              <button onClick={handleCSVTemplateDownload} className="btn-ghost text-[10px] flex-1 justify-center">
                <Download className="h-3 w-3" />
                Template
              </button>
              <label className="btn-primary text-[10px] cursor-pointer flex-1 justify-center flex items-center gap-1.5">
                <Upload className="h-3 w-3" />
                Upload CSV
                <input type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
