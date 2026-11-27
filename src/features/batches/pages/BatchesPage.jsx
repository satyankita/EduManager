import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Archive,
  CalendarDays,
  Pencil,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import "./BatchesPage.css";

function getBatchStudentCount(batch, students) {
  return students.filter((student) => {
    const references = [
      student.batchId,
      student.academicBatchId,
      student.batch,
      student.academicBatch,
      student.batchName,
    ].filter((value) => value !== undefined && value !== null);

    return references.some(
      (reference) =>
        String(reference) === String(batch.id) ||
        String(reference) === batch.name
    );
  }).length;
}

function BatchForm({
  batch,
  batches,
  departments,
  courses,
  initialDepartmentId = "",
  initialCourseId = "",
  onClose,
  onSave,
}) {
  const [name, setName] = useState(batch?.name || "");
  const [departmentId, setDepartmentId] = useState(
    batch?.departmentId || initialDepartmentId
  );
  const [courseId, setCourseId] = useState(batch?.courseId || initialCourseId);
  const [admissionYear, setAdmissionYear] = useState(
    batch?.admissionYear ? String(batch.admissionYear) : ""
  );
  const [graduationYear, setGraduationYear] = useState(
    batch?.graduationYear ? String(batch.graduationYear) : ""
  );
  const [error, setError] = useState("");

  const availableDepartments = departments.filter(
    (department) =>
      department.status !== "archived" ||
      String(department.id) === String(batch?.departmentId)
  );
  const availableCourses = courses.filter(
    (course) =>
      String(course.departmentId) === String(departmentId) &&
      (course.status !== "archived" || String(course.id) === String(batch?.courseId))
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedName = name.trim();
    const admission = Number(admissionYear);
    const graduation = Number(graduationYear);
    const selectedDepartment = departments.find(
      (department) => String(department.id) === String(departmentId)
    );
    const selectedCourse = courses.find(
      (course) => String(course.id) === String(courseId)
    );

    if (!normalizedName || !departmentId || !courseId || !admissionYear || !graduationYear) {
      setError("Complete all required fields before saving.");
      return;
    }

    if (!Number.isInteger(admission) || !Number.isInteger(graduation)) {
      setError("Admission and graduation years must be valid whole years.");
      return;
    }

    if (graduation <= admission) {
      setError("Graduation year must be later than admission year.");
      return;
    }

    if (!selectedDepartment || !selectedCourse) {
      setError("Select an existing department and course.");
      return;
    }

    if (
      !batch &&
      (selectedDepartment.status === "archived" || selectedCourse.status === "archived")
    ) {
      setError("New batches can only use active departments and courses.");
      return;
    }

    if (String(selectedCourse.departmentId) !== String(selectedDepartment.id)) {
      setError("The selected course must belong to the selected department.");
      return;
    }

    const duplicate = batches.some(
      (item) =>
        item.id !== batch?.id &&
        String(item.courseId) === String(courseId) &&
        Number(item.admissionYear) === admission &&
        Number(item.graduationYear) === graduation
    );

    if (duplicate) {
      setError("A batch already exists for this course and academic years.");
      return;
    }

    onSave({
      ...(batch || {}),
      name: normalizedName,
      departmentId: selectedDepartment.id,
      courseId: selectedCourse.id,
      admissionYear: admission,
      graduationYear: graduation,
    });
  };

  return (
    <div className="modal-overlay batch-modal-overlay" role="presentation">
      <section
        className="batch-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="batch-form-title"
      >
        <div className="batch-modal-heading">
          <div>
            <span className="batch-eyebrow">{batch ? "UPDATE RECORD" : "NEW RECORD"}</span>
            <h2 id="batch-form-title">{batch ? "Edit Academic Batch" : "Create Academic Batch"}</h2>
            <p>Choose a department and one of its courses.</p>
          </div>
          <button
            type="button"
            className="batch-icon-button"
            onClick={onClose}
            aria-label="Close batch form"
          >
            <X size={19} />
          </button>
        </div>

        <form className="batch-form" onSubmit={handleSubmit}>
          <label htmlFor="batch-name">Batch name</label>
          <input
            id="batch-name"
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="e.g. 2025–2028"
            maxLength={100}
            required
          />

          <label htmlFor="batch-department">Department</label>
          <select
            id="batch-department"
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value);
              setCourseId("");
              setError("");
            }}
            required
          >
            <option value="">Select department</option>
            {availableDepartments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}{department.status === "archived" ? " (Archived)" : ""}
              </option>
            ))}
          </select>

          <label htmlFor="batch-course">Course</label>
          <select
            id="batch-course"
            value={courseId}
            onChange={(event) => {
              setCourseId(event.target.value);
              setError("");
            }}
            disabled={!departmentId}
            required
          >
            <option value="">
              {departmentId ? "Select course" : "Select a department first"}
            </option>
            {availableCourses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name} ({course.code}){course.status === "archived" ? " (Archived)" : ""}
              </option>
            ))}
          </select>

          <div className="batch-form-row">
            <div>
              <label htmlFor="batch-admission-year">Admission year</label>
              <input
                id="batch-admission-year"
                type="number"
                min="1900"
                max="2200"
                step="1"
                value={admissionYear}
                onChange={(event) => {
                  setAdmissionYear(event.target.value);
                  setError("");
                }}
                placeholder="2025"
                required
              />
            </div>
            <div>
              <label htmlFor="batch-graduation-year">Graduation year</label>
              <input
                id="batch-graduation-year"
                type="number"
                min="1901"
                max="2201"
                step="1"
                value={graduationYear}
                onChange={(event) => {
                  setGraduationYear(event.target.value);
                  setError("");
                }}
                placeholder="2028"
                required
              />
            </div>
          </div>

          {error && <p className="batch-form-error" role="alert">{error}</p>}

          <div className="batch-form-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-btn">
              {batch ? "Save Changes" : "Create Batch"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function BatchesPage({
  batches,
  departments,
  courses,
  students,
  onSaveBatch,
  onArchiveBatch,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const batchCreationRequest = location.state?.openBatchCreation;
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingBatch, setEditingBatch] = useState(null);
  const [isCreating, setIsCreating] = useState(Boolean(batchCreationRequest));
  const [batchDefaults, setBatchDefaults] = useState(() =>
    batchCreationRequest
      ? {
          departmentId: String(location.state.departmentId || ""),
          courseId: String(location.state.courseId || ""),
        }
      : null
  );

  useEffect(() => {
    if (batchCreationRequest) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [batchCreationRequest, location.pathname, navigate]);

  const departmentMap = useMemo(
    () => new Map(departments.map((department) => [String(department.id), department])),
    [departments]
  );
  const courseMap = useMemo(
    () => new Map(courses.map((course) => [String(course.id), course])),
    [courses]
  );
  const activeDepartments = departments.filter(
    (department) => department.status !== "archived"
  );
  const activeDepartmentIds = new Set(activeDepartments.map((department) => String(department.id)));
  const activeCourses = courses.filter(
    (course) =>
      course.status !== "archived" &&
      activeDepartmentIds.has(String(course.departmentId))
  );
  const departmentCourses = courses.filter(
    (course) =>
      departmentFilter === "all" ||
      String(course.departmentId) === departmentFilter
  );

  const filteredBatches = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return batches.filter((batch) => {
      const department = departmentMap.get(String(batch.departmentId));
      const course = courseMap.get(String(batch.courseId));
      const status = batch.status === "archived" ? "archived" : "active";
      const matchesSearch = !query ||
        [batch.name, batch.admissionYear, batch.graduationYear, department?.name, course?.name, course?.code]
          .some((value) => String(value || "").toLocaleLowerCase().includes(query));
      return matchesSearch &&
        (departmentFilter === "all" || String(batch.departmentId) === departmentFilter) &&
        (courseFilter === "all" || String(batch.courseId) === courseFilter) &&
        (statusFilter === "all" || status === statusFilter);
    });
  }, [batches, courseMap, courseFilter, departmentFilter, departmentMap, search, statusFilter]);

  const closeForm = () => {
    setEditingBatch(null);
    setIsCreating(false);
    setBatchDefaults(null);
  };

  const saveBatch = (batchData) => {
    onSaveBatch(batchData);
    closeForm();
  };

  return (
    <div className="batches-page">
      <section className="batches-intro">
        <div className="batches-intro-icon"><CalendarDays size={24} /></div>
        <div>
          <span className="batch-eyebrow">ACADEMIC PLANNING</span>
          <h2>Academic Batch Management</h2>
          <p>Organize student cohorts by department, course and academic years.</p>
        </div>
        <button
          className="primary-btn batch-create-button"
          onClick={() => {
            setBatchDefaults(null);
            setIsCreating(true);
          }}
          disabled={!activeDepartments.length || !activeCourses.length}
          title={!activeDepartments.length ? "Create an active department first" : !activeCourses.length ? "Create an active course first" : ""}
        >
          <Plus size={18} /> New Batch
        </button>
      </section>

      {(!activeDepartments.length || !activeCourses.length) && (
        <div className="batch-notice" role="status">
          Create an active department and at least one active course before adding batches.
        </div>
      )}

      <section className="batches-panel">
        <div className="batches-panel-heading">
          <div>
            <h2>All Academic Batches</h2>
            <p>{batches.length} total {batches.length === 1 ? "batch" : "batches"}</p>
          </div>
          <div className="batch-controls">
            <label className="batch-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search batches..."
                aria-label="Search batches"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className="batch-filter">
              <span className="sr-only">Filter by department</span>
              <select
                value={departmentFilter}
                onChange={(event) => {
                  setDepartmentFilter(event.target.value);
                  setCourseFilter("all");
                }}
                aria-label="Filter by department"
              >
                <option value="all">All departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>{department.name}</option>
                ))}
              </select>
            </label>
            <label className="batch-filter">
              <span className="sr-only">Filter by course</span>
              <select
                value={courseFilter}
                onChange={(event) => setCourseFilter(event.target.value)}
                aria-label="Filter by course"
              >
                <option value="all">All courses</option>
                {departmentCourses.map((course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
            </label>
            <label className="batch-filter">
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>
        </div>

        {filteredBatches.length > 0 ? (
          <div className="batch-grid">
            {filteredBatches.map((batch) => {
              const status = batch.status === "archived" ? "archived" : "active";
              const department = departmentMap.get(String(batch.departmentId));
              const course = courseMap.get(String(batch.courseId));
              return (
                <article className="batch-card" key={batch.id}>
                  <div className="batch-card-top">
                    <div className="batch-card-icon"><CalendarDays size={20} /></div>
                    <span className={`batch-status batch-status-${status}`}>
                      {status === "active" ? "Active" : "Archived"}
                    </span>
                  </div>
                  <h3>{batch.name}</h3>
                  <p className="batch-course-name">{course?.name || "Course unavailable"}</p>
                  <p className="batch-department-name">
                    {department?.name || "Department unavailable"}
                  </p>
                  <div className="batch-years">
                    <span>Admission <strong>{batch.admissionYear}</strong></span>
                    <span>Graduation <strong>{batch.graduationYear}</strong></span>
                  </div>
                  <div className="batch-card-footer">
                    <span className="batch-student-count">
                      <Users size={15} /> {getBatchStudentCount(batch, students)} students
                    </span>
                    <div className="batch-actions">
                      <button
                        type="button"
                        className="batch-icon-button"
                        onClick={() => setEditingBatch(batch)}
                        aria-label={`Edit ${batch.name}`}
                        title="Edit batch"
                      >
                        <Pencil size={16} />
                      </button>
                      {status === "active" && (
                        <button
                          type="button"
                          className="batch-icon-button archive-batch-button"
                          onClick={() => onArchiveBatch(batch.id)}
                          aria-label={`Archive ${batch.name}`}
                          title="Archive batch"
                        >
                          <Archive size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="batches-empty-state">
            <div className="batch-empty-icon">{search ? <Search size={22} /> : <CalendarDays size={22} />}</div>
            <h3>{batches.length ? "No batches match these filters" : "No academic batches yet"}</h3>
            <p>
              {batches.length
                ? "Try changing the search or filters."
                : activeDepartments.length && activeCourses.length
                  ? "Create a batch to organize an academic cohort."
                  : "Set up an active department and course before creating batches."}
            </p>
            {!batches.length && activeDepartments.length > 0 && activeCourses.length > 0 && (
              <button
                className="primary-btn"
                onClick={() => {
                  setBatchDefaults(null);
                  setIsCreating(true);
                }}
              >
                <Plus size={17} /> Create Batch
              </button>
            )}
          </div>
        )}
      </section>

      {(isCreating || editingBatch) && (
        <BatchForm
          batch={editingBatch}
          batches={batches}
          departments={departments}
          courses={courses}
          initialDepartmentId={batchDefaults?.departmentId}
          initialCourseId={batchDefaults?.courseId}
          onClose={closeForm}
          onSave={saveBatch}
        />
      )}
    </div>
  );
}

export default BatchesPage;
