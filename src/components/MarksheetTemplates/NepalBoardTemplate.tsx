import React from 'react';
import { Student, Institution, CalculatedStudentResult } from '@/types/marksheet';

interface TemplateProps {
  student: Student;
  institution: Institution;
  result: CalculatedStudentResult;
}

export const NepalBoardTemplate: React.FC<TemplateProps> = ({
  student,
  institution,
  result,
}) => {
  // Determine Division according to percentage
  let division = 'FAILED';
  if (result.resultStatus === 'PASS') {
    if (result.percentage >= 80) division = 'FIRST DIVISION WITH DISTINCTION';
    else if (result.percentage >= 60) division = 'FIRST DIVISION';
    else if (result.percentage >= 45) division = 'SECOND DIVISION';
    else division = 'THIRD DIVISION';
  } else if (result.resultStatus === 'COMPARTMENT') {
    division = 'COMPARTMENTAL';
  }

  return (
    <div className="bg-sky-50/20 text-slate-900 p-6 sm:p-8 border-4 border-slate-700 rounded-none font-serif max-w-4xl mx-auto printable-area relative shadow-2xl overflow-hidden">
      {/* Decorative Border Frame */}
      <div className="border-2 border-slate-500 p-4 sm:p-6 bg-white relative">
        {/* Top Header Row */}
        <div className="flex items-start justify-between border-b border-slate-300 pb-3 mb-4">
          <div className="w-20 h-20 flex-shrink-0 flex items-center justify-center">
            {institution.logoUrl === "none" ? null : institution.logoUrl ? (
              <img src={institution.logoUrl} alt="Emblem" className="w-16 h-16 object-contain" />
            ) : (
              /* Coat of Arms Badge Silhouette */
              <div className="w-16 h-16 rounded-full bg-red-700 text-white flex flex-col items-center justify-center p-1 text-center shadow-md border-2 border-amber-400">
                <span className="text-[10px] font-bold tracking-tighter uppercase leading-none">Nepal</span>
                <span className="text-[7px] leading-tight">Govt Crest</span>
              </div>
            )}
          </div>

          <div className="text-center flex-1 px-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">Government of Nepal</h3>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Ministry of Education</h3>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">Office of the Controller of Examinations</h2>
            <h1 className="text-lg font-black uppercase text-blue-900 mt-1 tracking-wider border-t border-b border-slate-400 py-0.5 inline-block px-4">
              School Leaving Certificate
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-800 mt-1">MARK-SHEET</p>
          </div>

          <div className="text-right text-[11px] font-mono w-24">
            <p className="text-slate-500">Sr No:</p>
            <p className="font-bold text-slate-900">{student.registrationNumber || "73155730002"}</p>
          </div>
        </div>

        {/* Student Particulars Line Statement */}
        <div className="text-xs space-y-2 mb-6 font-sans leading-relaxed">
          <div className="flex flex-wrap items-baseline gap-1">
            <span className="font-bold text-slate-700 uppercase">THE MARKS SECURED BY</span>
            <span className="font-extrabold text-blue-950 uppercase border-b-2 border-dotted border-slate-700 px-2 flex-1 min-w-[200px] text-sm">
              {student.fullName}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-4">
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-slate-700 uppercase">DATE OF BIRTH:</span>
              <span className="font-semibold text-slate-900 border-b border-dotted border-slate-700 px-2">
                {student.dateOfBirth || "2008-01-01"}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-slate-700 uppercase">ROLL:</span>
              <span className="font-semibold text-slate-900 border-b border-dotted border-slate-700 px-2 font-mono">
                {student.rollNumber}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-slate-700 uppercase">SYMBOL NO:</span>
              <span className="font-semibold text-slate-900 border-b border-dotted border-slate-700 px-2 font-mono">
                {student.admissionNumber || "0293721 Y"}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1">
            <span className="font-bold text-slate-700 uppercase">OF</span>
            <span className="font-bold text-slate-900 uppercase border-b-2 border-dotted border-slate-700 px-2 flex-1 min-w-[240px]">
              {institution.name}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-1">
            <span className="font-bold text-slate-700 uppercase">IN THE ANNUAL EXAMINATIONS OF</span>
            <span className="font-bold text-slate-900 uppercase border-b border-dotted border-slate-700 px-2">
              {student.examination} ({student.academicYear})
            </span>
            <span className="font-bold text-slate-700 uppercase">ARE GIVEN BELOW:</span>
          </div>
        </div>

        {/* Board Marks Table */}
        <table className="w-full text-xs border-collapse border-2 border-slate-800 mb-4 font-sans text-center">
          <thead>
            <tr className="bg-slate-100 font-bold uppercase text-[10px] text-slate-800">
              <th className="border border-slate-700 p-1.5 w-12" rowSpan={2}>SERIAL</th>
              <th className="border border-slate-700 p-1.5 text-left" rowSpan={2}>SUBJECTS</th>
              <th className="border border-slate-700 p-1.5 w-14" rowSpan={2}>FULL MARKS</th>
              <th className="border border-slate-700 p-1.5 w-14" rowSpan={2}>PASS MARKS</th>
              <th className="border border-slate-700 p-1.5" colSpan={2}>OBTAINED MARKS</th>
              <th className="border border-slate-700 p-1.5 w-14" rowSpan={2}>TOTAL</th>
              <th className="border border-slate-700 p-1.5 w-16" rowSpan={2}>REMARKS</th>
            </tr>
            <tr className="bg-slate-100 font-bold uppercase text-[9px] text-slate-800">
              <th className="border border-slate-700 p-1 w-12">TH</th>
              <th className="border border-slate-700 p-1 w-12">PR</th>
            </tr>
          </thead>
          <tbody>
            {result.subjectResults.map((sub, idx) => (
              <tr key={sub.subjectId} className="border-b border-slate-600">
                <td className="border border-slate-600 p-1.5 font-mono text-[11px]">
                  {String(idx + 1).padStart(2, '0')}.
                </td>
                <td className="border border-slate-600 p-1.5 text-left font-bold text-slate-900">
                  {sub.subjectName.toUpperCase()}
                </td>
                <td className="border border-slate-600 p-1.5 font-medium">{sub.totalMaximum}</td>
                <td className="border border-slate-600 p-1.5 font-medium">{sub.passingMarks}</td>
                <td className="border border-slate-600 p-1.5 font-semibold">
                  {sub.isAbsent ? 'ABS' : sub.theoryObtained}
                </td>
                <td className="border border-slate-600 p-1.5 font-semibold">
                  {sub.practicalMaximum > 0 ? (sub.isAbsent ? 'ABS' : sub.practicalObtained) : '—'}
                </td>
                <td className="border border-slate-600 p-1.5 font-black text-slate-900">
                  {sub.isAbsent ? 'ABS' : sub.totalObtained}
                </td>
                <td className="border border-slate-600 p-1.5 font-bold text-[10px] text-slate-700">
                  {sub.grade}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Division Threshold Box & SLC Result Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 font-sans">
          {/* Thresholds Table */}
          <div className="border border-slate-700 text-[10px] text-center">
            <div className="grid grid-cols-5 bg-slate-200 font-bold border-b border-slate-700 p-1">
              <div>FULL MARKS</div>
              <div>1ST DISTN</div>
              <div>1ST DIV</div>
              <div>2ND DIV</div>
              <div>3RD DIV</div>
            </div>
            <div className="grid grid-cols-5 p-1 font-mono font-bold">
              <div>{result.totalMaximum}</div>
              <div>80%</div>
              <div>60%</div>
              <div>45%</div>
              <div>35%</div>
            </div>
          </div>

          {/* Result Division Banner Box */}
          <div className="border-2 border-slate-800 bg-slate-50 p-2 text-center flex flex-col justify-center items-center">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">GRAND TOTAL & PERCENTAGE</span>
            <div className="flex items-baseline gap-3 my-0.5">
              <span className="text-xl font-black text-slate-900">{result.totalObtained}</span>
              <span className="text-lg font-extrabold text-blue-900">{result.percentage}%</span>
              <span className="text-sm font-bold text-amber-700 font-mono">GPA {result.gpa}</span>
            </div>
            <span className="text-xs font-black uppercase text-blue-950 tracking-wider underline">
              {division}
            </span>
          </div>
        </div>

        {/* Official Notes & Signatures */}
        <div className="flex justify-between items-end text-[10px] font-sans text-slate-700 pt-4 border-t border-slate-400">
          <div className="space-y-1">
            <p>CHECKED BY: <span className="font-bold text-slate-900">{institution.checkedBy || "EXAM CONTROLLER DEPT"}</span></p>
            <p>LOCATION: <span className="font-bold text-slate-900">{institution.address || "108 Academic Avenue, Knowledge Park, NY 10001"}</span></p>
            <p>DATE OF ISSUE: <span className="font-bold text-slate-900">{institution.dateOfIssue || new Date().toLocaleDateString()}</span></p>
          </div>

          <div className="text-center font-sans">
            {/* Signature Graphic representation */}
            <div className="h-12 border-b-2 border-slate-900 w-44 mx-auto flex items-center justify-center font-serif italic text-sm font-extrabold text-blue-950">
              {institution.principalName || "Dr. Eleanor Vance, Ph.D."}
            </div>
            <p className="font-bold uppercase tracking-wider text-[10px] mt-1 text-slate-900">
              {institution.authorizedSignatory || "CONTROLLER OF EXAMINATIONS"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
