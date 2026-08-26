"use client";

import React, { useState, useEffect } from "react";
import {
  Student, Subject, GradeRule, Institution,
} from "@/types/marksheet";
import {
  INITIAL_INSTITUTION, INITIAL_SUBJECTS,
  INITIAL_GRADE_RULES, INITIAL_STUDENTS,
} from "@/lib/sampleData";
import { calculateStudentResult } from "@/lib/calculator";
import { Navbar }                  from "@/components/Navbar";
import { StudentManager }          from "@/components/StudentManager";
import { SubjectManager }          from "@/components/SubjectManager";
import { GradingManager }          from "@/components/GradingManager";
import { InstitutionManager }      from "@/components/InstitutionManager";
import { ImportExport }            from "@/components/ImportExport";
import { MarksheetPreviewModal }   from "@/components/MarksheetPreviewModal";
import {
  Users, TrendingUp, Award, BookOpen, Printer,
  ArrowRight, CheckCircle2, AlertTriangle, XCircle,
  GraduationCap, Building2, BarChart3, Layers,
  FileSpreadsheet, ChevronRight, Star,
} from "lucide-react";

// ---- LocalStorage helpers ----
function persist<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function hydrate<T>(key: string, fallback: T): T {
  try {
    const s = localStorage.getItem(key);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch { return fallback; }
}

export default function Home() {
  const [mounted,      setMounted]      = useState(false);
  const [activeTab,    setActiveTab]    = useState("dashboard");
  const [students,     setStudents]     = useState<Student[]>(INITIAL_STUDENTS);
  const [subjects,     setSubjects]     = useState<Subject[]>(INITIAL_SUBJECTS);
  const [gradeRules,   setGradeRules]   = useState<GradeRule[]>(INITIAL_GRADE_RULES);
  const [institution,  setInstitution]  = useState<Institution>(INITIAL_INSTITUTION);
  const [previewId,    setPreviewId]    = useState<string | null | undefined>(undefined);
  const [modalOpen,    setModalOpen]    = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    setInstitution(hydrate("mg_institution", INITIAL_INSTITUTION));
    setSubjects(hydrate("mg_subjects",       INITIAL_SUBJECTS));
    setGradeRules(hydrate("mg_gradeRules",   INITIAL_GRADE_RULES));
    setStudents(hydrate("mg_students",       INITIAL_STUDENTS));
    setMounted(true);
  }, []);

  const saveStudents    = (v: Student[])    => { setStudents(v);    persist("mg_students",     v); };
  const saveSubjects    = (v: Subject[])    => { setSubjects(v);    persist("mg_subjects",     v); };
  const saveGradeRules  = (v: GradeRule[])  => { setGradeRules(v);  persist("mg_gradeRules",   v); };
  const saveInstitution = (v: Institution)  => { setInstitution(v); persist("mg_institution",  v); };

  // CRUD
  const upsertStudent = (s: Student) =>
    saveStudents(students.some((x) => x.id === s.id) ? students.map((x) => x.id === s.id ? s : x) : [s, ...students]);

  const upsertSubject = (s: Subject) =>
    saveSubjects(subjects.some((x) => x.id === s.id) ? subjects.map((x) => x.id === s.id ? s : x) : [...subjects, s]);

  const upsertGradeRule = (g: GradeRule) =>
    saveGradeRules(gradeRules.some((x) => x.id === g.id) ? gradeRules.map((x) => x.id === g.id ? g : x) : [...gradeRules, g]);

  const deleteStudent   = (id: string) => { if (confirm("Delete this student record?")) saveStudents(students.filter((s) => s.id !== id)); };
  const deleteSubject   = (id: string) => { if (confirm("Delete this subject?")) saveSubjects(subjects.filter((s) => s.id !== id)); };
  const deleteGradeRule = (id: string) => saveGradeRules(gradeRules.filter((g) => g.id !== id));

  const importData = (data: { students?: Student[]; subjects?: Subject[]; gradeRules?: GradeRule[]; institution?: Institution }) => {
    if (data.students)    saveStudents(data.students);
    if (data.subjects)    saveSubjects(data.subjects);
    if (data.gradeRules)  saveGradeRules(data.gradeRules);
    if (data.institution) saveInstitution(data.institution);
  };

  // Analytics
  const results   = students.map((s) => calculateStudentResult(s, subjects, gradeRules));
  const passCount = results.filter((r) => r.resultStatus === "PASS").length;
  const compCount = results.filter((r) => r.resultStatus === "COMPARTMENT").length;
  const failCount = results.filter((r) => r.resultStatus === "FAIL").length;
  const total     = students.length;
  const passRate  = total > 0 ? ((passCount / total) * 100).toFixed(1) : "0";
  const avgPct    = total > 0 ? (results.reduce((a, r) => a + r.percentage, 0) / total).toFixed(1) : "0";
  const topPair   = results.reduce<{ student: Student; pct: number } | null>((best, r, i) =>
    r.percentage > (best?.pct ?? -1) ? { student: students[i], pct: r.percentage } : best, null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-600 selection:text-white">
      {/* Ambient gradient accents */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentCount={students.length}
        openBulkPreview={() => { setPreviewId(null); setModalOpen(true); }}
      />

      <main className="relative z-10 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ---- DASHBOARD ---- */}
        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-slideUp">

            {/* Hero Banner */}
            <div className="gradient-border rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-br from-slate-900 via-slate-900/95 to-indigo-950/50 p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                      <Star className="h-3 w-3" />
                      Production Ready
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
                      {institution.name}
                    </h2>
                    <p className="text-sm text-slate-400 leading-relaxed">{institution.motto}</p>
                    <p className="text-xs text-slate-600">{institution.address}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <button
                      onClick={() => setActiveTab("students")}
                      className="btn-primary"
                    >
                      Manage Students
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => { setPreviewId(null); setModalOpen(true); }}
                      className="btn-ghost"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Preview All
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Students", value: total, sub: "enrolled", icon: Users, color: "text-indigo-400", glow: "from-indigo-500/10" },
                { label: "Pass Rate",       value: `${passRate}%`, sub: `${passCount} passed`, icon: CheckCircle2, color: "text-emerald-400", glow: "from-emerald-500/10" },
                { label: "Class Average",   value: `${avgPct}%`, sub: "mean percentage", icon: TrendingUp, color: "text-amber-400", glow: "from-amber-500/10" },
                { label: "Top Scorer",      value: topPair ? `${topPair.pct}%` : "—", sub: topPair?.student.fullName ?? "No data", icon: Award, color: "text-violet-400", glow: "from-violet-500/10" },
              ].map(({ label, value, sub, icon: Icon, color, glow }) => (
                <div key={label} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-semibold text-slate-500">{label}</p>
                    <div className={`h-8 w-8 rounded-xl bg-gradient-to-br ${glow} to-transparent flex items-center justify-center`}>
                      <Icon className={`h-4 w-4 ${color}`} />
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white">{value}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5 truncate">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Result Distribution */}
            {total > 0 && (
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-sm font-bold text-white">Result Distribution</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Breakdown of student performance across all records</p>
                  </div>
                  <span className="text-xs font-mono text-slate-600">{total} students total</span>
                </div>

                <div className="space-y-3">
                  {[
                    { label: "PASS",        count: passCount, color: "bg-emerald-500", badge: "badge-pass" },
                    { label: "COMPARTMENT", count: compCount, color: "bg-amber-500",   badge: "badge-compartment" },
                    { label: "FAIL",        count: failCount, color: "bg-rose-500",     badge: "badge-fail" },
                  ].map(({ label, count, color, badge }) => (
                    <div key={label} className="flex items-center gap-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase w-28 justify-center ${badge}`}>
                        {label}
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full ${color} rounded-full transition-all duration-700`}
                          style={{ width: total > 0 ? `${(count / total) * 100}%` : "0%" }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-300 w-8 text-right">{count}</span>
                      <span className="text-xs text-slate-600 w-10 text-right">{total > 0 ? ((count / total) * 100).toFixed(0) : 0}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Students */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-sm font-bold text-white">Recent Students</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Quick access to marksheets</p>
                </div>
                <button
                  onClick={() => setActiveTab("students")}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                >
                  View all <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {students.slice(0, 6).map((s, idx) => {
                  const res = results[idx];
                  if (!res) return null;
                  return (
                    <div
                      key={s.id}
                      className="group flex items-center justify-between rounded-xl border border-white/[0.06] bg-slate-900/60 p-4 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/25 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {s.photoUrl
                            ? <img src={s.photoUrl} alt="" className="h-full w-full object-cover" />
                            : <span className="text-xs font-black text-indigo-400">{s.fullName[0]}</span>
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-200 truncate">{s.fullName}</p>
                          <p className="text-[10px] font-mono text-slate-600">#{s.rollNumber} &bull; {res.percentage}%</p>
                        </div>
                      </div>
                      <button
                        onClick={() => { setPreviewId(s.id); setModalOpen(true); }}
                        className="flex-shrink-0 ml-2 flex items-center gap-1 rounded-lg border border-transparent px-2 py-1.5 text-[10px] font-bold text-slate-600 hover:border-indigo-500/30 hover:text-indigo-400 transition-all"
                      >
                        <Printer className="h-3 w-3" />
                        View
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Access Module Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { tab: "students",    label: "Students",    icon: Users,          color: "text-indigo-400", bg: "bg-indigo-500/10" },
                { tab: "subjects",    label: "Subjects",    icon: BookOpen,       color: "text-sky-400",    bg: "bg-sky-500/10" },
                { tab: "grading",     label: "Grading",     icon: Award,          color: "text-amber-400",  bg: "bg-amber-500/10" },
                { tab: "importexport", label: "Data Export", icon: FileSpreadsheet, color: "text-emerald-400", bg: "bg-emerald-500/10" },
              ].map(({ tab, label, icon: Icon, color, bg }) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="glass-card rounded-xl p-4 flex flex-col items-center gap-2.5 hover:border-indigo-500/25 transition-all group"
                >
                  <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 group-hover:text-slate-200 transition-colors">{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "students"     && <StudentManager    students={students}    subjects={subjects}       gradeRules={gradeRules}    onSaveStudent={upsertStudent}    onDeleteStudent={deleteStudent}   onPreviewStudent={(s) => { setPreviewId(s.id); setModalOpen(true); }} />}
        {activeTab === "subjects"     && <SubjectManager    subjects={subjects}    onSaveSubject={upsertSubject}   onDeleteSubject={deleteSubject} />}
        {activeTab === "grading"      && <GradingManager    gradeRules={gradeRules} onSaveRule={upsertGradeRule}   onDeleteRule={deleteGradeRule} />}
        {activeTab === "institution"  && <InstitutionManager institution={institution} onSaveInstitution={saveInstitution} />}
        {activeTab === "importexport" && <ImportExport      students={students}    subjects={subjects}       gradeRules={gradeRules}    institution={institution}        onImportData={importData} />}
      </main>

      {modalOpen && (
        <MarksheetPreviewModal
          students={students}
          subjects={subjects}
          gradeRules={gradeRules}
          institution={institution}
          selectedStudentId={previewId}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
