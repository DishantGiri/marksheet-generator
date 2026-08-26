Marksheet Generator Skill
Purpose

This skill defines how to build, maintain, validate, and improve a professional Marksheet Generator application.

The skill is focused exclusively on marksheet generation and related workflows.

Core Responsibilities

The implementation should be able to:

Create and manage student records.
Create and manage subjects.
Enter theory, practical, and internal marks.
Calculate totals automatically.
Calculate percentages automatically.
Calculate grades and grade points.
Determine pass/fail status.
Calculate GPA/CGPA when configured.
Manage attendance.
Generate professional marksheets.
Preview marksheets in real time.
Print marksheets.
Export marksheets to PDF.
Generate marksheets for multiple students.
Import student data from CSV.
Export result data.
Customize marksheet templates.
Data Model

Use a structured data model.

Student
Student
- id
- fullName
- rollNumber
- registrationNumber
- admissionNumber
- className
- section
- academicYear
- examination
- dateOfBirth
- guardianName
- photo
- attendance
- subjects
- result
- createdAt
- updatedAt

Subject
Subject
- id
- name
- code
- theoryMaximum
- practicalMaximum
- internalMaximum
- passingMarks
- isOptional
- order

Marks
Marks
- subjectId
- theory
- practical
- internal
- absent

Grade Rule
GradeRule
- grade
- minimumPercentage
- maximumPercentage
- gradePoint
- description
- isPassing

Institution
Institution
- name
- logo
- address
- phone
- email
- website
- code
- motto
- principalName
- authorizedSignatory

Calculation Rules

All calculations must be performed programmatically.

Subject Total
subjectTotal =
    theoryObtained +
    practicalObtained +
    internalObtained

Subject Maximum
subjectMaximum =
    theoryMaximum +
    practicalMaximum +
    internalMaximum

Overall Total
totalObtained = sum(all subject totals)
totalMaximum = sum(all subject maximums)

Percentage
percentage =
    (totalObtained / totalMaximum) * 100

Grade

Determine the grade from the configured grading rules.

Never hard-code grade ranges inside the marksheet component.

Result

Result determination must consider the configured rules, including:

Subject passing marks.
Overall passing percentage.
Theory minimum.
Practical minimum.
Internal minimum.
Attendance requirement.
Absent subjects.
Optional subjects.
Compartment rules.
Validation

Always validate user input before calculating or generating a marksheet.

Reject:

Negative marks.
Marks above maximum marks.
Invalid percentages.
Invalid grade ranges.
Empty required student information.
Duplicate student identifiers where uniqueness is required.
Invalid attendance values.
Invalid subject configurations.

Validation errors should be shown close to the relevant field.

Calculation Integrity

Never allow users to manually override calculated:

Subject totals.
Overall totals.
Percentage.
Grade.
GPA.
Result.

These values must be derived from source data.

If source data changes, calculated values must update immediately.

Absent Students

Support explicit absent states.

An absent student/subject should not be treated as ordinary zero marks unless the configured rules explicitly require that behavior.

Display an appropriate status such as:

ABS
Absent


rather than silently converting absence into a numerical score.

Optional Subjects

Optional subjects must be clearly identified.

The calculation engine must know whether an optional subject contributes to:

Total marks.
Percentage.
GPA.
Final result.

Do not assume optional subjects are always included.

Attendance

Attendance should be calculated as:

attendancePercentage =
    (daysPresent / totalWorkingDays) * 100


Validate that:

daysPresent <= totalWorkingDays


and neither value is negative.

Marksheet Generation

The marksheet generator should receive structured data and produce the final document.

Separate:

Student Data
      ↓
Calculation Engine
      ↓
Result Data
      ↓
Marksheet Template
      ↓
Preview / Print / PDF


Do not mix calculation logic directly into visual template components.

Templates

Templates should be data-driven.

Support:

Classic.
Modern.
Minimal.
Formal.
Compact.

