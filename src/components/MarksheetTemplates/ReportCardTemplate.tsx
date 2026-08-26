import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const ReportCardTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-white text-slate-900 p-8 border border-slate-300 rounded-none font-sans max-w-4xl mx-auto printable-area shadow-xl relative overflow-hidden">
      {/* Top Banner Curve Header */}
      <div className="relative border-b-4 border-sky-500 pb-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {institution.logoUrl === "none" ? null : (
              <div className="w-20 h-20 rounded-full border-4 border-sky-500 bg-slate-900 text-white flex items-center justify-center p-2 shadow-md overflow-hidden flex-shrink-0">
                {institution.logoUrl ? (
                  <img src={institution.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <span className="font-extrabold text-lg tracking-wider text-sky-400">LOGO</span>
                )}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-black uppercase text-slate-900 tracking-tight">
                {institution.name}
              </h1>
              <p className="text-xs text-slate-500 font-medium">{institution.motto || "Student Progress Evaluation"}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{institution.address}</p>
            </div>
          </div>

          <div className="text-right">
            <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900">
              STUDENT REPORT CARD
            </h2>
            <span className="inline-block px-3 py-1 bg-sky-100 text-sky-800 rounded-full text-xs font-bold uppercase mt-1">
              {student.academicYear}
            </span>
          </div>
        </div>
      </div>

      {/* Details Box */}
      <div className="grid grid-cols-3 gap-y-2 gap-x-6 text-xs mb-6 border-b border-slate-200 pb-4 font-medium">
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-slate-600">Student Name:</span>
          <span className="font-bold text-slate-900 border-b border-slate-300 flex-1">{student.fullName}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-slate-600">School Year:</span>
          <span className="font-bold text-slate-900 border-b border-slate-300 flex-1">{student.academicYear}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-slate-600">Grade / Class:</span>
          <span className="font-bold text-slate-900 border-b border-slate-300 flex-1">{student.className} ({student.section})</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-slate-600">Roll Number:</span>
          <span className="font-bold text-slate-900 border-b border-slate-300 flex-1 font-mono">{student.rollNumber}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-slate-600">Examination:</span>
          <span className="font-bold text-slate-900 border-b border-slate-300 flex-1">{student.examination}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-slate-600">Date:</span>
          <span className="font-bold text-slate-900 border-b border-slate-300 flex-1">{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Marks Table */}
      <div className="border border-slate-700 mb-6">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider text-center">
              <th className="p-2.5 text-left border-r border-slate-700">Subject</th>
              <th className="p-2.5 border-r border-slate-700 w-20">Theory</th>
              <th className="p-2.5 border-r border-slate-700 w-20">Practical</th>
              <th className="p-2.5 border-r border-slate-700 w-20">Internal</th>
              <th className="p-2.5 border-r border-slate-700 w-24">Total</th>
              <th className="p-2.5 border-r border-slate-700 w-20">Grade</th>
              <th className="p-2.5 w-20">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            {result.subjectResults.map((sub) => (
              <tr key={sub.subjectId} className="text-center font-medium hover:bg-slate-50">
                <td className="p-2.5 text-left font-bold text-slate-900 border-r border-slate-300">
                  {sub.subjectName}
                  <span className="block text-[10px] text-slate-400 font-mono">{sub.subjectCode}</span>
                </td>
                <td className="p-2.5 border-r border-slate-300">{sub.isAbsent ? 'ABS' : sub.theoryObtained}</td>
                <td className="p-2.5 border-r border-slate-300">{sub.practicalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.practicalObtained) : '—'}</td>
                <td className="p-2.5 border-r border-slate-300">{sub.internalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.internalObtained) : '—'}</td>
                <td className="p-2.5 border-r border-slate-300 font-extrabold text-slate-900">
                  {sub.isAbsent ? 'ABS' : sub.totalObtained} / {sub.totalMaximum}
                </td>
                <td className="p-2.5 border-r border-slate-300 font-black text-sky-700 text-sm">{sub.grade}</td>
                <td className="p-2.5 font-bold">
                  <span className={sub.isPassed ? "text-emerald-600" : "text-rose-600"}>
                    {sub.isAbsent ? 'ABS' : sub.isPassed ? 'PASS' : 'FAIL'}
                  </span>
                </td>
              </tr>
            ))}
            {/* Summary Row */}
            <tr className="bg-slate-100 font-black text-slate-900 text-center border-t-2 border-slate-700">
              <td className="p-2.5 text-left border-r border-slate-300 uppercase">Overall Assessment</td>
              <td className="p-2.5 border-r border-slate-300" colSpan={3}>Attendance: {result.attendancePercentage}%</td>
              <td className="p-2.5 border-r border-slate-300 text-sky-800">{result.totalObtained} / {result.totalMaximum}</td>
              <td className="p-2.5 border-r border-slate-300 text-sky-800">{result.gpa} GPA</td>
              <td className="p-2.5 uppercase text-emerald-700">{result.resultStatus}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Conduct & Behavior Block */}
      <div className="border border-slate-700 rounded-md overflow-hidden mb-6 text-xs">
        <div className="bg-slate-800 text-white font-bold p-2 uppercase text-[10px]">
          Attendance & Conduct Summary
        </div>
        <div className="grid grid-cols-4 p-3 bg-slate-50 text-center font-medium divide-x divide-slate-300">
          <div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Days Present</span>
            <span className="font-bold text-slate-900">{student.daysPresent} / {student.totalWorkingDays}</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Attendance Rate</span>
            <span className="font-bold text-slate-900">{result.attendancePercentage}%</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Percentage Score</span>
            <span className="font-bold text-slate-900">{result.percentage}%</span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Class Grade / GPA</span>
            <span className="font-bold text-sky-700">{result.gpa} / 4.00</span>
          </div>
        </div>
      </div>

      {/* Teacher's Feedback */}
      <div className="mb-8 text-xs">
        <span className="font-bold text-slate-800 uppercase block mb-1">Teacher's Feedback & Comments:</span>
        <div className="border-b border-slate-300 py-1.5 text-slate-700 font-serif italic">
          {result.resultStatus === 'PASS'
            ? `${student.fullName} has demonstrated outstanding effort and consistent academic progress throughout the term.`
            : `${student.fullName} requires additional support in target subjects to meet performance standards.`}
        </div>
        <div className="border-b border-slate-300 h-6"></div>
      </div>

      {/* Triple Signatures */}
      <div className="grid grid-cols-3 gap-6 text-center text-xs pt-4 font-medium text-slate-700">
        <div>
          <div className="h-10 border-b border-slate-400 mb-1"></div>
          <p className="font-bold text-slate-900">Class Teacher Signature</p>
        </div>
        <div>
          <div className="h-10 border-b border-slate-400 mb-1 flex items-end justify-center font-serif italic font-bold text-slate-900">
            {institution.principalName}
          </div>
          <p className="font-bold text-slate-900">Principal Signature</p>
        </div>
        <div>
          <div className="h-10 border-b border-slate-400 mb-1"></div>
          <p className="font-bold text-slate-900">Parent's Signature</p>
        </div>
      </div>
    </div>
  );
};
