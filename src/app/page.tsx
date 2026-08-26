"use client";

import React, { useState, useEffect } from "react";
import { Student, Subject, GradeRule, Institution } from "@/types/marksheet";
import {
  INITIAL_INSTITUTION, INITIAL_SUBJECTS,
  INITIAL_GRADE_RULES, INITIAL_STUDENTS,
} from "@/lib/sampleData";
import { Navbar }                from "@/components/Navbar";
import { StudentManager }        from "@/components/StudentManager";
import { SubjectManager }        from "@/components/SubjectManager";
import { GradingManager }        from "@/components/GradingManager";
import { InstitutionManager }    from "@/components/InstitutionManager";
import { ImportExport }          from "@/components/ImportExport";
import { StandaloneCreator }     from "@/components/StandaloneCreator";
import { MarksheetPreviewModal } from "@/components/MarksheetPreviewModal";

function persist<T>(key: string, val: T) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}
function hydrate<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : fallback; }
  catch { return fallback; }
}

export default function Home() {
  const [activeTab,   setActiveTab]   = useState("standalone");
  const [students,    setStudents]    = useState<Student[]>(INITIAL_STUDENTS);
  const [subjects,    setSubjects]    = useState<Subject[]>(INITIAL_SUBJECTS);
  const [gradeRules,  setGradeRules]  = useState<GradeRule[]>(INITIAL_GRADE_RULES);
  const [institution, setInstitution] = useState<Institution>(INITIAL_INSTITUTION);
  const [previewId,   setPreviewId]   = useState<string | null | undefined>(undefined);
  const [modalOpen,   setModalOpen]   = useState(false);

  useEffect(() => {
    setInstitution(hydrate("mg_institution", INITIAL_INSTITUTION));
    setSubjects(hydrate("mg_subjects",       INITIAL_SUBJECTS));
    setGradeRules(hydrate("mg_gradeRules",   INITIAL_GRADE_RULES));
    setStudents(hydrate("mg_students",       INITIAL_STUDENTS));
  }, []);

  const saveStudents    = (v: Student[])   => { setStudents(v);    persist("mg_students",    v); };
  const saveSubjects    = (v: Subject[])   => { setSubjects(v);    persist("mg_subjects",    v); };
  const saveGradeRules  = (v: GradeRule[]) => { setGradeRules(v);  persist("mg_gradeRules",  v); };
  const saveInstitution = (v: Institution) => { setInstitution(v); persist("mg_institution", v); };

  const upsertStudent   = (s: Student)   => saveStudents(students.some(x => x.id === s.id) ? students.map(x => x.id === s.id ? s : x) : [s, ...students]);
  const upsertSubject   = (s: Subject)   => saveSubjects(subjects.some(x => x.id === s.id) ? subjects.map(x => x.id === s.id ? s : x) : [...subjects, s]);
  const upsertGradeRule = (g: GradeRule) => saveGradeRules(gradeRules.some(x => x.id === g.id) ? gradeRules.map(x => x.id === g.id ? g : x) : [...gradeRules, g]);

  const deleteStudent   = (id: string) => { if (confirm("Delete this student record?")) saveStudents(students.filter(s => s.id !== id)); };
  const deleteSubject   = (id: string) => { if (confirm("Delete this subject?")) saveSubjects(subjects.filter(s => s.id !== id)); };
  const deleteGradeRule = (id: string) => saveGradeRules(gradeRules.filter(g => g.id !== id));

  const importData = (data: { students?: Student[]; subjects?: Subject[]; gradeRules?: GradeRule[]; institution?: Institution }) => {
    if (data.students)    saveStudents(data.students);
    if (data.subjects)    saveSubjects(data.subjects);
    if (data.gradeRules)  saveGradeRules(data.gradeRules);
    if (data.institution) saveInstitution(data.institution);
  };

  return (
    <div className="min-h-screen transition-colors duration-200">
      {/* Ambient glows — only visible on dark */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-indigo-600/8 dark:bg-indigo-600/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-violet-600/6 dark:bg-violet-600/10 blur-3xl" />
      </div>

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentCount={students.length}
        openBulkPreview={() => { setPreviewId(null); setModalOpen(true); }}
      />

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "standalone"   && (
          <StandaloneCreator
            gradeRules={gradeRules}
            existingStudents={students}
            existingSubjects={subjects}
            existingInstitution={institution}
            onSaveToDatabase={upsertStudent}
          />
        )}
        {activeTab === "students"     && <StudentManager    students={students}    subjects={subjects}    gradeRules={gradeRules}    onSaveStudent={upsertStudent}    onDeleteStudent={deleteStudent}    onPreviewStudent={s => { setPreviewId(s.id); setModalOpen(true); }} />}
        {activeTab === "subjects"     && <SubjectManager    subjects={subjects}    onSaveSubject={upsertSubject}    onDeleteSubject={deleteSubject} />}
        {activeTab === "grading"      && <GradingManager    gradeRules={gradeRules} onSaveRule={upsertGradeRule}    onDeleteRule={deleteGradeRule} />}
        {activeTab === "institution"  && <InstitutionManager institution={institution} onSaveInstitution={saveInstitution} />}
        {activeTab === "importexport" && <ImportExport      students={students}    subjects={subjects}    gradeRules={gradeRules}    institution={institution}    onImportData={importData} />}
      </main>

      {modalOpen && (
        <MarksheetPreviewModal
          students={students} subjects={subjects} gradeRules={gradeRules}
          institution={institution} selectedStudentId={previewId}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
