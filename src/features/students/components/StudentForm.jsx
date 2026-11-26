import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { getStudentBatch, getStudentCourse, getStudentDepartment } from "../utils/studentFields.js";

function getInitialRelationshipId(student, idKey, nameKey, options, getName) {
  if (!student) return "";
  const savedId = student[idKey];
  if (savedId && options.some((option) => String(option.id) === String(savedId))) {
    return String(savedId);
  }

  const savedName = student[nameKey] || getName(student);
  const matched = options.find(
    (option) => option.name?.trim().toLocaleLowerCase() ===
      String(savedName || "").trim().toLocaleLowerCase()
  );
  return matched ? String(matched.id) : "";
}

function getInitialForm(student, departments, courses, batches) {
  const departmentId = getInitialRelationshipId(
    student,
    "departmentId",
    "departmentName",
    departments.filter((department) => department.status === "active"),
    getStudentDepartment
  );
  const courseId = getInitialRelationshipId(
    student,
    "courseId",
    "courseName",
    courses.filter(
      (course) =>
        course.status === "active" &&
        String(course.departmentId) === departmentId
    ),
    getStudentCourse
  );
  const resolvedBatchId = getInitialRelationshipId(
    student,
    "batchId",
    "batchName",
    batches.filter(
      (batch) =>
        batch.status === "active" &&
        String(batch.departmentId) === departmentId &&
        String(batch.courseId) === courseId
    ),
    getStudentBatch
  );
  const hasCompleteRelationship = Boolean(
    departmentId &&
    courseId &&
    resolvedBatchId &&
    courses.some(
      (course) =>
        String(course.id) === courseId &&
        String(course.departmentId) === departmentId &&
        course.status === "active"
    ) &&
    batches.some(
      (batch) =>
        String(batch.id) === resolvedBatchId &&
        String(batch.departmentId) === departmentId &&
        String(batch.courseId) === courseId &&
        batch.status === "active"
    )
  );
  const selectedDepartmentId = hasCompleteRelationship ? departmentId : "";
  const selectedCourseId = hasCompleteRelationship ? courseId : "";
  const batchId = hasCompleteRelationship ? resolvedBatchId : "";
  const selectedBatch = batches.find((batch) => String(batch.id) === batchId);

  return {
    name: student?.name || "",
    email: student?.email || "",
    phone: student?.phone || "",
    gender: student?.gender || "",
    departmentId: selectedDepartmentId,
    courseId: selectedCourseId,
    batchId,
    admissionYear: student?.admissionYear || selectedBatch?.admissionYear || "",
    graduationYear: student?.graduationYear || selectedBatch?.graduationYear || "",
    address: student?.address || "",
    status: student?.status || "active",
  };
}

