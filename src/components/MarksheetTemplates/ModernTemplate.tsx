import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const ModernTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-white text-slate-800 p-8 rounded-xl shadow-md font-sans max-w-4xl mx-auto printable-area border border-slate-200">
      {/* Header Banner */}
      <div className="flex items-center justify-between bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-6 rounded-lg mb-6">
        <div className="flex items-center gap-4">
          {institution.logoUrl && (
            <img
              src={institution.logoUrl}
              alt="Logo"
              className="w-16 h-16 object-contain bg-white/10 p-2 rounded-lg backdrop-blur-sm"
            />
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">{institution.name}</h1>
            <p className="text-xs text-blue-200">{institution.motto}</p>
            <p className="text-xs text-blue-100/80 mt-1">{institution.address}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="inline-block px-3 py-1 bg-white/20 text-white font-bold text-xs uppercase rounded-full backdrop-blur-md">
            {result.resultStatus}
          </div>
          <p className="text-xs text-blue-200 mt-2 font-mono">{student.academicYear}</p>
        </div>
      </div>

      {/* Title */}
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">{student.examination}</h2>
          <p className="text-xs text-slate-500">Student Grade Transcript Report</p>
        </div>
        {student.photoUrl && (
          <img
            src={student.photoUrl}
            alt="Student Photo"
            className="w-14 h-14 rounded-full object-cover border-2 border-indigo-600 shadow-sm"
          />
        )}
      </div>

      {/* Student Details Card */}
      <div className="grid grid-cols-3 gap-4 mb-6 text-sm bg-slate-50 p-4 rounded-lg border border-slate-100">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase">Student Name</p>
          <p className="font-bold text-slate-800">{student.fullName}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase">Roll Number</p>
          <p className="font-semibold text-slate-800">{student.rollNumber}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase">Class & Section</p>
          <p className="font-semibold text-slate-800">
            {student.className} ({student.section})
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase">Reg / Adm No</p>
          <p className="font-mono text-slate-700">{student.registrationNumber}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase">Guardian</p>
          <p className="text-slate-800">{student.guardianName}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase">Date of Birth</p>
          <p className="text-slate-800">{student.dateOfBirth}</p>
        </div>
      </div>

      {/* Marks Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-900 text-slate-200 text-left text-xs uppercase font-semibold">
              <th className="p-3">Code</th>
              <th className="p-3">Subject</th>
              <th className="p-3 text-center">Theory</th>
              <th className="p-3 text-center">Practical</th>
              <th className="p-3 text-center">Internal</th>
              <th className="p-3 text-center">Total</th>
              <th className="p-3 text-center">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {result.subjectResults.map((sub) => (
              <tr key={sub.subjectId} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-semibold text-xs text-indigo-600">
                  {sub.subjectCode}
                </td>
                <td className="p-3 font-medium">
                  {sub.subjectName}
                  {sub.isOptional && (
                    <span className="ml-2 text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                      Optional
                    </span>
                  )}
                </td>
                <td className="p-3 text-center text-slate-600">
                  {sub.isAbsent ? 'ABS' : `${sub.theoryObtained}/${sub.theoryMaximum}`}
                </td>
                <td className="p-3 text-center text-slate-600">
                  {sub.practicalMaximum > 0
                    ? sub.isAbsent
                      ? 'ABS'
                      : `${sub.practicalObtained}/${sub.practicalMaximum}`
                    : '-'}
                </td>
                <td className="p-3 text-center text-slate-600">
                  {sub.internalMaximum > 0
                    ? sub.isAbsent
                      ? 'ABS'
                      : `${sub.internalObtained}/${sub.internalMaximum}`
                    : '-'}
                </td>
                <td className="p-3 text-center font-bold text-slate-900">
                  {sub.isAbsent ? 'ABS' : `${sub.totalObtained} / ${sub.totalMaximum}`}
                </td>
                <td className="p-3 text-center">
                  <span className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800">
                    {sub.grade}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Performance Summary Metrics */}
      <div className="grid grid-cols-4 gap-4 p-4 rounded-xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white mb-8">
        <div className="text-center">
          <p className="text-xs text-indigo-300 font-medium">Total Marks</p>
          <p className="text-2xl font-bold mt-1">
            {result.totalObtained} <span className="text-xs text-indigo-300">/ {result.totalMaximum}</span>
          </p>
        </div>
        <div className="text-center border-l border-white/10">
          <p className="text-xs text-indigo-300 font-medium">Percentage</p>
          <p className="text-2xl font-bold mt-1 text-emerald-400">{result.percentage}%</p>
        </div>
        <div className="text-center border-l border-white/10">
          <p className="text-xs text-indigo-300 font-medium">GPA</p>
          <p className="text-2xl font-bold mt-1 text-amber-300">{result.gpa}</p>
        </div>
        <div className="text-center border-l border-white/10">
          <p className="text-xs text-indigo-300 font-medium">Attendance</p>
          <p className="text-2xl font-bold mt-1 text-sky-300">{result.attendancePercentage}%</p>
        </div>
      </div>

      {/* Footer Signatures */}
      <div className="flex justify-between items-end pt-6 border-t border-slate-200 text-xs text-slate-600">
        <div>
          <p className="font-semibold">{institution.name}</p>
          <p className="text-slate-400">Issued: {new Date().toLocaleDateString()}</p>
        </div>
        <div className="text-center">
          <p className="font-bold text-slate-800">{institution.principalName}</p>
          <p className="text-slate-400">Authorized Signature</p>
        </div>
      </div>
    </div>
  );
};
