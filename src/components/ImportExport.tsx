"use client";

import React, { useState } from "react";
import { Student, Subject, GradeRule, Institution } from "@/types/marksheet";
import { calculateStudentResult } from "@/lib/calculator";
import { downloadAsPDF, downloadAsPNG, downloadAsJSON, downloadAsCSV, downloadAsXLSX } from "@/lib/downloader";
import { CheckCircle2, AlertCircle, Download, Upload, FileSpreadsheet, FileJson2, Database } from "lucide-react";

interface ImportExportProps {
  students: Student[];
  subjects: Subject[];
  gradeRules: GradeRule[];
  institution: Institution;
  onImportData: (data: { students?: Student[]; subjects?: Subject[]; gradeRules?: GradeRule[]; institution?: Institution }) => void;
}

export const ImportExport: React.FC<ImportExportProps> = ({
  students, subjects, gradeRules, institution, onImportData,
}) => {
  const [msg,     setMsg]     = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const notify = (type: "success" | "error", text: string) => {
    setMsg({ type, text }); setTimeout(() => setMsg(null), 4000);
  };
  const results = students.map(s => calculateStudentResult(s, subjects, gradeRules));

  const handleJSONExport = async () => {
    setLoading("json");
    try { downloadAsJSON({ version: "1.0", exportedAt: new Date().toISOString(), institution, subjects, gradeRules, students }, "marksheet-backup"); notify("success", "JSON backup downloaded."); }
    catch { notify("error", "Export failed."); }
    setLoading(null);
  };
  const handleCSVExport = async () => {
    setLoading("csv");
    try { downloadAsCSV(students, subjects, results, "marksheet-results"); notify("success", "CSV results downloaded."); }
    catch { notify("error", "Export failed."); }
    setLoading(null);
  };
  const handleXLSXExport = async () => {
    setLoading("xlsx");
    try { await downloadAsXLSX(students, subjects, results, institution, "marksheet-results"); notify("success", "Excel workbook downloaded."); }
    catch { notify("error", "Export failed."); }
    setLoading(null);
  };

  const handleJSONImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (parsed.students && parsed.subjects) { onImportData(parsed); notify("success", `Imported ${parsed.students.length} students.`); }
        else notify("error", "Invalid backup file.");
      } catch { notify("error", "Failed to parse JSON."); }
    };
    reader.readAsText(file); e.target.value = "";
  };

  const handleCSVTemplate = () => {
    let h = "FullName,RollNumber,RegistrationNumber,ClassName,Section,DaysPresent,TotalWorkingDays";
    subjects.forEach(s => { h += `,${s.code}_Theory,${s.code}_Practical,${s.code}_Internal`; });
    const row = `Jane Doe,104,REG-2026-004,Grade 12,A,180,200${subjects.map(s => `,${Math.floor(s.theoryMaximum * 0.7)},${Math.floor(s.practicalMaximum * 0.7)},${Math.floor(s.internalMaximum * 0.7)}`).join("")}`;
    const blob = new Blob([`${h}\n${row}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "student_import_template.csv"; a.click(); URL.revokeObjectURL(url);
    notify("success", "Template downloaded — fill it in and re-upload.");
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const lines = (ev.target?.result as string).split("\n").map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) { notify("error", "CSV must have a header and at least 1 student."); return; }
        const headers = lines[0].split(",").map(h => h.trim());
        const imported: Student[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",").map(c => c.trim());
          if (cols.length < 7) continue;
          imported.push({
            id: `stu-csv-${Date.now()}-${i}`,
            fullName: cols[0], rollNumber: cols[1], registrationNumber: cols[2],
            className: cols[3], section: cols[4],
            daysPresent: Number(cols[5]) || 180, totalWorkingDays: Number(cols[6]) || 200,
            admissionNumber: `ADM-${9000 + i}`, guardianName: "Guardian",
            academicYear: "2025-2026", examination: "Annual Board Examination 2026",
            dateOfBirth: "2008-01-01",
            subjectsMarks: subjects.map(sub => ({
              subjectId: sub.id,
              theory:    Number(cols[headers.indexOf(`${sub.code}_Theory`)]    ?? 0) || 0,
              practical: Number(cols[headers.indexOf(`${sub.code}_Practical`)] ?? 0) || 0,
              internal:  Number(cols[headers.indexOf(`${sub.code}_Internal`)]  ?? 0) || 0,
              absent: false,
            })),
            createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
          });
        }
        if (imported.length > 0) { onImportData({ students: [...students, ...imported] }); notify("success", `Imported ${imported.length} students from CSV.`); }
        else notify("error", "No valid student rows found.");
      } catch { notify("error", "Failed to parse CSV."); }
    };
    reader.readAsText(file); e.target.value = "";
  };

  const cardBase = "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all group cursor-pointer";
  const cardStyle = { background: "rgb(var(--bg-page))", borderColor: "rgb(var(--border))" };

  return (
    <div className="space-y-4 animate-slideUp max-w-3xl">
      {msg && (
        <div className={`flex items-center gap-2 rounded-xl border p-4 text-xs font-semibold animate-fadeIn`}
          style={msg.type === "success"
            ? { borderColor: "rgba(16,185,129,0.25)", background: "rgba(16,185,129,0.08)", color: "#059669" }
            : { borderColor: "rgba(239,68,68,0.25)",  background: "rgba(239,68,68,0.08)",  color: "#dc2626" }}>
          {msg.type === "success" ? <CheckCircle2 className="h-4 w-4 flex-shrink-0" /> : <AlertCircle className="h-4 w-4 flex-shrink-0" />}
          {msg.text}
        </div>
      )}

      {/* Export */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b" style={{ borderColor: "rgb(var(--border))" }}>
          <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
            <Download className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold" style={{ color: "rgb(var(--fg))" }}>Export Data</h3>
            <p className="text-xs mt-0.5" style={{ color: "rgb(var(--fg-muted))" }}>Download your full dataset in multiple formats.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: "json", label: "JSON Backup",   sub: "Full database backup",  icon: FileJson2,     iconColor: "text-indigo-500 dark:text-indigo-400", handler: handleJSONExport },
            { id: "csv",  label: "CSV Results",   sub: "Student marks & grades", icon: FileSpreadsheet, iconColor: "text-emerald-600 dark:text-emerald-400", handler: handleCSVExport },
            { id: "xlsx", label: "Excel Workbook", sub: "Summary + detail sheets", icon: Database,     iconColor: "text-amber-600 dark:text-amber-400",   handler: handleXLSXExport },
          ].map(({ id, label, sub, icon: Icon, iconColor, handler }) => (
            <button key={id} onClick={handler} disabled={!!loading} className={cardBase} style={cardStyle}>
              <Icon className={`h-7 w-7 ${iconColor} group-hover:scale-110 transition-transform`} />
              <div className="text-center">
                <p className="text-xs font-bold" style={{ color: "rgb(var(--fg))" }}>{label}</p>
                <p className="text-[10px] mt-0.5" style={{ color: "rgb(var(--fg-muted))" }}>{sub}</p>
              </div>
              {loading === id && <div className="h-3 w-3 rounded-full border-2 border-current border-t-transparent animate-spin" />}
            </button>
          ))}
        </div>
      </div>

      {/* Import */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b" style={{ borderColor: "rgb(var(--border))" }}>
          <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)" }}>
            <Upload className="h-4 w-4 text-violet-500 dark:text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold" style={{ color: "rgb(var(--fg))" }}>Import Data</h3>
            <p className="text-xs mt-0.5" style={{ color: "rgb(var(--fg-muted))" }}>Restore from backup or bulk import students via CSV.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* JSON */}
          <div className="rounded-xl border p-4 space-y-3" style={{ background: "rgb(var(--bg-page))", borderColor: "rgb(var(--border))" }}>
            <div className="flex items-center gap-2">
              <FileJson2 className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              <p className="text-xs font-bold" style={{ color: "rgb(var(--fg))" }}>Restore from JSON Backup</p>
            </div>
            <p className="text-[10px] leading-relaxed" style={{ color: "rgb(var(--fg-muted))" }}>
              Imports all students, subjects, grade rules, and institution data from a previously exported JSON backup.
            </p>
            <label className="btn-ghost cursor-pointer w-full justify-center">
              <Upload className="h-3.5 w-3.5" /> Select JSON File
              <input type="file" accept=".json" onChange={handleJSONImport} className="hidden" />
            </label>
          </div>
          {/* CSV */}
          <div className="rounded-xl border p-4 space-y-3" style={{ background: "rgb(var(--bg-page))", borderColor: "rgb(var(--border))" }}>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-bold" style={{ color: "rgb(var(--fg))" }}>Bulk CSV Student Import</p>
            </div>
            <p className="text-[10px] leading-relaxed" style={{ color: "rgb(var(--fg-muted))" }}>
              Download the pre-configured CSV template, fill in student marks, then upload to import in bulk.
            </p>
            <div className="flex gap-2">
              <button onClick={handleCSVTemplate} className="btn-ghost text-[10px] flex-1 justify-center">
                <Download className="h-3 w-3" /> Template
              </button>
              <label className="btn-primary text-[10px] cursor-pointer flex-1 justify-center flex items-center gap-1.5">
                <Upload className="h-3 w-3" /> Upload CSV
                <input type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
