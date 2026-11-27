import React from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import AppShell from "../components/layout/AppShell.jsx";
import DepartmentsPage from "../features/departments/pages/DepartmentsPage.jsx";
import CoursesPage from "../features/courses/pages/CoursesPage.jsx";
import BatchesPage from "../features/batches/pages/BatchesPage.jsx";
import AdminLoginPage from "../features/auth/pages/AdminLoginPage.jsx";
import DashboardPage from "../features/dashboard/pages/DashboardPage.jsx";
import StudentListPage from "../features/students/pages/StudentListPage.jsx";
import FormerStudentsPage from "../features/students/pages/FormerStudentsPage.jsx";
import DataBackupPage from "../features/backup/pages/DataBackupPage.jsx";

function RequireAdmin({ isAuthenticated }) {
  const location = useLocation();

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location }} />;
}

function AppRoutes({
  students,
  departments,
  courses,
  batches,
  onSave,
  onImportStudents,
  onWithdraw,
  onRestoreStudent,
  onSaveDepartment,
  onSaveCourse,
  onArchiveDepartment,
  onArchiveCourse,
  onSaveBatch,
  onArchiveBatch,
  search,
  onSearchChange,
  isAuthenticated,
  onAuthenticated,
  onLogout,
}) {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <AdminLoginPage onLogin={onAuthenticated} />
        }
      />
      <Route element={<RequireAdmin isAuthenticated={isAuthenticated} />}>
        <Route
          element={
            <AppShell
              search={search}
              onSearchChange={onSearchChange}
              onLogout={onLogout}
            />
          }
        >
          <Route index element={<DashboardPage students={students} />} />
          <Route
            path="students"
            element={
              <StudentListPage
                students={students}
                departments={departments}
                courses={courses}
                batches={batches}
                search={search}
                onWithdraw={onWithdraw}
                onSave={onSave}
                onImportStudents={onImportStudents}
                onSaveDepartment={onSaveDepartment}
                onSaveCourse={onSaveCourse}
              />
            }
          />
          <Route
            path="departments"
            element={
              <DepartmentsPage
                departments={departments}
                students={students}
                onSaveDepartment={onSaveDepartment}
                onArchiveDepartment={onArchiveDepartment}
              />
            }
          />
          <Route
            path="courses"
            element={
              <CoursesPage
                courses={courses}
                departments={departments}
                batches={batches}
                students={students}
                onSaveCourse={onSaveCourse}
                onArchiveCourse={onArchiveCourse}
              />
            }
          />
          <Route
            path="batches"
            element={
              <BatchesPage
                batches={batches}
                departments={departments}
                courses={courses}
                students={students}
                onSaveBatch={onSaveBatch}
                onArchiveBatch={onArchiveBatch}
              />
            }
          />
          <Route
            path="archive"
            element={
              <FormerStudentsPage
                students={students}
                departments={departments}
                courses={courses}
                batches={batches}
                onRestoreStudent={onRestoreStudent}
              />
            }
          />
          <Route path="backup" element={<DataBackupPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
    </Routes>
  );
}

export default AppRoutes;
