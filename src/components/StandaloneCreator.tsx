"use client";

import React, { useState, useRef } from "react";
import {
  Student, Subject, GradeRule, Institution,
  MarksheetTemplateId, CalculatedStudentResult,
} from "@/types/marksheet";
import { calculateStudentResult } from "@/lib/calculator";
import {
  downloadAsImageFormat, downloadAsPDF, downloadAsXLSX, downloadAsCSV,
} from "@/lib/downloader";
import {
  ClassicTemplate, ModernTemplate, MinimalTemplate,
  FormalTemplate, CompactTemplate, UniversityTemplate,
  NepalBoardTemplate, TranscriptTemplate, ReportCardTemplate,
} from "./MarksheetTemplates";
import {
  Plus, Trash2, Move, Palette, Sparkles,
  FileDown, Layers3, RefreshCw, CheckCircle2,
  Building2, User, BookOpen, Grip, Stamp, Calendar, MapPin, CheckSquare,
} from "lucide-react";

interface StandaloneCreatorProps {
  gradeRules: GradeRule[];
  existingStudents: Student[];
  existingSubjects: Subject[];
  existingInstitution: Institution;
  onSaveToDatabase?: (student: Student) => void;
}

interface CustomSubjectInput {
  id: string;
  name: string;
  obtained: number;
  total: number;
}

const TEMPLATES: { id: MarksheetTemplateId; name: string; color: string }[] = [
  { id: "modern",      name: "Modern",      color: "bg-blue-600" },
  { id: "university",  name: "University",  color: "bg-orange-600" },
  { id: "report_card", name: "Report Card", color: "bg-emerald-600" },
  { id: "nepal_board", name: "Board / SLC", color: "bg-sky-600" },
  { id: "transcript",  name: "Transcript",  color: "bg-purple-600" },
  { id: "classic",     name: "Classic",     color: "bg-indigo-600" },
  { id: "formal",      name: "Formal",      color: "bg-amber-600" },
  { id: "minimal",     name: "Minimal",     color: "bg-slate-600" },
  { id: "compact",     name: "Compact",     color: "bg-teal-600" },
];

const BG_PRESETS = [
  { label: "Classic White", value: "#ffffff" },
  { label: "Soft Cream",   value: "#fffbeb" },
  { label: "Ice Blue",     value: "#f0f9ff" },
  { label: "Mint Green",   value: "#f0fdf4" },
  { label: "Vintage Rose", value: "#fff1f2" },
  { label: "Dark Slate",   value: "#0f172a" },
  { label: "Midnight Black", value: "#020617" },
];

const ACCENT_PRESETS = [
  { label: "Indigo",     value: "#4f46e5" },
  { label: "Orange",     value: "#ea580c" },
  { label: "Emerald",    value: "#059669" },
  { label: "Sky Blue",   value: "#0284c7" },
  { label: "Crimson",    value: "#e11d48" },
  { label: "Amber Gold", value: "#d97706" },
  { label: "Purple",     value: "#9333ea" },
];

