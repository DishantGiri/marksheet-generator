import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const FormalTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-amber-50/20 text-slate-900 p-8 border-8 border-amber-900/80 rounded-none shadow-lg font-serif max-w-4xl mx-auto printable-area relative">
      {/* Decorative Outer Lines */}
      <div className="border-2 border-amber-800 p-6">
        {/* Certificate Header */}
        <div className="text-center pb-4 mb-4 border-b border-amber-800/40">
          {institution.logoUrl && (
            <img
              src={institution.logoUrl}
              alt="Logo"
              className="w-20 h-20 mx-auto mb-2 object-contain"
            />
          )}
          <h1 className="text-3xl font-extrabold tracking-wide uppercase text-amber-950">
            {institution.name}
          </h1>
          <p className="text-xs italic text-amber-900 mt-1">{institution.motto}</p>
          <p className="text-xs text-slate-600 mt-0.5">{institution.address}</p>
          <h2 className="text-xl font-bold uppercase tracking-widest text-amber-900 mt-4 border-t border-b border-amber-900/30 py-1 inline-block px-8">
            STATEMENT OF MARKS
          </h2>
        </div>

        {/* Info */}
        <div className="mb-6 text-sm font-sans">
          <p className="text-center mb-4 italic text-slate-700">
            This is to certify that <span className="font-bold underline text-slate-900">{student.fullName}</span>, 
            bearing Roll Number <span className="font-bold">{student.rollNumber}</span> and Registration Number <span className="font-bold">{student.registrationNumber}</span>, 
            has appeared for the <span className="font-semibold">{student.examination}</span> ({student.academicYear}) with the following results:
          </p>
        </div>

        {/* Table */}
        <table className="w-full text-sm border-collapse border border-amber-900 mb-6 font-sans">
          <thead>
            <tr className="bg-amber-900 text-amber-50 text-left text-xs uppercase">
              <th className="border border-amber-950 p-2">Subject Code</th>
              <th className="border border-amber-950 p-2">Subject Title</th>
              <th className="border border-amber-950 p-2 text-center">Max Marks</th>
              <th className="border border-amber-950 p-2 text-center">Marks Obtained</th>
              <th className="border border-amber-950 p-2 text-center">Grade</th>
            </tr>
          </thead>
          <tbody>
            {result.subjectResults.map((sub) => (
              <tr key={sub.subjectId} className="border-b border-amber-900/20">
                <td className="border border-amber-900/30 p-2 font-mono text-xs">{sub.subjectCode}</td>
                <td className="border border-amber-900/30 p-2 font-medium">{sub.subjectName}</td>
                <td className="border border-amber-900/30 p-2 text-center">{sub.totalMaximum}</td>
                <td className="border border-amber-900/30 p-2 text-center font-bold">
                  {sub.isAbsent ? 'ABS' : sub.totalObtained}
                </td>
                <td className="border border-amber-900/30 p-2 text-center font-bold text-amber-950">
                  {sub.grade}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Result Block */}
        <div className="flex justify-between items-center bg-amber-100/50 p-4 border border-amber-900/40 rounded mb-8 font-sans">
          <div>
            <p className="text-xs font-semibold text-amber-900">GRAND TOTAL OBTAINED</p>
            <p className="text-lg font-bold text-slate-900">{result.totalObtained} / {result.totalMaximum}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-900">PERCENTAGE</p>
            <p className="text-lg font-bold text-slate-900">{result.percentage}%</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-900">GPA</p>
            <p className="text-lg font-bold text-slate-900">{result.gpa}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-900">FINAL RESULT</p>
            <p className="text-lg font-extrabold uppercase text-amber-950 underline">{result.resultStatus}</p>
          </div>
        </div>

        {/* Official Signatures */}
        <div className="grid grid-cols-2 gap-12 pt-8 text-center text-xs font-sans">
          <div>
            <div className="h-10 border-b border-amber-900/40 mb-1 flex items-end justify-center">
              <span className="text-amber-900 italic font-bold">{institution.authorizedSignatory}</span>
            </div>
            <p className="font-semibold text-slate-700">Exam Controller</p>
          </div>
          <div>
            <div className="h-10 border-b border-amber-900/40 mb-1 flex items-end justify-center">
              <span className="text-amber-950 font-serif italic font-bold text-sm">{institution.principalName}</span>
            </div>
            <p className="font-semibold text-slate-700">Principal</p>
          </div>
        </div>
      </div>
    </div>
  );
};
