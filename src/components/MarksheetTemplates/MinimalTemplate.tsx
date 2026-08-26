import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const MinimalTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  return (
    <div className="bg-white text-slate-900 p-8 font-mono max-w-4xl mx-auto printable-area border border-slate-300">
      {/* Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-xl font-bold uppercase tracking-tight">{institution.name}</h1>
          <p className="text-xs text-slate-600">{institution.address}</p>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold border border-slate-900 px-2 py-1 uppercase">
            TRANSCRIPT
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-xs border-b border-slate-200 pb-4">
        <div>
          <p><span className="text-slate-500">STUDENT:</span> {student.fullName}</p>
          <p><span className="text-slate-500">ROLL NO:</span> {student.rollNumber}</p>
          <p><span className="text-slate-500">CLASS:</span> {student.className} ({student.section})</p>
        </div>
        <div>
          <p><span className="text-slate-500">EXAM:</span> {student.examination}</p>
          <p><span className="text-slate-500">YEAR:</span> {student.academicYear}</p>
          <p><span className="text-slate-500">REG NO:</span> {student.registrationNumber}</p>
        </div>
      </div>

      {/* Table */}
      <table className="w-full text-xs border-collapse mb-6">
        <thead>
          <tr className="border-b-2 border-slate-900 text-left font-bold">
            <th className="py-2">CODE</th>
            <th className="py-2">SUBJECT</th>
            <th className="py-2 text-right">THEORY</th>
            <th className="py-2 text-right">PRACTICAL</th>
            <th className="py-2 text-right">INTERNAL</th>
            <th className="py-2 text-right">TOTAL</th>
            <th className="py-2 text-right">GRADE</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {result.subjectResults.map((sub) => (
            <tr key={sub.subjectId}>
              <td className="py-2 font-bold">{sub.subjectCode}</td>
              <td className="py-2">{sub.subjectName}</td>
              <td className="py-2 text-right">{sub.isAbsent ? 'ABS' : sub.theoryObtained}</td>
              <td className="py-2 text-right">{sub.practicalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.practicalObtained) : '-'}</td>
              <td className="py-2 text-right">{sub.internalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.internalObtained) : '-'}</td>
              <td className="py-2 text-right font-bold">{sub.isAbsent ? 'ABS' : sub.totalObtained}</td>
              <td className="py-2 text-right font-bold">{sub.grade}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="border-t-2 border-slate-900 pt-4 flex justify-between items-center text-xs font-bold mb-8">
        <div>
          <span>TOTAL: {result.totalObtained} / {result.totalMaximum}</span>
          <span className="ml-4">PERCENTAGE: {result.percentage}%</span>
          <span className="ml-4">GPA: {result.gpa}</span>
        </div>
        <div className="uppercase">
          STATUS: <span className="underline">{result.resultStatus}</span>
        </div>
      </div>

      {/* Signatures */}
      <div className="flex justify-between items-end text-xs pt-8">
        <div>
          <p>ISSUED BY</p>
          <p className="font-bold">{institution.authorizedSignatory}</p>
        </div>
        <div className="text-right">
          <p>APPROVED BY</p>
          <p className="font-bold">{institution.principalName}</p>
        </div>
      </div>
    </div>
  );
};
