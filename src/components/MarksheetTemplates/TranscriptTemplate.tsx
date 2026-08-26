import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const TranscriptTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  const mainSubjects = result.subjectResults.filter(s => !s.isOptional);
  const optionalSubjects = result.subjectResults.filter(s => s.isOptional);

  return (
    <div className="bg-white text-slate-900 p-8 border border-slate-300 rounded-none font-sans max-w-4xl mx-auto printable-area shadow-lg relative overflow-hidden">
      {/* Background Star/Emblem Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
        <div className="w-96 h-96 rounded-full border-[16px] border-slate-900 flex items-center justify-center font-black text-9xl">
          ★
        </div>
      </div>

      {/* Header Container */}
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 text-center pr-4">
            {institution.logoUrl && (
              <img src={institution.logoUrl} alt="Logo" className="w-14 h-14 mx-auto mb-1 object-contain" />
            )}
            <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
              {institution.name}
            </h1>
            <p className="text-xs text-slate-600 font-medium">{institution.address}</p>
            <p className="text-xs font-semibold text-slate-800 mt-1 uppercase tracking-wider">
              {student.examination} &bull; {student.academicYear}
            </p>
            <h2 className="text-lg font-bold underline uppercase text-slate-900 mt-2 tracking-wide">
              Academic Transcript
            </h2>
          </div>

          {/* Top-Right Grade Legend Table */}
          <div className="w-40 border border-slate-700 text-[9px] text-center flex-shrink-0">
            <div className="grid grid-cols-3 bg-slate-100 font-bold border-b border-slate-700 p-1 uppercase">
              <div>Grade</div>
              <div>Interval</div>
              <div>Point</div>
            </div>
            <div className="divide-y divide-slate-300">
              <div className="grid grid-cols-3 p-0.5"><div>A+</div><div>80-100</div><div>4.00</div></div>
              <div className="grid grid-cols-3 p-0.5"><div>A</div><div>70-79</div><div>3.50</div></div>
              <div className="grid grid-cols-3 p-0.5"><div>A-</div><div>60-69</div><div>3.00</div></div>
              <div className="grid grid-cols-3 p-0.5"><div>B</div><div>50-59</div><div>2.50</div></div>
              <div className="grid grid-cols-3 p-0.5"><div>C</div><div>40-49</div><div>2.00</div></div>
              <div className="grid grid-cols-3 p-0.5"><div>F</div><div>0-39</div><div>0.00</div></div>
            </div>
          </div>
        </div>

        {/* Student Information Lines */}
        <div className="mb-6 grid grid-cols-2 gap-x-8 gap-y-1 text-xs border-t border-b border-slate-300 py-3">
          <div className="flex">
            <span className="w-32 font-bold text-slate-700">Name of Student</span>
            <span className="font-extrabold text-slate-900">: {student.fullName}</span>
          </div>
          <div className="flex">
            <span className="w-28 font-bold text-slate-700">Roll No</span>
            <span className="font-bold text-slate-900">: {student.rollNumber}</span>
          </div>
          <div className="flex">
            <span className="w-32 font-bold text-slate-700">Registration No</span>
            <span className="font-semibold text-slate-900">: {student.registrationNumber}</span>
          </div>
          <div className="flex">
            <span className="w-28 font-bold text-slate-700">Class & Section</span>
            <span className="font-semibold text-slate-900">: {student.className} ({student.section})</span>
          </div>
          <div className="flex">
            <span className="w-32 font-bold text-slate-700">Guardian Name</span>
            <span className="font-semibold text-slate-900">: {student.guardianName || "N/A"}</span>
          </div>
          <div className="flex">
            <span className="w-28 font-bold text-slate-700">Date of Birth</span>
            <span className="font-semibold text-slate-900">: {student.dateOfBirth || "N/A"}</span>
          </div>
        </div>

        {/* Subjects & Marks Grid */}
        <div className="border border-slate-800 mb-6">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 font-bold uppercase text-[10px] text-slate-900 border-b border-slate-800 text-center">
                <th className="p-2 border-r border-slate-800 w-10">Sl.</th>
                <th className="p-2 border-r border-slate-800 text-left">Name of Subjects</th>
                <th className="p-2 border-r border-slate-800 w-16">Theory</th>
                <th className="p-2 border-r border-slate-800 w-16">Practical</th>
                <th className="p-2 border-r border-slate-800 w-16">Total</th>
                <th className="p-2 border-r border-slate-800 w-16">Grade</th>
                <th className="p-2 border-r border-slate-800 w-16">GP</th>
                <th className="p-2 w-20">GPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {mainSubjects.map((sub, idx) => (
                <tr key={sub.subjectId} className="text-center font-medium">
                  <td className="p-2 border-r border-slate-300 font-mono text-[11px]">{idx + 1}</td>
                  <td className="p-2 border-r border-slate-300 text-left font-bold text-slate-900">{sub.subjectName}</td>
                  <td className="p-2 border-r border-slate-300">{sub.isAbsent ? 'ABS' : sub.theoryObtained}</td>
                  <td className="p-2 border-r border-slate-300">{sub.practicalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.practicalObtained) : '—'}</td>
                  <td className="p-2 border-r border-slate-300 font-bold">{sub.isAbsent ? 'ABS' : sub.totalObtained}</td>
                  <td className="p-2 border-r border-slate-300 font-extrabold text-blue-900">{sub.grade}</td>
                  <td className="p-2 border-r border-slate-300 font-bold">{sub.gradePoint}</td>
                  {idx === 0 && (
                    <td className="p-2 align-middle font-black text-lg text-slate-900 bg-slate-50" rowSpan={mainSubjects.length + (optionalSubjects.length ? 1 : 0)}>
                      {result.gpa}
                    </td>
                  )}
                </tr>
              ))}

              {/* Optional Subjects Block */}
              {optionalSubjects.length > 0 && (
                <>
                  <tr className="bg-slate-50 border-t-2 border-slate-400 text-center font-bold text-[10px] uppercase text-slate-700">
                    <td colSpan={7} className="p-1.5 text-left pl-3 border-r border-slate-300">Optional / Additional Subjects</td>
                  </tr>
                  {optionalSubjects.map((sub, idx) => (
                    <tr key={sub.subjectId} className="text-center font-medium">
                      <td className="p-2 border-r border-slate-300 font-mono text-[11px]">{mainSubjects.length + idx + 1}</td>
                      <td className="p-2 border-r border-slate-300 text-left font-bold text-slate-900">{sub.subjectName}</td>
                      <td className="p-2 border-r border-slate-300">{sub.isAbsent ? 'ABS' : sub.theoryObtained}</td>
                      <td className="p-2 border-r border-slate-300">{sub.practicalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.practicalObtained) : '—'}</td>
                      <td className="p-2 border-r border-slate-300 font-bold">{sub.isAbsent ? 'ABS' : sub.totalObtained}</td>
                      <td className="p-2 border-r border-slate-300 font-extrabold text-blue-900">{sub.grade}</td>
                      <td className="p-2 border-r border-slate-300 font-bold">{sub.gradePoint}</td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="flex justify-between items-center bg-slate-100 p-4 border border-slate-400 rounded-md text-xs mb-8">
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-500">Total Score</span>
            <span className="font-extrabold text-slate-900 text-base">{result.totalObtained} / {result.totalMaximum}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-500">Percentage</span>
            <span className="font-extrabold text-slate-900 text-base">{result.percentage}%</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-500">Cumulative GPA</span>
            <span className="font-black text-blue-900 text-base">{result.gpa}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-500">Result Status</span>
            <span className={`font-black uppercase text-base ${result.resultStatus === 'PASS' ? 'text-emerald-700' : 'text-rose-700'}`}>
              {result.resultStatus}
            </span>
          </div>
        </div>

        {/* Date & Signatures */}
        <div className="pt-8 flex justify-between items-end text-xs text-slate-700">
          <p className="font-semibold">Date of Publication: <span className="font-bold text-slate-900">{new Date().toLocaleDateString()}</span></p>
          <div className="text-center space-y-1">
            <div className="h-10 border-b border-slate-700 w-44 mx-auto flex items-end justify-center font-serif italic text-sm font-bold text-slate-900">
              {institution.principalName}
            </div>
            <p className="font-bold uppercase tracking-wider text-[10px]">Principal Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
};
