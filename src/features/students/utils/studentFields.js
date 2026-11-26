export function getStudentDepartment(student) {
  return student.department || student.departmentName || "";
}

export function getStudentCourse(student) {
  return student.course || student.courseName || "";
}

export function getStudentBatch(student) {
  return (
    student.batch ||
    student.academicBatch ||
    student.batchName ||
    student.academicYear ||
    ""
  );
}

export function getStudentStatus(student) {
  return student.status || "active";
}

export function getDistinctStudentValues(students, getValue) {
  return [...new Set(students.map(getValue).filter(Boolean))]
    .map(String)
    .sort((left, right) => left.localeCompare(right));
}
