"use client";

import React, { useState, useCallback } from "react";
import { Student, Subject, GradeRule, SubjectMarks } from "@/types/marksheet";
import { calculateStudentResult } from "@/lib/calculator";
import {
  UserPlus, Search, Edit2, Trash2, Eye, X, Save,
  AlertCircle, CheckCircle2, ChevronDown, Filter, SlidersHorizontal,
  User, Hash, BookOpen, Calendar, Users2,
} from "lucide-react";

interface StudentManagerProps {
  students: Student[];
  subjects: Subject[];
  gradeRules: GradeRule[];
  onSaveStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onPreviewStudent: (student: Student) => void;
}

const EMPTY_STUDENT = (subjects: Subject[], count: number): Student => ({
  id: `stu-${Date.now()}`,
  fullName: "",
  rollNumber: String(count + 101),
  registrationNumber: `REG-2026-${String(count + 1).padStart(3, "0")}`,
  admissionNumber: `ADM-${Math.floor(8000 + Math.random() * 1000)}`,
  className: "Grade 12",
  section: "A",
  academicYear: "2025-2026",
  examination: "Annual Board Examination 2026",
  dateOfBirth: "2008-01-01",
  guardianName: "",
  photoUrl: "",
  daysPresent: 180,
  totalWorkingDays: 200,
  subjectsMarks: subjects.map((sub) => ({
    subjectId: sub.id,
    theory: 0,
    practical: 0,
    internal: 0,
    absent: false,
  })),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

function validateMarks(student: Student, subjects: Subject[]): string | null {
  if (!student.fullName.trim()) return "Full name is required.";
  if (!student.rollNumber.trim()) return "Roll number is required.";
  for (const sub of subjects) {
    const m = student.subjectsMarks.find((e) => e.subjectId === sub.id);
    if (!m || m.absent) continue;
    if (m.theory < 0 || m.theory > sub.theoryMaximum)
      return `${sub.name}: theory marks must be 0–${sub.theoryMaximum}.`;
    if (m.practical < 0 || m.practical > sub.practicalMaximum)
      return `${sub.name}: practical marks must be 0–${sub.practicalMaximum}.`;
    if (m.internal < 0 || m.internal > sub.internalMaximum)
      return `${sub.name}: internal marks must be 0–${sub.internalMaximum}.`;
  }
  return null;
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  students, subjects, gradeRules,
  onSaveStudent, onDeleteStudent, onPreviewStudent,
}) => {
  const [search, setSearch]           = useState("");
  const [classFilter, setClassFilter] = useState("ALL");
  const [statusFilter, setStatus]     = useState("ALL");
  const [editing, setEditing]         = useState<Student | null>(null);
  const [modalOpen, setModalOpen]     = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [activeTab, setActiveTab]     = useState<"info" | "marks">("info");

  const classes = Array.from(new Set(students.map((s) => s.className)));

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      s.fullName.toLowerCase().includes(q) ||
      s.rollNumber.includes(q) ||
      s.registrationNumber.toLowerCase().includes(q);
    const matchClass = classFilter === "ALL" || s.className === classFilter;
    if (!matchSearch || !matchClass) return false;
    if (statusFilter === "ALL") return true;
    const r = calculateStudentResult(s, subjects, gradeRules);
    return r.resultStatus === statusFilter;
  });

  const openAdd = () => {
    setEditing(EMPTY_STUDENT(subjects, students.length));
    setError(null);
    setActiveTab("info");
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    const merged: SubjectMarks[] = subjects.map((sub) => {
      const ex = s.subjectsMarks.find((m) => m.subjectId === sub.id);
      return ex ?? { subjectId: sub.id, theory: 0, practical: 0, internal: 0, absent: false };
    });
    setEditing({ ...s, subjectsMarks: merged });
    setError(null);
    setActiveTab("info");
    setModalOpen(true);
  };

  const setMark = useCallback(
    (subjectId: string, field: keyof SubjectMarks, value: number | boolean) => {
      setEditing((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          subjectsMarks: prev.subjectsMarks.map((m) =>
            m.subjectId === subjectId ? { ...m, [field]: value } : m
          ),
        };
      });
    },
    []
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const err = validateMarks(editing, subjects);
    if (err) { setError(err); return; }
    onSaveStudent({ ...editing, updatedAt: new Date().toISOString() });
    setModalOpen(false);
  };

  // Live preview result for modal
  const liveResult = editing
    ? calculateStudentResult(editing, subjects, gradeRules)
    : null;

  return (
    <div className="space-y-4 animate-slideUp">
      {/* Toolbar */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search name, roll, reg..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-base pl-8 w-52"
            />
          </div>

          {/* Class Filter */}
          <div className="relative">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="input-base pr-7 appearance-none cursor-pointer"
            >
              <option value="ALL">All Classes</option>
              {classes.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-500" />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatus(e.target.value)}
              className="input-base pr-7 appearance-none cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="PASS">Pass</option>
              <option value="FAIL">Fail</option>
              <option value="COMPARTMENT">Compartment</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-500" />
          </div>

          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} student{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        <button onClick={openAdd} className="btn-primary">
          <UserPlus className="h-3.5 w-3.5" />
          Add Student
        </button>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Student</th>
                <th>Class / Sec</th>
                <th>Reg No</th>
                <th className="text-right">Marks</th>
                <th className="text-right">%</th>
                <th className="text-right">GPA</th>
                <th className="text-center">Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-600">
                    <Users2 className="h-8 w-8 mx-auto mb-3 opacity-40" />
                    <p className="font-semibold">No students found</p>
                    <p className="text-xs mt-1 opacity-60">Add a student or adjust your filters</p>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const res = calculateStudentResult(s, subjects, gradeRules);
                  const statusClass =
                    res.resultStatus === "PASS" ? "badge-pass" :
                    res.resultStatus === "COMPARTMENT" ? "badge-compartment" : "badge-fail";

                  return (
                    <tr key={s.id}>
                      <td>
                        <span className="font-mono text-xs font-bold text-indigo-400">#{s.rollNumber}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/25 flex items-center justify-center flex-shrink-0">
                            {s.photoUrl ? (
                              <img src={s.photoUrl} alt="" className="h-7 w-7 rounded-full object-cover" />
                            ) : (
                              <User className="h-3.5 w-3.5 text-indigo-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-200 text-xs">{s.fullName}</p>
                            <p className="text-[10px] text-slate-600">{s.examination}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-slate-400">{s.className} ({s.section})</td>
                      <td className="font-mono text-xs text-slate-500">{s.registrationNumber}</td>
                      <td className="text-right text-slate-400">{res.totalObtained}/{res.totalMaximum}</td>
                      <td className="text-right font-bold text-slate-200">{res.percentage}%</td>
                      <td className="text-right font-bold text-indigo-400">{res.gpa}</td>
                      <td className="text-center">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusClass}`}>
                          {res.resultStatus}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onPreviewStudent(s)}
                            className="btn-icon"
                            data-tooltip="Preview Marksheet"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => openEdit(s)}
                            className="btn-icon"
                            data-tooltip="Edit Record"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteStudent(s.id)}
                            className="btn-icon btn-icon-danger"
                            data-tooltip="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Add Modal */}
      {modalOpen && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card rounded-2xl w-full max-w-4xl shadow-2xl animate-slideUp my-8 overflow-hidden border border-indigo-500/15">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
              <div>
                <h3 className="text-sm font-bold text-white">
                  {editing.fullName || "New Student Record"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeTab === "info" ? "Student information & attendance" : "Enter subject marks below"}
                </p>
              </div>

              {/* Live result badge in modal */}
              {liveResult && activeTab === "marks" && (
                <div className="flex items-center gap-3 mr-4">
                  <div className="text-center">
                    <p className="text-[10px] text-slate-600 uppercase font-semibold">Percentage</p>
                    <p className="text-base font-black text-white">{liveResult.percentage}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-slate-600 uppercase font-semibold">GPA</p>
                    <p className="text-base font-black text-indigo-400">{liveResult.gpa}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                    liveResult.resultStatus === "PASS" ? "badge-pass" :
                    liveResult.resultStatus === "COMPARTMENT" ? "badge-compartment" : "badge-fail"
                  }`}>
                    {liveResult.resultStatus}
                  </span>
                </div>
              )}

              <button onClick={() => setModalOpen(false)} className="btn-icon">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab Nav */}
            <div className="flex border-b border-white/[0.06] px-6">
              {(["info", "marks"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-4 py-3 text-xs font-semibold border-b-2 -mb-px transition-colors ${
                    activeTab === t
                      ? "border-indigo-500 text-indigo-400"
                      : "border-transparent text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {t === "info" ? "Student Information" : "Subject Marks"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSave}>
              <div className="p-6 max-h-[60vh] overflow-y-auto">
                {error && (
                  <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {activeTab === "info" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    {[
                      { label: "Full Name", key: "fullName", placeholder: "e.g. Sophia Harper", required: true },
                      { label: "Roll Number", key: "rollNumber", required: true },
                      { label: "Registration No", key: "registrationNumber" },
                      { label: "Class", key: "className" },
                      { label: "Section", key: "section" },
                      { label: "Guardian Name", key: "guardianName" },
                      { label: "Academic Year", key: "academicYear" },
                      { label: "Examination", key: "examination" },
                      { label: "Photo URL (optional)", key: "photoUrl", placeholder: "https://..." },
                    ].map(({ label, key, placeholder, required }) => (
                      <div key={key}>
                        <label className="block mb-1 font-semibold text-slate-400">
                          {label} {required && <span className="text-indigo-400">*</span>}
                        </label>
                        <input
                          type="text"
                          value={(editing as Record<string, string>)[key] ?? ""}
                          onChange={(e) =>
                            setEditing((prev) => prev ? { ...prev, [key]: e.target.value } : prev)
                          }
                          className="input-base"
                          placeholder={placeholder}
                        />
                      </div>
                    ))}

                    <div>
                      <label className="block mb-1 font-semibold text-slate-400">Date of Birth</label>
                      <input
                        type="date"
                        value={editing.dateOfBirth}
                        onChange={(e) => setEditing({ ...editing, dateOfBirth: e.target.value })}
                        className="input-base"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold text-slate-400">Days Present</label>
                      <input
                        type="number"
                        value={editing.daysPresent}
                        min={0}
                        onChange={(e) =>
                          setEditing({ ...editing, daysPresent: Number(e.target.value) })
                        }
                        className="input-base"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold text-slate-400">Total Working Days</label>
                      <input
                        type="number"
                        value={editing.totalWorkingDays}
                        min={1}
                        onChange={(e) =>
                          setEditing({ ...editing, totalWorkingDays: Number(e.target.value) })
                        }
                        className="input-base"
                      />
                    </div>
                  </div>
                )}

                {activeTab === "marks" && (
                  <div className="space-y-1">
                    <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Subject</th>
                            <th className="text-center">Theory <span className="text-indigo-500/70">(max)</span></th>
                            <th className="text-center">Practical <span className="text-indigo-500/70">(max)</span></th>
                            <th className="text-center">Internal <span className="text-indigo-500/70">(max)</span></th>
                            <th className="text-center">Grade</th>
                            <th className="text-center">Absent</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subjects.map((sub) => {
                            const m = editing.subjectsMarks.find((e) => e.subjectId === sub.id) ?? {
                              subjectId: sub.id, theory: 0, practical: 0, internal: 0, absent: false,
                            };
                            const sr = liveResult?.subjectResults.find((r) => r.subjectId === sub.id);

                            return (
                              <tr key={sub.id} className={m.absent ? "opacity-50" : ""}>
                                <td>
                                  <p className="font-semibold text-slate-200">{sub.name}</p>
                                  <p className="text-[10px] font-mono text-indigo-400/70">{sub.code}</p>
                                  {sub.isOptional && (
                                    <span className="text-[9px] text-amber-400/70 font-bold uppercase">optional</span>
                                  )}
                                </td>
                                <td className="text-center">
                                  {sub.theoryMaximum > 0 ? (
                                    <div className="flex items-center justify-center gap-1">
                                      <input
                                        type="number" min={0} max={sub.theoryMaximum}
                                        disabled={m.absent}
                                        value={m.theory}
                                        onChange={(e) => setMark(sub.id, "theory", Number(e.target.value))}
                                        className={`input-base w-16 text-center ${
                                          !m.absent && m.theory > sub.theoryMaximum
                                            ? "border-red-500/60"
                                            : ""
                                        }`}
                                      />
                                      <span className="text-slate-600 text-[10px]">/{sub.theoryMaximum}</span>
                                    </div>
                                  ) : <span className="text-slate-700">—</span>}
                                </td>
                                <td className="text-center">
                                  {sub.practicalMaximum > 0 ? (
                                    <div className="flex items-center justify-center gap-1">
                                      <input
                                        type="number" min={0} max={sub.practicalMaximum}
                                        disabled={m.absent}
                                        value={m.practical}
                                        onChange={(e) => setMark(sub.id, "practical", Number(e.target.value))}
                                        className="input-base w-16 text-center"
                                      />
                                      <span className="text-slate-600 text-[10px]">/{sub.practicalMaximum}</span>
                                    </div>
                                  ) : <span className="text-slate-700">—</span>}
                                </td>
                                <td className="text-center">
                                  {sub.internalMaximum > 0 ? (
                                    <div className="flex items-center justify-center gap-1">
                                      <input
                                        type="number" min={0} max={sub.internalMaximum}
                                        disabled={m.absent}
                                        value={m.internal}
                                        onChange={(e) => setMark(sub.id, "internal", Number(e.target.value))}
                                        className="input-base w-16 text-center"
                                      />
                                      <span className="text-slate-600 text-[10px]">/{sub.internalMaximum}</span>
                                    </div>
                                  ) : <span className="text-slate-700">—</span>}
                                </td>
                                <td className="text-center">
                                  <span className="inline-block rounded px-2 py-0.5 text-xs font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                                    {m.absent ? "ABS" : (sr?.grade ?? "—")}
                                  </span>
                                </td>
                                <td className="text-center">
                                  <input
                                    type="checkbox"
                                    checked={m.absent}
                                    onChange={(e) => setMark(sub.id, "absent", e.target.checked)}
                                    className="h-4 w-4 rounded accent-rose-500 cursor-pointer"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between border-t border-white/[0.06] px-6 py-4">
                <div className="flex items-center gap-2">
                  {activeTab === "info" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("marks")}
                      className="btn-ghost text-indigo-400 border-indigo-500/25"
                    >
                      Next: Enter Marks &rarr;
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    <Save className="h-3.5 w-3.5" />
                    Save Record
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
