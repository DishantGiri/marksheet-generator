export interface Institution {
  name: string;
  code: string;
  motto: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  principalName: string;
  authorizedSignatory: string;
  checkedBy?: string;
  dateOfIssue?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  theoryMaximum: number;
  practicalMaximum: number;
  internalMaximum: number;
  passingMarks: number;
  isOptional: boolean;
  order: number;
}

export interface SubjectMarks {
  subjectId: string;
  theory: number;
  practical: number;
  internal: number;
  absent: boolean;
}

export interface Student {
  id: string;
  fullName: string;
  rollNumber: string;
  registrationNumber: string;
  admissionNumber: string;
  className: string;
  section: string;
  academicYear: string;
  examination: string;
  dateOfBirth: string;
  guardianName: string;
  photoUrl?: string;
  daysPresent: number;
  totalWorkingDays: number;
  subjectsMarks: SubjectMarks[];
  createdAt: string;
  updatedAt: string;
}

export interface GradeRule {
  id: string;
  grade: string;
  minimumPercentage: number;
  maximumPercentage: number;
  gradePoint: number;
  description: string;
  isPassing: boolean;
}

export interface CalculatedSubjectResult {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  theoryObtained: number;
  theoryMaximum: number;
  practicalObtained: number;
  practicalMaximum: number;
  internalObtained: number;
  internalMaximum: number;
  totalObtained: number;
  totalMaximum: number;
  passingMarks: number;
  isOptional: boolean;
  isAbsent: boolean;
  isPassed: boolean;
  grade: string;
  gradePoint: number;
}

export interface CalculatedStudentResult {
  totalObtained: number;
  totalMaximum: number;
  percentage: number;
  gpa: number;
  resultStatus: 'PASS' | 'FAIL' | 'COMPARTMENT' | 'ABSENT';
  failedSubjectsCount: number;
  attendancePercentage: number;
  subjectResults: CalculatedSubjectResult[];
}

export type MarksheetTemplateId =
  | 'classic'
  | 'modern'
  | 'minimal'
  | 'formal'
  | 'compact'
  | 'university'
  | 'nepal_board'
  | 'transcript'
  | 'report_card';

export interface MarksheetTemplateOption {
  id: MarksheetTemplateId;
  name: string;
  description: string;
  previewColor: string;
}
