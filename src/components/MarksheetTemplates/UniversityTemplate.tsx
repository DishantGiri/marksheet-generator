import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const UniversityTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-white text-slate-900 shadow-xl rounded-none font-sans max-w-4xl mx-auto printable-area overflow-hidden border border-slate-200">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {institution.logoUrl === "none" ? null : institution.logoUrl ? (
            <img
              src={institution.logoUrl}
              alt="Logo"
              className="w-16 h-16 object-contain bg-white/10 rounded-full p-1.5 border border-white/20"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center font-bold text-2xl border border-white/30">
              {institution.name.substring(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold tracking-wide uppercase leading-tight">
              {institution.name}
            </h1>
            <p className="text-xs text-orange-100 mt-0.5 font-medium">{institution.address}</p>
            <p className="text-[11px] text-orange-200/90 mt-0.5">
              {institution.email} | {institution.phone || institution.website}
            </p>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <span className="inline-block px-3 py-1 bg-white/15 backdrop-blur-sm rounded-full text-xs font-semibold tracking-wider uppercase border border-white/20">
            Official Transcript
          </span>
        </div>
      </div>

      {/* Sheet Content Body */}
      <div className="p-8 sm:p-10 space-y-6">
        {/* Title */}
        <div className="text-center">
          <h2 className="text-2xl font-black text-orange-600 uppercase tracking-wide">
            University Mark Sheet
          </h2>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mt-1">
            {student.examination} &bull; {student.academicYear}
          </p>
        </div>

        {/* Student Information Grid */}
        <div className="bg-orange-50/50 border border-orange-200/70 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="block font-bold text-orange-800 uppercase text-[10px]">Student Name</span>
            <span className="font-semibold text-slate-900 text-sm">{student.fullName}</span>
          </div>
          <div>
            <span className="block font-bold text-orange-800 uppercase text-[10px]">Roll / Reg No</span>
            <span className="font-semibold text-slate-900 text-sm">{student.rollNumber} / {student.registrationNumber}</span>
          </div>
          <div>
            <span className="block font-bold text-orange-800 uppercase text-[10px]">Class / Section</span>
            <span className="font-semibold text-slate-900 text-sm">{student.className} ({student.section})</span>
          </div>
          <div>
            <span className="block font-bold text-orange-800 uppercase text-[10px]">Guardian</span>
            <span className="font-semibold text-slate-900 text-sm">{student.guardianName || "N/A"}</span>
          </div>
        </div>

        {/* Marks Table */}
        <div className="overflow-x-auto border border-orange-600 rounded-md shadow-sm">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold uppercase tracking-wider">
                <th className="p-3 border-r border-orange-500/40">Subject Description</th>
                <th className="p-3 text-center border-r border-orange-500/40 w-24">Max Mark</th>
                <th className="p-3 text-center border-r border-orange-500/40 w-24">Obtained</th>
                <th className="p-3 text-center border-r border-orange-500/40 w-20">Grade</th>
                <th className="p-3 text-center w-28">Comments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {result.subjectResults.map((sub) => {
                const isPass = sub.isPassed && !sub.isAbsent;
                const comment = sub.isAbsent
                  ? 'Absent'
                  : isPass
                  ? sub.gradePoint >= 3.5
                    ? 'Excellent'
                    : sub.gradePoint >= 3.0
                    ? 'Very Good'
                    : 'Good'
                  : 'Needs Work';

                return (
                  <tr key={sub.subjectId} className="hover:bg-orange-50/30 transition-colors">
                    <td className="p-3 border-r border-slate-200">
                      <span className="font-bold text-slate-900">{sub.subjectName}</span>
                      <span className="block text-[10px] text-slate-500 font-mono">{sub.subjectCode}</span>
                    </td>
                    <td className="p-3 text-center border-r border-slate-200 font-semibold">{sub.totalMaximum}</td>
                    <td className="p-3 text-center border-r border-slate-200 font-bold text-slate-900">
                      {sub.isAbsent ? 'ABS' : sub.totalObtained}
                    </td>
                    <td className="p-3 text-center border-r border-slate-200 font-bold text-orange-600">
                      {sub.grade}
                    </td>
                    <td className="p-3 text-center font-semibold text-slate-600">
                      {comment}
                    </td>
                  </tr>
                );
              })}
              {/* Total Row */}
              <tr className="bg-orange-100/60 font-black border-t-2 border-orange-600 text-slate-900">
                <td className="p-3 border-r border-orange-200 uppercase text-orange-900">Total Marks</td>
                <td className="p-3 text-center border-r border-orange-200 text-orange-900">{result.totalMaximum}</td>
                <td className="p-3 text-center border-r border-orange-200 text-orange-600 text-sm">{result.totalObtained}</td>
                <td className="p-3 text-center border-r border-orange-200 text-orange-600">{result.gpa} GPA</td>
                <td className="p-3 text-center uppercase tracking-wide text-orange-900 text-[11px]">{result.percentage}% ({result.resultStatus})</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary Footer Cards */}
        <div className="grid grid-cols-3 gap-4 text-center font-sans">
          <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
            <span className="block text-[10px] font-bold text-slate-500 uppercase">Overall Percentage</span>
            <span className="text-xl font-extrabold text-slate-900">{result.percentage}%</span>
          </div>
          <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
            <span className="block text-[10px] font-bold text-slate-500 uppercase">Cumulative GPA</span>
            <span className="text-xl font-extrabold text-orange-600">{result.gpa} / 4.00</span>
          </div>
          <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
            <span className="block text-[10px] font-bold text-slate-500 uppercase">Final Status</span>
            <span className={`text-xl font-black uppercase ${result.resultStatus === 'PASS' ? 'text-emerald-600' : 'text-rose-600'}`}>
              {result.resultStatus}
            </span>
          </div>
        </div>

        {/* Signatures */}
        <div className="pt-10 flex justify-between items-end text-xs text-slate-600 border-t border-slate-200 mt-6">
          <div className="text-center space-y-1">
            <p className="font-mono text-[10px] text-slate-400">Date: {new Date().toLocaleDateString()}</p>
            <p className="font-bold text-slate-800">Verified by Examination Office</p>
          </div>
          <div className="text-center space-y-1">
            <div className="h-10 border-b border-slate-400 w-44 mx-auto flex items-end justify-center font-serif italic text-slate-900 font-bold">
              {institution.principalName}
            </div>
            <p className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">{institution.authorizedSignatory || "Registrar / Dean"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
