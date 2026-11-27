import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserPlus, Users, GraduationCap, BookOpen, Download, Upload } from "lucide-react";
import StatsCard from "../../../components/dashboard/StatsCard.jsx";
import StudentFilters from "../components/StudentFilters.jsx";
import StudentTable from "../components/StudentTable.jsx";
import StudentForm from "../components/StudentForm.jsx";
import {
  getDistinctStudentValues,
  getStudentBatch,
  getStudentCourse,
  getStudentDepartment,
  getStudentStatus,
} from "../utils/studentFields.js";
import {
  createStudentsCsv,
  getStudentsCsvFilename,
} from "../utils/studentCsv.js";
import { importStudentsFromCsv } from "../utils/studentCsvImport.js";
import "./StudentListPage.css";

function StudentListPage({
  students,
  departments,
  courses,
  batches,
  search,
  onWithdraw,
  onSave,
  onImportStudents,
  onSaveDepartment,
  onSaveCourse,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const importInputRef = useRef(null);
  const [showForm, setShowForm] = useState(() =>
    Boolean(location.state?.openRegistration)
  );
  const [isImporting, setIsImporting] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [filters, setFilters] = useState({
    department: "all",
    course: "all",
    batch: "all",
    status: "all",
  });

  useEffect(() => {
    if (location.state?.openRegistration) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const activeStudents = students.filter((student) => getStudentStatus(student) === "active");
  const activeCourses = getDistinctStudentValues(activeStudents, getStudentCourse);
  const options = {
    departments: getDistinctStudentValues(students, getStudentDepartment),
    courses: getDistinctStudentValues(students, getStudentCourse),
    batches: getDistinctStudentValues(students, getStudentBatch),
    statuses: getDistinctStudentValues(students, getStudentStatus),
  };
  const filteredStudents = students.filter((student) => {
    const searchValues = [
      student.name,
      student.email,
      getStudentDepartment(student),
      getStudentCourse(student),
      getStudentBatch(student),
    ];
    const matchesSearch = searchValues.some((value) =>
      String(value || "").toLowerCase().includes(search.toLowerCase())
    );
    return matchesSearch &&
      (filters.department === "all" || String(getStudentDepartment(student)) === filters.department) &&
      (filters.course === "all" || String(getStudentCourse(student)) === filters.course) &&
      (filters.batch === "all" || String(getStudentBatch(student)) === filters.batch) &&
      (filters.status === "all" || String(getStudentStatus(student)) === filters.status);
  });

  const handleFilterChange = (key, value) => {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
  };

  const openAddForm = () => {
    setEditingStudent(null);
    setShowForm(true);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingStudent(null);
  };

  const handleExportCsv = () => {
    const csv = createStudentsCsv(students, departments, courses, batches);
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = getStudentsCsvFilename();
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
  };

  const handleImportCsv = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportSummary(null);

    try {
      const csvText = await file.text();
      const result = importStudentsFromCsv(
        csvText,
        students,
        departments,
        courses,
        batches
      );
      if (result.records.length) onImportStudents(result.records);
      setImportSummary({
        fileName: file.name,
        imported: result.records.length,
        skipped: result.skipped,
        errors: result.errors,
      });
    } catch (importError) {
      setImportSummary({
        fileName: file.name,
        imported: 0,
        skipped: 0,
        errors: [{
          row: null,
          reason: importError instanceof Error
            ? `Unable to read this file: ${importError.message}`
            : "Unable to read this file.",
        }],
      });
    } finally {
      input.value = "";
      setIsImporting(false);
    }
  };

  return (
    <>
      <section className="stats-grid">
        <StatsCard
          title="Active Students"
          value={activeStudents.length}
          icon={Users}
          color="purple"
        />
        <StatsCard
          title="Total Students"
          value={students.length}
          icon={GraduationCap}
          color="blue"
        />
        <StatsCard
          title="Courses"
          value={activeCourses.length}
          icon={BookOpen}
          color="pink"
        />
      </section>

      <section className="student-section">
        <div className="section-header">
          <div>
            <h2>All Students</h2>
            <p>Browse and manage student records across all departments.</p>
          </div>
          <div className="student-header-actions">
            <input
              ref={importInputRef}
              className="csv-import-input"
              type="file"
              accept=".csv,text/csv"
              aria-label="Choose a student CSV file"
              onChange={handleImportCsv}
            />
            <button
              type="button"
              className="export-csv-btn"
              onClick={() => importInputRef.current?.click()}
              disabled={isImporting}
              aria-label="Import students from CSV"
              title="Import students from CSV"
            >
              <Upload size={17} /> {isImporting ? "Importing..." : "Import CSV"}
            </button>
            <button
              type="button"
              className="export-csv-btn"
              onClick={handleExportCsv}
              aria-label="Export all students as CSV"
              title="Export all students as CSV"
            >
              <Download size={17} /> Export CSV
            </button>
            <button className="primary-btn desktop-add" onClick={openAddForm}>
              <UserPlus size={18} /> Add Student
            </button>
          </div>
        </div>

        {importSummary && (
          <section
            className={`csv-import-summary${importSummary.errors.length ? " csv-import-summary-errors" : ""}`}
            role={importSummary.errors.length ? "alert" : "status"}
            aria-label="CSV import results"
          >
            <div className="csv-import-summary-heading">
              <div>
                <h3>Import results</h3>
                <p>{importSummary.fileName}</p>
              </div>
              <button
                type="button"
                className="csv-import-dismiss"
                onClick={() => setImportSummary(null)}
                aria-label="Dismiss import results"
              >
                ×
              </button>
            </div>
            <div className="csv-import-counts">
              <span><strong>{importSummary.imported}</strong> imported</span>
              <span><strong>{importSummary.skipped}</strong> skipped</span>
            </div>
            {importSummary.errors.length > 0 && (
              <ul className="csv-import-errors">
                {importSummary.errors.map((error, index) => (
                  <li key={`${error.row ?? "file"}-${index}`}>
                    {error.row
                      ? <strong>Row {error.row}: </strong>
                      : <strong>File: </strong>}
                    {error.reason}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <StudentFilters
          filters={filters}
          options={options}
          onChange={handleFilterChange}
        />

        <StudentTable
          students={filteredStudents}
          showDepartment={options.departments.length > 0}
          onEdit={handleEdit}
          onWithdraw={onWithdraw}
        />

        <div className="table-footer">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </section>

      {showForm && (
        <StudentForm
          onSave={(studentData) => {
            onSave(studentData, editingStudent);
            handleClose();
          }}
          onClose={handleClose}
          editingStudent={editingStudent}
          departments={departments}
          courses={courses}
          batches={batches}
          onSaveDepartment={onSaveDepartment}
          onSaveCourse={onSaveCourse}
        />
      )}
    </>
  );
}

export default StudentListPage;
