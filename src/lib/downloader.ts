"use client";

import type { Student, Subject, GradeRule } from "@/types/marksheet";
import type { CalculatedStudentResult } from "@/types/marksheet";

// ---- PNG / JPEG / WEBP Image Download ----
export async function downloadAsPNG(
  elementId: string,
  filename: string = "marksheet"
): Promise<void> {
  return downloadAsImageFormat(elementId, filename, "png");
}

export async function downloadAsImageFormat(
  elementId: string,
  filename: string = "marksheet",
  format: "png" | "jpeg" | "webp" = "png"
): Promise<void> {
  const html2canvas = (await import("html2canvas")).default;
  const element = document.getElementById(elementId);
  if (!element) throw new Error(`Element #${elementId} not found`);

  const canvas = await html2canvas(element, {
    scale: 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: format === "png" ? "#ffffff" : "#ffffff",
    logging: false,
  });

  const mimeType =
    format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
  const link = document.createElement("a");
  link.download = `${filename}.${format}`;
  link.href = canvas.toDataURL(mimeType, 0.95);
  link.click();
}

// ---- PDF Download ----
export async function downloadAsPDF(
  elementId: string,
  filename: string = "marksheet"
): Promise<void> {
  const html2canvas = (await import("html2canvas")).default;
  const { jsPDF } = await import("jspdf");

  const element = document.getElementById(elementId);
  if (!element) throw new Error(`Element #${elementId} not found`);

  const canvas = await html2canvas(element, {
    scale: 2.5,
    useCORS: true,
    allowTaint: true,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.97);
  const pdf = new jsPDF("portrait", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth - 20;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let yOffset = 10;

  if (imgHeight <= pageHeight - 20) {
    pdf.addImage(imgData, "JPEG", 10, yOffset, imgWidth, imgHeight);
  } else {
    // Multi-page if needed
    let remainingHeight = imgHeight;
    let srcY = 0;
    while (remainingHeight > 0) {
      const printHeight = Math.min(remainingHeight, pageHeight - 20);
      const printCanvas = document.createElement("canvas");
      printCanvas.width = canvas.width;
      printCanvas.height = (printHeight / imgHeight) * canvas.height;
      const ctx = printCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(
          canvas,
          0,
          srcY,
          canvas.width,
          printCanvas.height,
          0,
          0,
          canvas.width,
          printCanvas.height
        );
      }
      const pageData = printCanvas.toDataURL("image/jpeg", 0.97);
      pdf.addImage(pageData, "JPEG", 10, yOffset, imgWidth, printHeight);
      remainingHeight -= printHeight;
      srcY += printCanvas.height;
      if (remainingHeight > 0) {
        pdf.addPage();
        yOffset = 10;
      }
    }
  }

  pdf.save(`${filename}.pdf`);
}

// ---- JSON Download ----
export function downloadAsJSON(data: unknown, filename: string = "marksheet-data"): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `${filename}.json`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

// ---- CSV Download ----
export function downloadAsCSV(
  students: Student[],
  subjects: Subject[],
  results: CalculatedStudentResult[],
  filename: string = "marksheet-results"
): void {
  const headers = [
    "Roll No",
    "Full Name",
    "Class",
    "Section",
    "Reg No",
    "Exam",
    "Academic Year",
    ...subjects.flatMap((s) => [
      `${s.name} Theory`,
      `${s.name} Practical`,
      `${s.name} Internal`,
      `${s.name} Total`,
    ]),
    "Total Obtained",
    "Total Maximum",
    "Percentage (%)",
    "GPA",
    "Attendance (%)",
    "Result Status",
  ];

  const rows = students.map((s, idx) => {
    const res = results[idx];
    const markCols: (string | number)[] = subjects.flatMap((sub): (string | number)[] => {
      const sr = res.subjectResults.find((r) => r.subjectId === sub.id);
      if (!sr) return ["", "", "", ""];
      if (sr.isAbsent) return ["ABS", "ABS", "ABS", "ABS"];
      return [sr.theoryObtained, sr.practicalObtained, sr.internalObtained, sr.totalObtained];
    });

    return [
      s.rollNumber,
      s.fullName,
      s.className,
      s.section,
      s.registrationNumber,
      s.examination,
      s.academicYear,
      ...markCols,
      res.totalObtained,
      res.totalMaximum,
      res.percentage,
      res.gpa,
      res.attendancePercentage,
      res.resultStatus,
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) =>
          typeof cell === "string" && cell.includes(",") ? `"${cell}"` : cell
        )
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `${filename}.csv`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

// ---- XLSX Download ----
export async function downloadAsXLSX(
  students: Student[],
  subjects: Subject[],
  results: CalculatedStudentResult[],
  institution: { name: string; academicYear?: string },
  filename: string = "marksheet-results"
): Promise<void> {
  const XLSX = await import("xlsx");

  // Sheet 1 — Summary
  const summaryHeaders = [
    "Roll No",
    "Full Name",
    "Class",
    "Section",
    "Reg No",
    "Attendance (%)",
    "Total Obtained",
    "Total Maximum",
    "Percentage (%)",
    "GPA",
    "Result Status",
  ];

  const summaryRows = students.map((s, idx) => {
    const res = results[idx];
    return [
      s.rollNumber,
      s.fullName,
      s.className,
      s.section,
      s.registrationNumber,
      res.attendancePercentage,
      res.totalObtained,
      res.totalMaximum,
      res.percentage,
      res.gpa,
      res.resultStatus,
    ];
  });

  const summarySheet = XLSX.utils.aoa_to_sheet([summaryHeaders, ...summaryRows]);

  // Style column widths
  summarySheet["!cols"] = [
    { wch: 8 }, { wch: 24 }, { wch: 12 }, { wch: 8 }, { wch: 18 },
    { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 8 }, { wch: 14 },
  ];

  // Sheet 2 — Detailed Marks
  const marksHeaders = [
    "Roll No",
    "Full Name",
    ...subjects.flatMap((s) => [
      `${s.name} Theory (/${s.theoryMaximum})`,
      `${s.name} Practical (/${s.practicalMaximum})`,
      `${s.name} Internal (/${s.internalMaximum})`,
      `${s.name} Total (/${s.theoryMaximum + s.practicalMaximum + s.internalMaximum})`,
      `${s.name} Grade`,
    ]),
    "Overall %",
    "GPA",
    "Status",
  ];

  const marksRows = students.map((s, idx) => {
    const res = results[idx];
    const markCols = subjects.flatMap((sub) => {
      const sr = res.subjectResults.find((r) => r.subjectId === sub.id);
      if (!sr) return ["", "", "", "", ""];
      if (sr.isAbsent) return ["ABS", "ABS", "ABS", "ABS", "ABS"];
      return [sr.theoryObtained, sr.practicalObtained, sr.internalObtained, sr.totalObtained, sr.grade];
    });
    return [s.rollNumber, s.fullName, ...markCols, res.percentage, res.gpa, res.resultStatus];
  });

  const marksSheet = XLSX.utils.aoa_to_sheet([marksHeaders, ...marksRows]);

  // Workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, summarySheet, "Result Summary");
  XLSX.utils.book_append_sheet(wb, marksSheet, "Detailed Marks");

  XLSX.writeFile(wb, `${filename}.xlsx`);
}
