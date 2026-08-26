import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const CompactTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-white text-slate-900 p-4 border border-slate-300 rounded font-sans text-xs max-w-4xl mx-auto printable-area">
      {/* Compact Header */}
      <div className="flex items-center justify-between border-b pb-2 mb-3">
        <div className="flex items-center gap-3">
          {institution.logoUrl && (
            <img src={institution.logoUrl} alt="Logo" className="w-10 h-10 object-contain" />
          )}
          <div>
            <h1 className="font-bold text-sm text-slate-900 leading-tight">{institution.name}</h1>
            <p className="text-[10px] text-slate-500">{institution.address}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded text-[11px]">
            {student.examination}
          </span>
          <p className="text-[10px] text-slate-500 mt-0.5">Year: {student.academicYear}</p>
        </div>
      </div>

      {/* Student Meta */}
      <div className="flex flex-wrap justify-between bg-slate-50 p-2 rounded mb-3 text-[11px]">
        <span><strong>Name:</strong> {student.fullName}</span>
        <span><strong>Roll:</strong> {student.rollNumber}</span>
        <span><strong>Class:</strong> {student.className}-{student.section}</span>
        <span><strong>Reg:</strong> {student.registrationNumber}</span>
        <span><strong>DOB:</strong> {student.dateOfBirth}</span>
      </div>

      {/* Table */}
      <table className="w-full text-left border-collapse border border-slate-200 mb-3">
        <thead>
          <tr className="bg-slate-100 font-semibold text-[10px] uppercase text-slate-700">
            <th className="border p-1.5">Code</th>
            <th className="border p-1.5">Subject</th>
            <th className="border p-1.5 text-center">Th</th>
            <th className="border p-1.5 text-center">Pr</th>
            <th className="border p-1.5 text-center">In</th>
            <th className="border p-1.5 text-center">Total</th>
            <th className="border p-1.5 text-center">Grade</th>
          </tr>
        </thead>
        <tbody>
          {result.subjectResults.map((sub) => (
            <tr key={sub.subjectId}>
              <td className="border p-1.5 font-mono">{sub.subjectCode}</td>
              <td className="border p-1.5">{sub.subjectName}</td>
              <td className="border p-1.5 text-center">{sub.isAbsent ? 'ABS' : sub.theoryObtained}</td>
              <td className="border p-1.5 text-center">{sub.practicalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.practicalObtained) : '-'}</td>
              <td className="border p-1.5 text-center">{sub.internalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.internalObtained) : '-'}</td>
              <td className="border p-1.5 text-center font-bold">{sub.isAbsent ? 'ABS' : sub.totalObtained}</td>
              <td className="border p-1.5 text-center font-bold text-indigo-700">{sub.grade}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary Footer */}
      <div className="flex justify-between items-center bg-indigo-50/70 p-2 rounded border border-indigo-100 text-[11px] font-semibold">
        <span>Total: <strong>{result.totalObtained}/{result.totalMaximum}</strong></span>
        <span>Percentage: <strong>{result.percentage}%</strong></span>
        <span>GPA: <strong>{result.gpa}</strong></span>
        <span>Result: <span className="uppercase text-indigo-900 font-bold">{result.resultStatus}</span></span>
      </div>
    </div>
  );
};
