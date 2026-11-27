import {
  getStudentBatch,
  getStudentCourse,
  getStudentDepartment,
  getStudentStatus,
} from "./studentFields.js";

const STUDENT_CSV_COLUMNS = [
  "Student ID",
  "Name",
  "Email",
  "Phone",
  "Gender",
  "Department",
  "Course",
  "Batch",
  "Admission Year",
  "Graduation Year",
  "Address",
  "Status",
];

function escapeCsvValue(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function getRelatedName(recordsById, id, fallback) {
  const record = id === undefined || id === null
    ? undefined
    : recordsById.get(String(id));
  return record?.name || fallback || "";
}

export function createStudentsCsv(students, departments, courses, batches) {
  const departmentsById = new Map(
    departments.map((department) => [String(department.id), department])
  );
  const coursesById = new Map(
    courses.map((course) => [String(course.id), course])
  );
  const batchesById = new Map(
    batches.map((batch) => [String(batch.id), batch])
  );
  const rows = [
    STUDENT_CSV_COLUMNS,
    ...students.map((student) => {
      const batch = student.batchId === undefined || student.batchId === null
        ? undefined
        : batchesById.get(String(student.batchId));

      return [
        student.id,
        student.name,
        student.email,
        student.phone,
        student.gender,
        getRelatedName(
          departmentsById,
          student.departmentId,
          getStudentDepartment(student)
        ),
        getRelatedName(
          coursesById,
          student.courseId,
          getStudentCourse(student)
        ),
        getRelatedName(
          batchesById,
          student.batchId,
          getStudentBatch(student)
        ),
        student.admissionYear ?? batch?.admissionYear,
        student.graduationYear ?? batch?.graduationYear,
        student.address,
        getStudentStatus(student),
      ];
    }),
  ];

  return rows
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n");
}

export function getStudentsCsvFilename(date = new Date()) {
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  return `edumanage-students-${localDate}.csv`;
}