A template should control presentation only.

Changing a template must not modify student marks or calculation results.

Preview

The preview must always represent the current calculated state.

When the user changes:

Student details.
Marks.
Subjects.
Grading rules.
Institution information.
Template settings.

the preview should update accordingly.

PDF

PDF generation must preserve:

A4 dimensions.
Margins.
Typography.
Tables.
Colors.
Images.
Signatures.
Watermarks.
Page breaks.

Before exporting, ensure the marksheet has no clipped or overflowing content.

Printing

Use dedicated print styles.

Hide:

Navigation.
Buttons.
Editing controls.
Dashboards.
Unnecessary UI.

Keep visible:

Marksheet.
Header.
Student information.
Marks.
Results.
Signatures.
Footer.
Bulk Generation

For multiple students:

Validate all records.
Calculate each result independently.
Generate each marksheet.
Preserve student-specific information.
Report failed records separately.
Never allow one invalid student record to corrupt other records.
CSV Import

CSV import should:

Read the file.
Detect/map columns.
Validate headers.
Validate student records.
Validate marks.
Detect duplicates.
Show an import preview.
Report errors.
Import only valid records.

Never silently discard invalid data.

State Management

Keep source data and derived data separate.

Source Data
Student information.
Subject configuration.
Marks.
Institution settings.
Grading configuration.
Derived Data
Subject totals.
Overall totals.
Percentage.
Grade.
GPA.
Result.
Attendance percentage.

Derived data should be recalculated rather than independently edited.

Persistence

Persist important user data safely.

At minimum preserve:

Students.
Subjects.
Institution configuration.
Grading rules.
Template configuration.

Autosave should prevent accidental data loss.

UI Guidelines

The interface should prioritize the marksheet workflow.

Recommended flow:

Dashboard
   ↓
Student
   ↓
Subjects & Marks
   ↓
Calculated Result
   ↓
Marksheet Preview
   ↓
Print / PDF


Use clear actions such as:

Add Student
Add Subject
Save
Preview
Generate
Print
Download PDF
Import
Export
Accessibility

All interactive controls should have:

Accessible labels.
Keyboard support.
Visible focus states.
Appropriate contrast.
Meaningful error messages.

Do not rely solely on color to communicate pass/fail status.

Error Handling

Errors should be understandable to non-technical users.

Prefer:

Practical marks cannot be greater than 50.


instead of:

Invalid input.


For system failures, provide a safe fallback and preserve user-entered data whenever possible.

Testing

Test the calculation engine independently.

Minimum test cases:

All full marks.
All zero marks.
Boundary passing marks.
Boundary grade percentages.
Failed subject.
Failed overall result.
Absent subject.
Absent student.
Optional subject.
Decimal marks.
Different maximum marks.
Missing marks.
Invalid marks.
Attendance failure.
Custom grading system.
GPA/CGPA calculation.
Multiple students.
Quality Rules

Never:

Hard-code calculated totals.
Hard-code one grading system.
Allow marks above maximum.
Silently convert absent into zero.
Mix calculation logic with presentation unnecessarily.
Destroy entered data during validation.
Generate a PDF with clipped content.
Display stale calculated results.

Always:

Validate input.
Recalculate derived values.
Keep calculation logic reusable.
Keep templates independent from data.
Provide clear errors.
Preserve user data.
Test boundary conditions.
Verify print/PDF output.
Definition of Done

A marksheet-generator implementation is complete when a user can:

Configure an institution.
Configure subjects.
Configure grading rules.
Create a student.
Enter marks.
Receive accurate automatic calculations.
See the final result.
Preview a professional marksheet.
Select a template.
Add logo/photo/signatures.
Print the marksheet.
Download a PDF.
Manage multiple students.
Import student records.
Generate marksheets in bulk.
Export result information.

The primary success criteria are calculation accuracy, reliable validation, professional document output, print/PDF quality, and a simple marksheet-generation workflow.