import React, { useMemo, useState } from "react";
import { Eye, RotateCcw, Search, Users, X } from "lucide-react";
import {
  getStudentBatch,
  getStudentCourse,
  getStudentDepartment,
  getStudentStatus,
} from "../utils/studentFields.js";
import "./FormerStudentsPage.css";

function findRelatedName(records, id, fallback, nameField = "name") {
  if (fallback) return fallback;
  const record = records.find((item) => String(item.id) === String(id));
  return record?.[nameField] || "";
}

function formatFieldLabel(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function displayValue(value) {
  if (value === undefined || value === null || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function StudentDetails({ student, departments, courses, batches, onClose }) {
  const fields = [
    ["Student ID", student.id],
    ["Name", student.name],
    ["Email", student.email],
    ["Phone", student.phone],
    ["Gender", student.gender],
    ["Department ID", student.departmentId],
    [
      "Department",
      findRelatedName(
        departments,
        student.departmentId,
        getStudentDepartment(student)
      ),
    ],
    [
      "Course ID",
      student.courseId,
    ],
    [
      "Course",
      findRelatedName(courses, student.courseId, getStudentCourse(student)),
    ],
    [
      "Batch ID",
      student.batchId,
    ],
    [
      "Academic Batch",
      findRelatedName(batches, student.batchId, getStudentBatch(student)),
    ],
    ["Admission Year", student.admissionYear],
    ["Graduation Year", student.graduationYear],
    ["Address", student.address],
    ["Status", getStudentStatus(student)],
  ];
  const shownKeys = new Set([
    "id",
    "name",
    "email",
    "phone",
    "gender",
    "departmentId",
    "department",
    "departmentName",
    "courseId",
    "course",
    "courseName",
    "batchId",
    "batch",
    "batchName",
    "academicBatch",
    "academicBatchId",
    "academicYear",
    "admissionYear",
    "graduationYear",
    "address",
    "status",
  ]);
  const additionalFields = Object.entries(student).filter(
    ([key]) => !shownKeys.has(key)
  );

  return (
    <div className="former-modal-overlay" role="presentation" onMouseDown={onClose}>
      <section
        className="former-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="former-details-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="former-details-heading">
          <div>
            <span className="former-eyebrow">STUDENT RECORD</span>
            <h2 id="former-details-title">{student.name || "Student Details"}</h2>
            <span className={`status-badge status-${getStudentStatus(student)}`}>
              {getStudentStatus(student)}
            </span>
          </div>
          <button
            type="button"
            className="former-icon-button"
            onClick={onClose}
            aria-label="Close student details"
          >
            <X size={19} />
          </button>
        </div>
        <dl className="former-details-grid">
          {fields.map(([label, value]) => (
            <div className="former-detail-item" key={label}>
              <dt>{label}</dt>
              <dd>{displayValue(value)}</dd>
            </div>
          ))}
          {additionalFields.map(([key, value]) => (
            <div className="former-detail-item" key={key}>
              <dt>{formatFieldLabel(key)}</dt>
              <dd>{displayValue(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

function FormerStudentsPage({
  students,
  departments,
  courses,
  batches,
  onRestoreStudent,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const formerStudents = useMemo(
    () =>
      students.filter((student) =>
        ["graduated", "withdrawn"].includes(getStudentStatus(student))
      ),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return formerStudents.filter((student) => {
      const department = findRelatedName(
        departments,
        student.departmentId,
        getStudentDepartment(student)
      );
      const course = findRelatedName(courses, student.courseId, getStudentCourse(student));
      const batch = findRelatedName(batches, student.batchId, getStudentBatch(student));
      const matchesSearch = !query ||
        [
          student.name,
          student.email,
          student.phone,
          department,
          course,
          batch,
          student.admissionYear,
          student.graduationYear,
        ].some((value) => String(value || "").toLocaleLowerCase().includes(query));
      const matchesStatus =
        statusFilter === "all" || getStudentStatus(student) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [batches, courses, departments, formerStudents, search, statusFilter]);

  const handleRestore = (student) => {
    if (
      window.confirm(
        `Restore ${student.name || "this student"} to Active? Their existing information will be preserved.`
      )
    ) {
      onRestoreStudent(student.id);
    }
  };

  return (
    <div className="former-students-page">
      <section className="former-intro">
        <div className="former-intro-icon"><Users size={24} /></div>
        <div>
          <span className="former-eyebrow">STUDENT RECORDS</span>
          <h2>Former Students</h2>
          <p>Review graduated and withdrawn student records.</p>
        </div>
        <div className="former-total">
          <strong>{formerStudents.length}</strong>
          <span>former students</span>
        </div>
      </section>

      <section className="former-panel">
        <div className="former-panel-heading">
          <div>
            <h2>Former Student Records</h2>
            <p>Records remain preserved in the student collection.</p>
          </div>
          <div className="former-controls">
            <label className="former-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search former students..."
                aria-label="Search former students"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className="former-status-filter">
              <span className="sr-only">Filter by former student status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All former students</option>
                <option value="graduated">Graduated</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </label>
          </div>
        </div>

        <div className="former-table-wrapper">
          <table className="former-table">
            <thead>
              <tr>
                <th>STUDENT NAME</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>DEPARTMENT</th>
                <th>COURSE</th>
                <th>ACADEMIC BATCH</th>
                <th>ADMISSION YEAR</th>
                <th>GRADUATION YEAR</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const status = getStudentStatus(student);
                return (
                  <tr key={student.id}>
                    <td className="former-student-name">{student.name || "—"}</td>
                    <td>{student.email || "—"}</td>
                    <td>{student.phone || "—"}</td>
                    <td>
                      {findRelatedName(
                        departments,
                        student.departmentId,
                        getStudentDepartment(student)
                      ) || "—"}
                    </td>
                    <td>
                      {findRelatedName(
                        courses,
                        student.courseId,
                        getStudentCourse(student)
                      ) || "—"}
                    </td>
                    <td>
                      {findRelatedName(
                        batches,
                        student.batchId,
                        getStudentBatch(student)
                      ) || "—"}
                    </td>
                    <td>{student.admissionYear || "—"}</td>
                    <td>{student.graduationYear || "—"}</td>
                    <td>
                      <span className={`status-badge status-${status}`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div className="former-row-actions">
                        <button
                          type="button"
                          className="former-icon-button"
                          onClick={() => setSelectedStudent(student)}
                          aria-label={`View details for ${student.name || "student"}`}
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="former-restore-button"
                          onClick={() => handleRestore(student)}
                          aria-label={`Restore ${student.name || "student"} to active`}
                          title="Restore to active"
                        >
                          <RotateCcw size={15} />
                          <span>Restore</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredStudents.length === 0 && (
            <div className="former-empty-state">
              <Users size={27} />
              <h3>{formerStudents.length ? "No records match your search" : "No former students yet"}</h3>
              <p>
                {formerStudents.length
                  ? "Try another search or status filter."
                  : "Graduated and withdrawn student records will appear here."}
              </p>
            </div>
          )}
        </div>
        <div className="former-table-footer">
          Showing {filteredStudents.length} of {formerStudents.length} former students
        </div>
      </section>

      {selectedStudent && (
        <StudentDetails
          student={selectedStudent}
          departments={departments}
          courses={courses}
          batches={batches}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}

export default FormerStudentsPage;
