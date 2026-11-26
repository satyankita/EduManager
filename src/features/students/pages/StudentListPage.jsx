import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserPlus, Users, GraduationCap, BookOpen } from "lucide-react";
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

function StudentListPage({
  students,
  departments,
  courses,
  batches,
  search,
  onWithdraw,
  onSave,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(() =>
    Boolean(location.state?.openRegistration)
  );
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
          <button className="primary-btn desktop-add" onClick={openAddForm}>
            <UserPlus size={18} /> Add Student
          </button>
        </div>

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
        />
      )}
    </>
  );
}

export default StudentListPage;
