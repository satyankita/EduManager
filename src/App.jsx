import React, { useEffect, useState } from "react";
import AppRoutes from "./routes/AppRoutes.jsx";
import {
  authenticateDemoAdmin,
  clearDemoAdminSession,
  isDemoAdminAuthenticated,
} from "./features/auth/demoAuth.js";
import { getStudentDepartment } from "./features/students/utils/studentFields.js";
import { initialStudents } from "./features/students/data/initialStudents.js";
import "./App.css";

function App() {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem("students");

    if (!saved) return initialStudents;

    try {
      return JSON.parse(saved).map((student) => ({
        ...student,
        status: student.status || "active",
      }));
    } catch {
      return initialStudents;
    }
  });
  const [departments, setDepartments] = useState(() => {
    const saved = localStorage.getItem("departments");
    if (!saved) return [];

    try {
      const parsedDepartments = JSON.parse(saved);
      return Array.isArray(parsedDepartments) ? parsedDepartments : [];
    } catch {
      return [];
    }
  });
  const [courses, setCourses] = useState(() => {
    const saved = localStorage.getItem("courses");
    if (!saved) return [];

    try {
      const parsedCourses = JSON.parse(saved);
      return Array.isArray(parsedCourses) ? parsedCourses : [];
    } catch {
      return [];
    }
  });
  const [batches, setBatches] = useState(() => {
    const saved = localStorage.getItem("batches");
    if (!saved) return [];

    try {
      const parsedBatches = JSON.parse(saved);
      return Array.isArray(parsedBatches) ? parsedBatches : [];
    } catch {
      return [];
    }
  });
  const [search, setSearch] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(
    isDemoAdminAuthenticated
  );

  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem("departments", JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem("courses", JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem("batches", JSON.stringify(batches));
  }, [batches]);

  const handleSave = (studentData, editingStudent) => {
    if (editingStudent) {
      setStudents((previousStudents) =>
        previousStudents.map((student) =>
          student.id === editingStudent.id
            ? { ...student, ...studentData }
            : student
        )
      );
      return;
    }

    setStudents((previousStudents) => [
      ...previousStudents,
      { id: Date.now(), ...studentData },
    ]);
  };

  const handleWithdraw = (id) => {
    if (window.confirm("Archive this student as withdrawn? Their record will be preserved.")) {
      setStudents((previousStudents) =>
        previousStudents.map((student) =>
          student.id === id
            ? { ...student, status: "withdrawn" }
            : student
        )
      );
    }
  };

  const handleRestoreStudent = (id) => {
    setStudents((previousStudents) =>
      previousStudents.map((student) =>
        student.id === id
          ? { ...student, status: "active" }
          : student
      )
    );
  };

  const handleSaveDepartment = (departmentData) => {
    if (departmentData.id) {
      setDepartments((previousDepartments) =>
        previousDepartments.map((department) =>
          department.id === departmentData.id
            ? { ...department, ...departmentData }
            : department
        )
      );
      return;
    }

    const id = globalThis.crypto?.randomUUID?.()
      || `department-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setDepartments((previousDepartments) => [
      ...previousDepartments,
      { ...departmentData, id, status: "active" },
    ]);
  };

  const handleArchiveDepartment = (id) => {
    const department = departments.find((item) => item.id === id);
    if (!department) return;

    const studentCount = students.filter((student) => {
      const studentDepartment = getStudentDepartment(student);
      return (
        String(student.departmentId || "") === String(department.id) ||
        String(studentDepartment).trim() === String(department.id) ||
        String(studentDepartment).trim().toLocaleLowerCase() ===
          department.name.trim().toLocaleLowerCase()
      );
    }).length;
    const confirmation = studentCount
      ? `Archive "${department.name}"? ${studentCount} associated student record(s) will be preserved.`
      : `Archive "${department.name}"?`;

    if (window.confirm(confirmation)) {
      setDepartments((previousDepartments) =>
        previousDepartments.map((item) =>
          item.id === id ? { ...item, status: "archived" } : item
        )
      );
    }
  };

  const handleSaveCourse = (courseData) => {
    if (courseData.id) {
      setCourses((previousCourses) =>
        previousCourses.map((course) =>
          course.id === courseData.id
            ? { ...course, ...courseData }
            : course
        )
      );
      return;
    }

    const id = globalThis.crypto?.randomUUID?.()
      || `course-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setCourses((previousCourses) => [
      ...previousCourses,
      { ...courseData, id, status: "active" },
    ]);
  };

  const handleArchiveCourse = (id) => {
    const course = courses.find((item) => item.id === id);
    if (!course) return;

    const confirmation = `Archive "${course.name}"? Existing student records will be preserved.`;
    if (window.confirm(confirmation)) {
      setCourses((previousCourses) =>
        previousCourses.map((item) =>
          item.id === id ? { ...item, status: "archived" } : item
        )
      );
    }
  };

  const handleSaveBatch = (batchData) => {
    if (batchData.id) {
      setBatches((previousBatches) =>
        previousBatches.map((batch) =>
          batch.id === batchData.id ? { ...batch, ...batchData } : batch
        )
      );
      return;
    }

    const id = globalThis.crypto?.randomUUID?.()
      || `batch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setBatches((previousBatches) => [
      ...previousBatches,
      { ...batchData, id, status: "active" },
    ]);
  };

  const handleArchiveBatch = (id) => {
    const batch = batches.find((item) => item.id === id);
    if (!batch) return;

    if (window.confirm(`Archive "${batch.name}"? Its record will be preserved.`)) {
      setBatches((previousBatches) =>
        previousBatches.map((item) =>
          item.id === id ? { ...item, status: "archived" } : item
        )
      );
    }
  };

  const handleLogout = () => {
    clearDemoAdminSession();
    setIsAuthenticated(false);
  };

  const handleLogin = (email, password) => {
    const authenticated = authenticateDemoAdmin(email, password);
    if (authenticated) setIsAuthenticated(true);
    return authenticated;
  };

  return (
    <AppRoutes
      students={students}
      departments={departments}
      courses={courses}
      batches={batches}
      onSave={handleSave}
      onWithdraw={handleWithdraw}
      onRestoreStudent={handleRestoreStudent}
      onSaveDepartment={handleSaveDepartment}
      onArchiveDepartment={handleArchiveDepartment}
      onSaveCourse={handleSaveCourse}
      onArchiveCourse={handleArchiveCourse}
      onSaveBatch={handleSaveBatch}
      onArchiveBatch={handleArchiveBatch}
      search={search}
      onSearchChange={setSearch}
      isAuthenticated={isAuthenticated}
      onAuthenticated={handleLogin}
      onLogout={handleLogout}
    />
  );
}

export default App;
