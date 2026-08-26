import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const ClassicTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-white text-slate-900 p-8 border-4 border-double border-indigo-900 rounded-lg shadow-sm font-serif max-w-4xl mx-auto printable-area">
      {/* Header */}
      <div className="text-center border-b-2 border-indigo-900 pb-4 mb-6">
        {institution.logoUrl && (
          <img
            src={institution.logoUrl}
            alt="Logo"
            className="w-16 h-16 mx-auto mb-2 object-contain"
          />
        )}
        <h1 className="text-3xl font-bold uppercase tracking-wider text-indigo-950">
          {institution.name}
        </h1>
        <p className="text-sm italic text-slate-600 mb-1">{institution.motto}</p>
        <p className="text-xs text-slate-500">{institution.address}</p>
        <div className="inline-block mt-3 px-4 py-1 bg-indigo-900 text-white font-sans text-xs uppercase tracking-widest font-semibold rounded">
          Official Academic Transcript
        </div>
      </div>

      {/* Examination Title */}
      <div className="text-center mb-6 font-sans">
        <h2 className="text-xl font-bold text-slate-800 uppercase">
          {student.examination}
        </h2>
        <p className="text-xs text-slate-600">Academic Year: {student.academicYear}</p>
      </div>

      {/* Student Details Grid */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-6 text-sm border p-4 rounded bg-slate-50 border-slate-200 font-sans">
        <div>
          <span className="font-semibold text-slate-700">Student Name:</span>{' '}
          <span className="font-bold text-slate-900">{student.fullName}</span>
        </div>
        <div>
          <span className="font-semibold text-slate-700">Roll Number:</span>{' '}
          <span>{student.rollNumber}</span>
        </div>
        <div>
          <span className="font-semibold text-slate-700">Class & Section:</span>{' '}
          <span>
            {student.className} - {student.section}
          </span>
        </div>
        <div>
          <span className="font-semibold text-slate-700">Reg No:</span>{' '}
          <span>{student.registrationNumber}</span>
        </div>
        <div>
          <span className="font-semibold text-slate-700">Guardian Name:</span>{' '}
          <span>{student.guardianName}</span>
        </div>
        <div>
          <span className="font-semibold text-slate-700">Date of Birth:</span>{' '}
          <span>{student.dateOfBirth}</span>
        </div>
      </div>

      {/* Marks Table */}
      <table className="w-full text-sm border-collapse border border-slate-300 mb-6 font-sans">
        <thead>
          <tr className="bg-indigo-900 text-white text-left font-semibold text-xs uppercase">
            <th className="border border-indigo-950 p-2">Code</th>
            <th className="border border-indigo-950 p-2">Subject Name</th>
            <th className="border border-indigo-950 p-2 text-center">Theory</th>
            <th className="border border-indigo-950 p-2 text-center">Practical</th>
            <th className="border border-indigo-950 p-2 text-center">Internal</th>
            <th className="border border-indigo-950 p-2 text-center">Total</th>
            <th className="border border-indigo-950 p-2 text-center">Max</th>
            <th className="border border-indigo-950 p-2 text-center">Grade</th>
          </tr>
        </thead>
        <tbody>
          {result.subjectResults.map((sub, idx) => (
            <tr
              key={sub.subjectId}
              className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
            >
              <td className="border border-slate-300 p-2 text-xs font-mono font-bold">
                {sub.subjectCode}
              </td>
              <td className="border border-slate-300 p-2 font-medium">
                {sub.subjectName} {sub.isOptional && <span className="text-xs text-indigo-600">(Optional)</span>}
              </td>
              <td className="border border-slate-300 p-2 text-center">
                {sub.isAbsent ? 'ABS' : sub.theoryObtained}
              </td>
              <td className="border border-slate-300 p-2 text-center">
                {sub.practicalMaximum > 0
                  ? sub.isAbsent
                    ? 'ABS'
                    : sub.practicalObtained
                  : '-'}
              </td>
              <td className="border border-slate-300 p-2 text-center">
                {sub.internalMaximum > 0
                  ? sub.isAbsent
                    ? 'ABS'
                    : sub.internalObtained
                  : '-'}
              </td>
              <td className="border border-slate-300 p-2 text-center font-bold">
                {sub.isAbsent ? 'ABS' : sub.totalObtained}
              </td>
              <td className="border border-slate-300 p-2 text-center text-slate-600">
                {sub.totalMaximum}
              </td>
              <td className="border border-slate-300 p-2 text-center font-bold text-indigo-900">
                {sub.grade}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-indigo-50 font-bold">
            <td colSpan={5} className="border border-slate-300 p-2 text-right">
              Grand Total:
            </td>
            <td className="border border-slate-300 p-2 text-center text-indigo-900">
              {result.totalObtained}
            </td>
            <td className="border border-slate-300 p-2 text-center">
              {result.totalMaximum}
            </td>
            <td className="border border-slate-300 p-2"></td>
          </tr>
        </tfoot>
      </table>

      {/* Summary Footer Box */}
      <div className="grid grid-cols-4 gap-4 p-4 border border-indigo-200 bg-indigo-50/50 rounded mb-8 text-center font-sans">
        <div>
          <p className="text-xs text-slate-500 uppercase font-semibold">Percentage</p>
          <p className="text-xl font-bold text-indigo-950">{result.percentage}%</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase font-semibold">GPA</p>
          <p className="text-xl font-bold text-indigo-950">{result.gpa} / 4.0</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase font-semibold">Attendance</p>
          <p className="text-xl font-bold text-indigo-950">{result.attendancePercentage}%</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase font-semibold">Final Result</p>
          <span
            className={`inline-block px-3 py-1 text-xs font-bold uppercase rounded mt-1 ${
              result.resultStatus === 'PASS'
                ? 'bg-emerald-700 text-white'
                : result.resultStatus === 'COMPARTMENT'
                ? 'bg-amber-600 text-white'
                : 'bg-rose-700 text-white'
            }`}
          >
            {result.resultStatus}
          </span>
        </div>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-300 text-center font-sans text-xs text-slate-700">
        <div>
          <div className="h-12 flex items-end justify-center mb-1">
            <span className="font-mono text-slate-400 italic">Signature Verified</span>
          </div>
          <p className="border-t border-slate-400 pt-1 font-semibold">{institution.authorizedSignatory}</p>
        </div>
        <div>
          <div className="h-12 flex items-end justify-center mb-1">
            <span className="font-serif italic font-bold text-indigo-900">{institution.principalName}</span>
          </div>
          <p className="border-t border-slate-400 pt-1 font-semibold">Principal / Head of Institution</p>
        </div>
      </div>
    </div>
  );
};