function StudentForm({
  onSave,
  onClose,
  editingStudent,
  departments,
  courses,
  batches,
}) {
  const activeDepartments = departments.filter((department) => department.status === "active");
  const activeCourses = courses.filter((course) => course.status === "active");
  const activeBatches = batches.filter((batch) => batch.status === "active");

  const [form, setForm] = useState(() =>
    getInitialForm(editingStudent, departments, courses, batches)
  );
  const [error, setError] = useState("");

  const selectedDepartment = departments.find(
    (department) => String(department.id) === form.departmentId
  );
  const availableCourses = useMemo(
    () => activeCourses.filter(
      (course) => String(course.departmentId) === form.departmentId
    ),
    [activeCourses, form.departmentId]
  );
  const availableBatches = useMemo(
    () => activeBatches.filter(
      (batch) =>
        String(batch.departmentId) === form.departmentId &&
        String(batch.courseId) === form.courseId
    ),
    [activeBatches, form.courseId, form.departmentId]
  );
  const selectedCourse = courses.find(
    (course) => String(course.id) === form.courseId
  );
  const selectedBatch = batches.find(
    (batch) => String(batch.id) === form.batchId
  );
  const activeCourseAvailable = availableCourses.some(
    (course) => String(course.id) === form.courseId
  );
  const activeBatchAvailable = availableBatches.some(
    (batch) => String(batch.id) === form.batchId
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => {
      if (name === "departmentId") {
        return {
          ...currentForm,
          departmentId: value,
          courseId: "",
          batchId: "",
          admissionYear: "",
          graduationYear: "",
        };
      }

      if (name === "courseId") {
        return {
          ...currentForm,
          courseId: value,
          batchId: "",
          admissionYear: "",
          graduationYear: "",
        };
      }

      if (name === "batchId") {
        const batch = batches.find((item) => String(item.id) === value);
        return {
          ...currentForm,
          batchId: value,
          admissionYear: batch?.admissionYear || "",
          graduationYear: batch?.graduationYear || "",
        };
      }

      return { ...currentForm, [name]: value };
    });
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.gender ||
      !form.status
    ) {
      setError("Please complete all required student details.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    const hasRelationshipSelection =
      Boolean(form.departmentId || form.courseId || form.batchId);
    const mayKeepUnassignedLegacyStudent =
      Boolean(editingStudent) && !hasRelationshipSelection;

    if (!mayKeepUnassignedLegacyStudent) {
      if (!form.departmentId || !form.courseId || !form.batchId) {
        setError("Select an active department, course and academic batch.");
        return;
      }

      const validDepartment = activeDepartments.some(
        (department) => String(department.id) === form.departmentId
      );
      const validCourse = activeCourses.find(
        (course) => String(course.id) === form.courseId
      );
      const validBatch = activeBatches.find(
        (batch) => String(batch.id) === form.batchId
      );

      if (
        !validDepartment ||
        !validCourse ||
        String(validCourse.departmentId) !== form.departmentId ||
        !validBatch ||
        String(validBatch.departmentId) !== form.departmentId ||
        String(validBatch.courseId) !== form.courseId
      ) {
        setError("The selected department, course and batch are not a valid active combination.");
        return;
      }

      if (
        Number(form.admissionYear) !== Number(validBatch.admissionYear) ||
        Number(form.graduationYear) !== Number(validBatch.graduationYear)
      ) {
        setError("Academic years must match the selected batch.");
        return;
      }
    }

    const studentData = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      gender: form.gender,
      status: form.status,
      address: form.address.trim(),
    };

    if (hasRelationshipSelection) {
      studentData.departmentId = selectedDepartment.id;
      studentData.departmentName = selectedDepartment.name;
      studentData.courseId = selectedCourse.id;
      studentData.courseName = selectedCourse.name;
      studentData.course = selectedCourse.name;
      studentData.batchId = selectedBatch.id;
      studentData.batchName = selectedBatch.name;
      studentData.admissionYear = Number(selectedBatch.admissionYear);
      studentData.graduationYear = Number(selectedBatch.graduationYear);
    }

    onSave(studentData);
  };

  return (
    <div className="modal-overlay">
      <section className="form-modal student-form-modal">
        <div className="modal-header">
          <div>
            <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>
            <p>Enter the student information below.</p>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close form">
            <X size={22} />
          </button>
        </div>

        <form className="student-form" onSubmit={handleSubmit}>
          <div className="student-form-grid">
            <div className="student-form-field">
              <label htmlFor="student-name">Student Name</label>
              <input
                id="student-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter student name"
                required
              />
            </div>

            <div className="student-form-field">
              <label htmlFor="student-email">Email</label>
              <input
                id="student-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="student@example.com"
                required
              />
            </div>

            <div className="student-form-field">
              <label htmlFor="student-phone">Phone Number</label>
              <input
                id="student-phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit phone number"
                maxLength={10}
                required
              />
            </div>

            <div className="student-form-field">
              <label htmlFor="student-gender">Gender</label>
              <select
                id="student-gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="student-form-field">
              <label htmlFor="student-department">Department</label>
              <select
                id="student-department"
                name="departmentId"
                value={form.departmentId}
                onChange={handleChange}
                required={!editingStudent}
              >
                <option value="">Select active department</option>
                {activeDepartments.map((department) => (
                  <option key={department.id} value={department.id}>{department.name}</option>
                ))}
                {selectedDepartment?.status === "archived" && (
                  <option value={selectedDepartment.id}>{selectedDepartment.name} (Archived)</option>
                )}
              </select>
              {!activeDepartments.length && (
                <small className="student-form-hint">Create an active department first.</small>
              )}
            </div>

            <div className="student-form-field">
              <label htmlFor="student-course">Course</label>
              <select
                id="student-course"
                name="courseId"
                value={form.courseId}
                onChange={handleChange}
                disabled={!form.departmentId}
                required={!editingStudent}
              >
                <option value="">
                  {!form.departmentId
                    ? "Select a department first"
                    : availableCourses.length
                      ? "Select active course"
                      : "No active courses for this department"}
                </option>
                {availableCourses.map((course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
                {selectedCourse && !activeCourseAvailable && (
                  <option value={selectedCourse.id}>{selectedCourse.name} (Archived)</option>
                )}
              </select>
              {form.departmentId && !availableCourses.length && (
                <small className="student-form-hint">No active courses are available for this department.</small>
              )}
            </div>

            <div className="student-form-field">
              <label htmlFor="student-batch">Academic Batch</label>
              <select
                id="student-batch"
                name="batchId"
                value={form.batchId}
                onChange={handleChange}
                disabled={!form.courseId}
                required={!editingStudent}
              >
                <option value="">
                  {!form.courseId
                    ? "Select a course first"
                    : availableBatches.length
                      ? "Select active batch"
                      : "No active batches for this course"}
                </option>
                {availableBatches.map((batch) => (
                  <option key={batch.id} value={batch.id}>{batch.name}</option>
                ))}
                {selectedBatch && !activeBatchAvailable && (
                  <option value={selectedBatch.id}>{selectedBatch.name} (Archived)</option>
                )}
              </select>
              {form.courseId && !availableBatches.length && (
                <small className="student-form-hint">No active batches are available for this course.</small>
              )}
            </div>

            <div className="student-form-field">
              <label htmlFor="student-admission-year">Admission Year</label>
              <input
                id="student-admission-year"
                name="admissionYear"
                value={form.admissionYear}
                readOnly
                placeholder="Set by academic batch"
              />
            </div>

            <div className="student-form-field">
              <label htmlFor="student-graduation-year">Graduation Year</label>
              <input
                id="student-graduation-year"
                name="graduationYear"
                value={form.graduationYear}
                readOnly
                placeholder="Set by academic batch"
              />
            </div>

            <div className="student-form-field">
              <label htmlFor="student-address">Address</label>
              <textarea
                id="student-address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter student address"
                rows={3}
              />
            </div>

            <div className="student-form-field student-form-status">
              <label htmlFor="student-status">Status</label>
              <select
                id="student-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                required
              >
                <option value="active">Active</option>
                <option value="graduated">Graduated</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-btn">
              {editingStudent ? "Update Student" : "Register Student"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default StudentForm;
