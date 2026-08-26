import {
  Student,
  Subject,
  GradeRule,
  CalculatedSubjectResult,
  CalculatedStudentResult,
} from '@/types/marksheet';

export function calculateGrade(
  percentage: number,
  gradeRules: GradeRule[]
): { grade: string; gradePoint: number } {
  const sortedRules = [...gradeRules].sort(
    (a, b) => b.minimumPercentage - a.minimumPercentage
  );

  const matched = sortedRules.find(
    (rule) =>
      percentage >= rule.minimumPercentage && percentage <= rule.maximumPercentage
  );

  if (matched) {
    return { grade: matched.grade, gradePoint: matched.gradePoint };
  }

  // Fallback
  if (percentage >= 90) return { grade: 'A+', gradePoint: 4.0 };
  if (percentage >= 80) return { grade: 'A', gradePoint: 3.6 };
  if (percentage >= 70) return { grade: 'B+', gradePoint: 3.2 };
  if (percentage >= 60) return { grade: 'B', gradePoint: 2.8 };
  if (percentage >= 50) return { grade: 'C+', gradePoint: 2.4 };
  if (percentage >= 40) return { grade: 'C', gradePoint: 2.0 };
  if (percentage >= 35) return { grade: 'D', gradePoint: 1.6 };
  return { grade: 'F', gradePoint: 0.0 };
}

export function calculateStudentResult(
  student: Student,
  subjects: Subject[],
  gradeRules: GradeRule[]
): CalculatedStudentResult {
  const sortedSubjects = [...subjects].sort((a, b) => a.order - b.order);

  let totalObtained = 0;
  let totalMaximum = 0;
  let totalGradePoints = 0;
  let gradedSubjectsCount = 0;
  let failedSubjectsCount = 0;
  let absentSubjectsCount = 0;

  const subjectResults: CalculatedSubjectResult[] = sortedSubjects.map((subject) => {
    const markEntry = student.subjectsMarks.find(
      (m) => m.subjectId === subject.id
    );

    const isAbsent = markEntry ? markEntry.absent : false;
    const theoryObtained = isAbsent ? 0 : Math.max(0, markEntry?.theory ?? 0);
    const practicalObtained = isAbsent ? 0 : Math.max(0, markEntry?.practical ?? 0);
    const internalObtained = isAbsent ? 0 : Math.max(0, markEntry?.internal ?? 0);

    const subjectMax =
      subject.theoryMaximum + subject.practicalMaximum + subject.internalMaximum;
    const subjectObtained = theoryObtained + practicalObtained + internalObtained;

    const subjectPercentage =
      subjectMax > 0 ? (subjectObtained / subjectMax) * 100 : 0;
    const { grade, gradePoint } = calculateGrade(subjectPercentage, gradeRules);

    const isPassed = !isAbsent && subjectObtained >= subject.passingMarks;

    if (!subject.isOptional) {
      totalObtained += subjectObtained;
      totalMaximum += subjectMax;
      totalGradePoints += gradePoint;
      gradedSubjectsCount++;

      if (isAbsent) {
        absentSubjectsCount++;
        failedSubjectsCount++;
      } else if (!isPassed) {
        failedSubjectsCount++;
      }
    }

    return {
      subjectId: subject.id,
      subjectName: subject.name,
      subjectCode: subject.code,
      theoryObtained,
      theoryMaximum: subject.theoryMaximum,
      practicalObtained,
      practicalMaximum: subject.practicalMaximum,
      internalObtained,
      internalMaximum: subject.internalMaximum,
      totalObtained: subjectObtained,
      totalMaximum: subjectMax,
      passingMarks: subject.passingMarks,
      isOptional: subject.isOptional,
      isAbsent,
      isPassed,
      grade: isAbsent ? 'ABS' : grade,
      gradePoint: isAbsent ? 0 : gradePoint,
    };
  });

  const percentage =
    totalMaximum > 0 ? Number(((totalObtained / totalMaximum) * 100).toFixed(2)) : 0;

  const gpa =
    gradedSubjectsCount > 0
      ? Number((totalGradePoints / gradedSubjectsCount).toFixed(2))
      : 0;

  const attendancePercentage =
    student.totalWorkingDays > 0
      ? Number(
          ((student.daysPresent / student.totalWorkingDays) * 100).toFixed(1)
        )
      : 100;

  let resultStatus: 'PASS' | 'FAIL' | 'COMPARTMENT' | 'ABSENT' = 'PASS';

  if (absentSubjectsCount === subjects.length && subjects.length > 0) {
    resultStatus = 'ABSENT';
  } else if (failedSubjectsCount === 1 || failedSubjectsCount === 2) {
    resultStatus = 'COMPARTMENT';
  } else if (failedSubjectsCount >= 3 || percentage < 35 || attendancePercentage < 60) {
    resultStatus = 'FAIL';
  }

  return {
    totalObtained,
    totalMaximum,
    percentage,
    gpa,
    resultStatus,
    failedSubjectsCount,
    attendancePercentage,
    subjectResults,
  };
}