export const StandaloneCreator: React.FC<StandaloneCreatorProps> = ({
  gradeRules,
  existingStudents,
  existingSubjects,
  existingInstitution,
  onSaveToDatabase,
}) => {
  // Core Inputs
  const [schoolName, setSchoolName]     = useState(existingInstitution.name || "Gandaki College Of Engineering and Science");
  const [studentName, setStudentName]   = useState("Dishant Dumba");
  const [rollNo, setRollNo]             = useState("220070069");
  const [className, setClassName]       = useState("BE Computer");
  const [academicYear, setAcademicYear] = useState("2022-2026");
  const [examName, setExamName]         = useState("Final Semester Examination");
  const [schoolLogo, setSchoolLogo]     = useState<string>(existingInstitution.logoUrl || "");
  const [studentPhoto, setStudentPhoto] = useState<string>("");

  // Requested Authority & Issue Fields
  const [checkedBy, setCheckedBy]               = useState<string>("EXAM CONTROLLER DEPT");
  const [schoolAddress, setSchoolAddress]       = useState<string>(existingInstitution.address || "108 Academic Avenue, Knowledge Park, NY 10001");
  const [issueDate, setIssueDate]               = useState<string>("8/26/2026");
  const [controllerName, setControllerName]     = useState<string>(existingInstitution.principalName || "Dr. Eleanor Vance, Ph.D.");
  const [signatoryTitle, setSignatoryTitle]     = useState<string>(existingInstitution.authorizedSignatory || "CONTROLLER OF EXAMINATIONS");

  // Subjects & Marks
  const [subjectInputs, setSubjectInputs] = useState<CustomSubjectInput[]>([
    { id: "1", name: "Computer Architecture", obtained: 85, total: 100 },
    { id: "2", name: "Data Structures & Algorithms", obtained: 92, total: 100 },
    { id: "3", name: "Database Management Systems", obtained: 78, total: 100 },
    { id: "4", name: "Operating Systems", obtained: 88, total: 100 },
    { id: "5", name: "Software Engineering", obtained: 90, total: 100 },
  ]);

  // Design Customizer
  const [selectedTemplate, setSelectedTemplate] = useState<MarksheetTemplateId>("nepal_board");
  const [reportBgColor, setReportBgColor]       = useState<string>("#ffffff");
  const [accentColor, setAccentColor]           = useState<string>("#4f46e5");

  // Single Image Dragging Logic (Logo & Photo)
  const [isDragMode, setIsDragMode]             = useState<boolean>(true);
  const [logoPos, setLogoPos]                   = useState<{ x: number; y: number }>({ x: 24, y: 24 });
  const [photoPos, setPhotoPos]                 = useState<{ x: number; y: number }>({ x: 620, y: 24 });
  const [activeDrag, setActiveDrag]             = useState<"logo" | "photo" | null>(null);
  const [dragStart, setDragStart]               = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Status feedback
  const [statusMsg, setStatusMsg]               = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isExporting, setIsExporting]           = useState<boolean>(false);
  const paperRef                                = useRef<HTMLDivElement>(null);

  const notify = (type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  // Upload Handlers
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSchoolLogo(ev.target?.result as string);
      notify("success", "School Logo uploaded! Drag anywhere on paper.");
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setStudentPhoto(ev.target?.result as string);
      notify("success", "Student Photo uploaded! Drag anywhere on paper.");
    };
    reader.readAsDataURL(file);
  };

  // Subject Handlers
  const addSubject = () => {
    setSubjectInputs((prev) => [
      ...prev,
      { id: `sub-${Date.now()}`, name: `Subject ${prev.length + 1}`, obtained: 80, total: 100 },
    ]);
  };

  const removeSubject = (id: string) => {
    if (subjectInputs.length <= 1) {
      notify("error", "At least one subject is required.");
      return;
    }
    setSubjectInputs((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSubject = (id: string, field: keyof CustomSubjectInput, val: string | number) => {
    setSubjectInputs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: val } : s))
    );
  };

  // Pointer Dragging
  const startDrag = (target: "logo" | "photo") => (e: React.PointerEvent) => {
    if (!isDragMode) return;
    e.preventDefault();
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setActiveDrag(target);
    const pos = target === "logo" ? logoPos : photoPos;
    setDragStart({ x: e.clientX - pos.x, y: e.clientY - pos.y });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!activeDrag || !paperRef.current) return;
    const bounds = paperRef.current.getBoundingClientRect();
    let newX = e.clientX - dragStart.x;
    let newY = e.clientY - dragStart.y;

    newX = Math.max(0, Math.min(bounds.width - 80, newX));
    newY = Math.max(0, Math.min(bounds.height - 80, newY));

    if (activeDrag === "logo") {
      setLogoPos({ x: newX, y: newY });
    } else {
      setPhotoPos({ x: newX, y: newY });
    }
  };

  const endDrag = (e: React.PointerEvent) => {
    if (activeDrag) {
      try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
      setActiveDrag(null);
    }
  };

  // Data Assembly
  const constructedSubjects: Subject[] = subjectInputs.map((sub, idx) => ({
    id: sub.id,
    name: sub.name || `Subject ${idx + 1}`,
    code: `SUB-${101 + idx}`,
    theoryMaximum: sub.total,
    practicalMaximum: 0,
    internalMaximum: 0,
    passingMarks: Math.floor(sub.total * 0.35),
    isOptional: false,
    order: idx + 1,
  }));

  const constructedStudent: Student = {
    id: `standalone-${Date.now()}`,
    fullName: studentName || "Student Name",
    rollNumber: rollNo || "001",
    registrationNumber: `REG-${rollNo || "001"}`,
    admissionNumber: `ADM-${rollNo || "001"}`,
    className: className || "Class",
    section: "A",
    academicYear: academicYear || "2025-2026",
    examination: examName || "Annual Examination",
    dateOfBirth: "2005-01-01",
    guardianName: "Parent / Guardian",
    // When isDragMode is on, pass "none" to template so ONLY the single draggable photo is rendered!
    photoUrl: isDragMode ? "none" : studentPhoto,
    daysPresent: 185,
    totalWorkingDays: 200,
    subjectsMarks: subjectInputs.map((sub) => ({
      subjectId: sub.id,
      theory: Number(sub.obtained) || 0,
      practical: 0,
      internal: 0,
      absent: false,
    })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const constructedInstitution: Institution = {
    ...existingInstitution,
    name: schoolName || "School/College Name",
    // When isDragMode is on, pass "none" to template so ONLY the single draggable logo is rendered!
    logoUrl: isDragMode ? "none" : schoolLogo,
    address: schoolAddress,
    checkedBy: checkedBy,
    dateOfIssue: issueDate,
    principalName: controllerName,
    authorizedSignatory: signatoryTitle,
  };

  const result: CalculatedStudentResult = calculateStudentResult(
    constructedStudent,
    constructedSubjects,
    gradeRules
  );

  // Single Save Options (PNG, JPEG, WEBP, PDF)
  const handleSingleSave = async (format: "png" | "jpeg" | "webp" | "pdf") => {
    setIsExporting(true);
    try {
      const filename = `marksheet_${studentName.replace(/\s+/g, "_")}_${rollNo}`;
      if (format === "pdf") {
        await downloadAsPDF("standalone-preview-area", filename);
      } else {
        await downloadAsImageFormat("standalone-preview-area", filename, format);
      }
      notify("success", `Saved report card as ${format.toUpperCase()}!`);
    } catch (err) {
      notify("error", `Failed to save: ${String(err)}`);
    }
    setIsExporting(false);
  };

  // Bulk Save Option
  const handleBulkSave = async (format: "pdf" | "xlsx" | "csv") => {
    setIsExporting(true);
    try {
      const allStus = [constructedStudent, ...existingStudents];
      const allSubs = constructedSubjects;
      const allResults = allStus.map((s) => calculateStudentResult(s, allSubs, gradeRules));
      const filename = `bulk_marksheets_${schoolName.replace(/\s+/g, "_")}`;

      if (format === "pdf") {
        await downloadAsPDF("standalone-preview-area", filename);
      } else if (format === "xlsx") {
        await downloadAsXLSX(allStus, allSubs, allResults, constructedInstitution, filename);
      } else {
        downloadAsCSV(allStus, allSubs, allResults, filename);
      }
      notify("success", `Bulk export generated as ${format.toUpperCase()}!`);
    } catch (err) {
      notify("error", `Bulk export failed: ${String(err)}`);
    }
    setIsExporting(false);
  };

  // Save to Database
  const handleSaveToDatabase = () => {
    if (onSaveToDatabase) {
      onSaveToDatabase(constructedStudent);
      notify("success", "Saved record to students table!");
    }
  };

  // Template Renderer
  const renderSelectedTemplate = () => {
    const props = { student: constructedStudent, institution: constructedInstitution, result };
    switch (selectedTemplate) {
      case "classic":     return <ClassicTemplate {...props} />;
      case "modern":      return <ModernTemplate {...props} />;
      case "minimal":     return <MinimalTemplate {...props} />;
      case "formal":      return <FormalTemplate {...props} />;
      case "compact":     return <CompactTemplate {...props} />;
      case "university":  return <UniversityTemplate {...props} />;
      case "nepal_board": return <NepalBoardTemplate {...props} />;
      case "transcript":  return <TranscriptTemplate {...props} />;
      case "report_card": return <ReportCardTemplate {...props} />;
      default:            return <ModernTemplate {...props} />;
    }
  };

  const isDarkBg = (hex: string) => {
    const c = hex.replace("#", "");
    const r = parseInt(c.substring(0, 2), 16) || 0;
    const g = parseInt(c.substring(2, 4), 16) || 0;
    const b = parseInt(c.substring(4, 6), 16) || 0;
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  };

  return (
    <div className="space-y-6 animate-slideUp">
      {/* Toast Notification */}
      {statusMsg && (
        <div className={`flex items-center gap-2 rounded-xl border p-4 text-xs font-semibold animate-fadeIn fixed top-20 right-6 z-50 shadow-xl`}
          style={statusMsg.type === "success"
            ? { borderColor: "rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.95)", color: "#ffffff" }
            : { borderColor: "rgba(239,68,68,0.3)",  background: "rgba(239,68,68,0.95)",  color: "#ffffff" }}>
          <CheckCircle2 className="h-4 w-4" />
          {statusMsg.text}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: Form Inputs */}
        <div className="lg:col-span-5 space-y-6">

          {/* Student & School Info Box */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="border-b pb-3" style={{ borderColor: "rgb(var(--border))" }}>
              <h2 className="text-base font-bold flex items-center gap-2 text-indigo-500 dark:text-indigo-400">
                <Sparkles className="h-4 w-4" />
                Student & School Information
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "rgb(var(--fg-muted))" }}>
                Create a standalone mark sheet directly. Upload logo/photo to position them.
              </p>
            </div>

            {/* Image Upload Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2 border-dashed cursor-pointer hover:border-indigo-500 transition-colors text-center"
                style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-input))" }}>
                <Building2 className="h-5 w-5 text-indigo-500" />
                <span className="text-xs font-semibold" style={{ color: "rgb(var(--fg))" }}>
                  {schoolLogo ? "Change School Logo" : "Upload School Logo"}
                </span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>

              <label className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2 border-dashed cursor-pointer hover:border-indigo-500 transition-colors text-center"
                style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-input))" }}>
                <User className="h-5 w-5 text-indigo-500" />
                <span className="text-xs font-semibold" style={{ color: "rgb(var(--fg))" }}>
                  {studentPhoto ? "Change Student Photo" : "Upload Student Photo"}
                </span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>

            {/* Core Fields */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>School/College Name</label>
                <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="input-base" placeholder="Gandaki College Of Engineering and Science" />
              </div>

              <div>
                <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Student Name</label>
                <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="input-base font-semibold" placeholder="Dishant Dumba" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Roll / Reg Number</label>
                  <input type="text" value={rollNo} onChange={(e) => setRollNo(e.target.value)} className="input-base font-mono" placeholder="220070069" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Course / Class / Stream</label>
                  <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} className="input-base" placeholder="BE Computer" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Academic Year</label>
                  <input type="text" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="input-base" placeholder="2022-2026" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Examination Title</label>
                  <input type="text" value={examName} onChange={(e) => setExamName(e.target.value)} className="input-base" placeholder="Annual Examination" />
                </div>
              </div>
            </div>

            {/* REQUESTED SECTION: Authority & Signature Details */}
            <div className="pt-3 border-t space-y-3" style={{ borderColor: "rgb(var(--border))" }}>
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-indigo-500 dark:text-indigo-400">
                <Stamp className="h-3.5 w-3.5" />
                Authority & Issue Details
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1" style={{ color: "rgb(var(--fg-muted))" }}>
                    <CheckSquare className="h-3 w-3" /> Checked By
                  </label>
                  <input type="text" value={checkedBy} onChange={(e) => setCheckedBy(e.target.value)} className="input-base font-semibold" placeholder="e.g. EXAM CONTROLLER DEPT" />
                </div>

                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1" style={{ color: "rgb(var(--fg-muted))" }}>
                    <MapPin className="h-3 w-3" /> Location / Address
                  </label>
                  <input type="text" value={schoolAddress} onChange={(e) => setSchoolAddress(e.target.value)} className="input-base" placeholder="e.g. 108 Academic Avenue, Knowledge Park, NY 10001" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 font-semibold flex items-center gap-1" style={{ color: "rgb(var(--fg-muted))" }}>
                      <Calendar className="h-3 w-3" /> Date of Issue
                    </label>
                    <input type="text" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="input-base" placeholder="e.g. 8/26/2026" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold flex items-center gap-1" style={{ color: "rgb(var(--fg-muted))" }}>
                      <User className="h-3 w-3" /> Controller / Signatory Name
                    </label>
                    <input type="text" value={controllerName} onChange={(e) => setControllerName(e.target.value)} className="input-base font-semibold" placeholder="e.g. Dr. Eleanor Vance, Ph.D." />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1" style={{ color: "rgb(var(--fg-muted))" }}>
                    <Stamp className="h-3 w-3" /> Signatory Title
                  </label>
                  <input type="text" value={signatoryTitle} onChange={(e) => setSignatoryTitle(e.target.value)} className="input-base uppercase font-bold" placeholder="e.g. CONTROLLER OF EXAMINATIONS" />
                </div>
              </div>
            </div>

            {/* Dynamic Subjects & Marks */}
            <div className="pt-3 border-t space-y-3" style={{ borderColor: "rgb(var(--border))" }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: "rgb(var(--fg))" }}>
                  <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                  Subjects & Marks
                </span>
                <button onClick={addSubject} className="btn-ghost text-[11px] py-1 px-2">
                  <Plus className="h-3 w-3" /> Add Subject
                </button>
              </div>

              <div className="space-y-2">
                {subjectInputs.map((sub) => (
                  <div key={sub.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => updateSubject(sub.id, "name", e.target.value)}
                      placeholder="Subject Name"
                      className="input-base flex-1"
                    />
                    <input
                      type="number"
                      min={0}
                      max={sub.total}
                      value={sub.obtained}
                      onChange={(e) => updateSubject(sub.id, "obtained", Number(e.target.value))}
                      placeholder="Obtained"
                      className="input-base w-20 text-center font-bold"
                    />
                    <span className="text-xs font-semibold" style={{ color: "rgb(var(--fg-subtle))" }}>/</span>
                    <input
                      type="number"
                      min={1}
                      value={sub.total}
                      onChange={(e) => updateSubject(sub.id, "total", Number(e.target.value))}
                      placeholder="Total"
                      className="input-base w-16 text-center"
                    />
                    <button onClick={() => removeSubject(sub.id)} className="btn-icon btn-icon-danger flex-shrink-0">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Template & Color Customizer Card */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: "rgb(var(--fg))" }}>
              <Palette className="h-4 w-4 text-indigo-500" />
              Report Card Paper & Accent Color Customizer
            </h3>

            {/* Template Selector */}
            <div>
              <label className="block mb-1.5 text-xs font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Select Template Layout</label>
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all ${
                      selectedTemplate === t.id
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400"
                        : "hover:border-indigo-300"
                    }`}
                    style={selectedTemplate !== t.id ? { borderColor: "rgb(var(--border))", color: "rgb(var(--fg-muted))" } : undefined}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`h-2 w-2 rounded-full ${t.color}`} />
                      <span className="truncate">{t.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              {/* Paper Background */}
              <div>
                <label className="block mb-1 text-xs font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>
                  Report Paper Background
                </label>
                <p className="text-[10px] mb-1.5" style={{ color: "rgb(var(--fg-subtle))" }}>Direct paper sheet color</p>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={reportBgColor}
                    onChange={(e) => setReportBgColor(e.target.value)}
                    className="h-8 w-10 rounded cursor-pointer border-none bg-transparent"
                  />
                  <span className="text-xs font-mono font-bold" style={{ color: "rgb(var(--fg))" }}>{reportBgColor}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {BG_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setReportBgColor(p.value)}
                      className="h-5 w-5 rounded-full border shadow-sm transition-transform hover:scale-110"
                      style={{ background: p.value, borderColor: "rgba(0,0,0,0.2)" }}
                      title={p.label}
                    />
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block mb-1 text-xs font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>
                  Accent Header Color
                </label>
                <p className="text-[10px] mb-1.5" style={{ color: "rgb(var(--fg-subtle))" }}>Header banner tint</p>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-8 w-10 rounded cursor-pointer border-none bg-transparent"
                  />
                  <span className="text-xs font-mono font-bold" style={{ color: "rgb(var(--fg))" }}>{accentColor}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {ACCENT_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setAccentColor(p.value)}
                      className="h-5 w-5 rounded-full border shadow-sm transition-transform hover:scale-110"
                      style={{ background: p.value, borderColor: "rgba(0,0,0,0.2)" }}
                      title={p.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Drag Mode Switch */}
            <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: "rgb(var(--border))" }}>
              <div className="flex items-center gap-2">
                <Move className="h-4 w-4 text-indigo-500" />
                <div>
                  <p className="text-xs font-bold" style={{ color: "rgb(var(--fg))" }}>Single-Image Drag Mode</p>
                  <p className="text-[10px]" style={{ color: "rgb(var(--fg-muted))" }}>Drag logo or photo anywhere — no duplicate images</p>
                </div>
              </div>
              <button
                onClick={() => setIsDragMode(!isDragMode)}
                className={`btn-ghost text-xs font-bold px-3 ${
                  isDragMode ? "bg-indigo-600 text-white border-indigo-600" : ""
                }`}
              >
                {isDragMode ? "Drag Active" : "Enable Drag"}
              </button>
            </div>

            <button
              onClick={() => { setLogoPos({ x: 24, y: 24 }); setPhotoPos({ x: 620, y: 24 }); }}
              className="btn-ghost text-[10px] w-full justify-center"
            >
              <RefreshCw className="h-3 w-3" /> Reset Logo & Photo Positions
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Report Paper Canvas */}
        <div className="lg:col-span-7 space-y-4">

          {/* Action Toolbar */}
          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 sticky top-16 z-30">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400">Live Preview</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20">
                {result.percentage}% ({result.resultStatus})
              </span>
            </div>

            {/* Save Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 rounded-xl border p-1" style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-input))" }}>
                {(["png", "jpeg", "webp"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => handleSingleSave(fmt)}
                    disabled={isExporting}
                    className="px-2 py-1 text-[10px] font-bold uppercase rounded-lg hover:bg-indigo-500/20 hover:text-indigo-400 transition-all"
                    style={{ color: "rgb(var(--fg-muted))" }}
                  >
                    .{fmt}
                  </button>
                ))}
              </div>

              <button
                onClick={() => handleSingleSave("pdf")}
                disabled={isExporting}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                <FileDown className="h-3.5 w-3.5" />
                Save PDF
              </button>

              <button
                onClick={() => handleBulkSave("pdf")}
                disabled={isExporting}
                className="btn-ghost py-1.5 px-3 text-xs"
                title="Bulk save all marksheets"
              >
                <Layers3 className="h-3.5 w-3.5 text-indigo-500" />
                Bulk Save All
              </button>

              {onSaveToDatabase && (
                <button
                  onClick={handleSaveToDatabase}
                  className="btn-ghost py-1.5 px-2.5 text-xs text-emerald-500 border-emerald-500/30"
                  title="Save record to students table"
                >
                  <Plus className="h-3.5 w-3.5" /> Save Record
                </button>
              )}
            </div>
          </div>

          {/* Report Paper Container */}
          <div
            ref={paperRef}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            className="rounded-2xl p-2 sm:p-4 shadow-2xl relative overflow-hidden border bg-slate-900/40"
            style={{ borderColor: "rgb(var(--border))" }}
          >
            {isDragMode && (
              <div className="mb-3 bg-indigo-600/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Move className="h-3.5 w-3.5" />
                  Single-Image Drag Active — Drag School Logo or Student Photo anywhere on report paper!
                </span>
                <span className="text-[10px] font-mono opacity-80">Hold & Move</span>
              </div>
            )}

            {/* Printable Area with Paper Background */}
            <div
              id="standalone-preview-area"
              className="relative transition-colors rounded-none p-4 sm:p-6 min-h-[750px]"
              style={{
                backgroundColor: reportBgColor,
                color: isDarkBg(reportBgColor) ? "#f8fafc" : "#0f172a",
                ["--accent-color" as string]: accentColor,
              }}
            >
              {/* Single Draggable School Logo (NO DUPLICATE) */}
              {schoolLogo && (
                <div
                  onPointerDown={startDrag("logo")}
                  className={`absolute z-30 select-none ${
                    isDragMode
                      ? "cursor-grab active:cursor-grabbing border-2 border-dashed border-indigo-500 bg-white/90 p-1.5 rounded-xl shadow-2xl ring-4 ring-indigo-500/20"
                      : ""
                  }`}
                  style={{
                    left: `${logoPos.x}px`,
                    top: `${logoPos.y}px`,
                    touchAction: "none",
                  }}
                >
                  <div className="relative">
                    <img src={schoolLogo} alt="School Logo" className="w-16 h-16 object-contain pointer-events-none" />
                    {isDragMode && (
                      <div className="absolute -top-3 -right-3 bg-indigo-600 text-white rounded-full p-1 shadow">
                        <Grip className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Single Draggable Student Photo (NO DUPLICATE) */}
              {studentPhoto && (
                <div
                  onPointerDown={startDrag("photo")}
                  className={`absolute z-30 select-none ${
                    isDragMode
                      ? "cursor-grab active:cursor-grabbing border-2 border-dashed border-indigo-500 bg-white/90 p-1.5 rounded-xl shadow-2xl ring-4 ring-indigo-500/20"
                      : ""
                  }`}
                  style={{
                    left: `${photoPos.x}px`,
                    top: `${photoPos.y}px`,
                    touchAction: "none",
                  }}
                >
                  <div className="relative">
                    <img src={studentPhoto} alt="Student Photo" className="w-16 h-20 object-cover rounded pointer-events-none" />
                    {isDragMode && (
                      <div className="absolute -top-3 -right-3 bg-indigo-600 text-white rounded-full p-1 shadow">
                        <Grip className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Render Template */}
              <div className={isDarkBg(reportBgColor) ? "dark-report-overrides" : ""}>
                {renderSelectedTemplate()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
