import React, { useMemo, useState } from "react";
import {
  Archive,
  BookOpen,
  Clock3,
  Pencil,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import "./CoursesPage.css";

function getCourseStudentCount(course, students) {
  const courseId = String(course.id);
  const courseName = course.name.trim().toLocaleLowerCase();
  const courseCode = course.code.trim().toLocaleLowerCase();

  return students.filter((student) => {
    const studentCourse = String(student.course || student.courseName || "")
      .trim()
      .toLocaleLowerCase();
    return (
      String(student.courseId || "") === courseId ||
      studentCourse === courseName ||
      studentCourse === courseCode
    );
  }).length;
}

function CourseForm({ course, courses, departments, onClose, onSave }) {
  const [name, setName] = useState(course?.name || "");
  const [code, setCode] = useState(course?.code || "");
  const [departmentId, setDepartmentId] = useState(course?.departmentId || "");
  const [description, setDescription] = useState(course?.description || "");
  const [durationYears, setDurationYears] = useState(
    course?.durationYears ? String(course.durationYears) : ""
  );
  const [error, setError] = useState("");

  const availableDepartments = departments.filter(
    (department) =>
      department.status !== "archived" || department.id === course?.departmentId
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedCode = code.trim().toLocaleUpperCase();
    const duration = Number(durationYears);

    if (!normalizedName || !normalizedCode || !departmentId || !durationYears) {
      setError("Complete all required fields before saving.");
      return;
    }

    if (!Number.isFinite(duration) || duration <= 0) {
      setError("Duration must be a number greater than zero.");
      return;
    }

    if (!departments.some((department) => department.id === departmentId)) {
      setError("Select an existing department.");
      return;
    }

    const duplicateCode = courses.some(
      (item) =>
        item.id !== course?.id &&
        item.code.trim().toLocaleUpperCase() === normalizedCode
    );

    if (duplicateCode) {
      setError("A course with this code already exists.");
      return;
    }

    onSave({
      ...(course || {}),
      name: normalizedName,
      code: normalizedCode,
      departmentId,
      description: description.trim(),
      durationYears: duration,
    });
  };

  return (
    <div className="modal-overlay course-modal-overlay" role="presentation">
      <section
        className="course-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-form-title"
      >
        <div className="course-modal-heading">
          <div>
            <span className="course-eyebrow">{course ? "UPDATE RECORD" : "NEW RECORD"}</span>
            <h2 id="course-form-title">{course ? "Edit Course" : "Create Course"}</h2>
            <p>Course details are associated with an existing department.</p>
          </div>
          <button
            type="button"
            className="course-icon-button"
            onClick={onClose}
            aria-label="Close course form"
          >
            <X size={19} />
          </button>
        </div>

        <form className="course-form" onSubmit={handleSubmit}>
          <label htmlFor="course-name">Course name</label>
          <input
            id="course-name"
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="Enter course name"
            maxLength={100}
            required
          />

          <div className="course-form-row">
            <div>
              <label htmlFor="course-code">Course code</label>
              <input
                id="course-code"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError("");
                }}
                placeholder="e.g. CRS-101"
                maxLength={30}
                required
              />
            </div>
            <div>
              <label htmlFor="course-duration">Duration (years)</label>
              <input
                id="course-duration"
                type="number"
                min="0.5"
                step="0.5"
                value={durationYears}
                onChange={(event) => {
                  setDurationYears(event.target.value);
                  setError("");
                }}
                placeholder="e.g. 3"
                required
              />
            </div>
          </div>

          <label htmlFor="course-department">Department</label>
          <select
            id="course-department"
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value);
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

          <label htmlFor="course-description">Description</label>
          <textarea
            id="course-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Briefly describe this course"
            rows={3}
            maxLength={500}
          />

          {error && <p className="course-form-error" role="alert">{error}</p>}

          <div className="course-form-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-btn">
              {course ? "Save Changes" : "Create Course"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function CoursesPage({
  courses,
  departments,
  students,
  onSaveCourse,
  onArchiveCourse,
}) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingCourse, setEditingCourse] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const departmentMap = useMemo(
    () => new Map(departments.map((department) => [department.id, department])),
    [departments]
  );
  const activeDepartments = departments.filter(
    (department) => department.status !== "archived"
  );
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return courses.filter((course) => {
      const department = departmentMap.get(course.departmentId);
      const matchesSearch = !query ||
        [course.name, course.code, course.description, department?.name]
          .some((value) => value?.toLocaleLowerCase().includes(query));
      const matchesDepartment =
        departmentFilter === "all" || course.departmentId === departmentFilter;
      const matchesStatus =
        statusFilter === "all" || (course.status || "active") === statusFilter;
      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [courses, departmentFilter, departmentMap, search, statusFilter]);

  const closeForm = () => {
    setEditingCourse(null);
    setIsCreating(false);
  };

  const saveCourse = (courseData) => {
    onSaveCourse(courseData);
    closeForm();
  };

  return (
    <div className="courses-page">
      <section className="courses-intro">
        <div className="courses-intro-icon"><BookOpen size={24} /></div>
        <div>
          <span className="course-eyebrow">ACADEMIC CATALOG</span>
          <h2>Course Management</h2>
          <p>Manage courses and their department associations.</p>
        </div>
        <button
          className="primary-btn course-create-button"
          onClick={() => setIsCreating(true)}
          disabled={activeDepartments.length === 0}
          title={activeDepartments.length === 0 ? "Create an active department first" : ""}
        >
          <Plus size={18} /> New Course
        </button>
      </section>

      {activeDepartments.length === 0 && (
        <div className="course-notice" role="status">
          Create an active department before adding courses.
        </div>
      )}

      <section className="courses-panel">
        <div className="courses-panel-heading">
          <div>
            <h2>All Courses</h2>
            <p>{courses.length} total {courses.length === 1 ? "course" : "courses"}</p>
          </div>
          <div className="course-controls">
            <label className="course-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search courses..."
                aria-label="Search courses"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className="course-filter">
              <span className="sr-only">Filter by department</span>
              <select
                value={departmentFilter}
                onChange={(event) => setDepartmentFilter(event.target.value)}
                aria-label="Filter by department"
              >
                <option value="all">All departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="course-filter">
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

        {filteredCourses.length > 0 ? (
          <div className="course-grid">
            {filteredCourses.map((course) => {
              const status = course.status === "archived" ? "archived" : "active";
              const department = departmentMap.get(course.departmentId);
              return (
                <article className="course-card" key={course.id}>
                  <div className="course-card-top">
                    <div className="course-card-icon"><BookOpen size={20} /></div>
                    <span className={`course-status course-status-${status}`}>
                      {status === "active" ? "Active" : "Archived"}
                    </span>
                  </div>
                  <div className="course-title-row">
                    <h3>{course.name}</h3>
                    <span className="course-code">{course.code}</span>
                  </div>
                  <p className="course-department">
                    {department?.name || "Department unavailable"}
                  </p>
                  <p className="course-description">
                    {course.description || "No description provided."}
                  </p>
                  <div className="course-card-meta">
                    <span><Clock3 size={14} /> {course.durationYears} years</span>
                    <span><Users size={14} /> {getCourseStudentCount(course, students)} students</span>
                  </div>
                  <div className="course-card-footer">
                    <span className={`course-status-text course-status-text-${status}`}>
                      {status === "active" ? "Active course" : "Archived course"}
                    </span>
                    <div className="course-actions">
                      <button
                        type="button"
                        className="course-icon-button"
                        onClick={() => setEditingCourse(course)}
                        aria-label={`Edit ${course.name}`}
                        title="Edit course"
                      >
                        <Pencil size={16} />
                      </button>
                      {status === "active" && (
                        <button
                          type="button"
                          className="course-icon-button archive-course-button"
                          onClick={() => onArchiveCourse(course.id)}
                          aria-label={`Archive ${course.name}`}
                          title="Archive course"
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
          <div className="courses-empty-state">
            <div className="course-empty-icon">{search ? <Search size={22} /> : <BookOpen size={22} />}</div>
            <h3>{courses.length ? "No courses match these filters" : "No courses yet"}</h3>
            <p>
              {courses.length
                ? "Try changing the search or filters."
                : activeDepartments.length
                  ? "Create a course to add it to the academic catalog."
                  : "Create an active department before adding a course."}
            </p>
            {!courses.length && activeDepartments.length > 0 && (
              <button className="primary-btn" onClick={() => setIsCreating(true)}>
                <Plus size={17} /> Create Course
              </button>
            )}
          </div>
        )}
      </section>

      {(isCreating || editingCourse) && (
        <CourseForm
          course={editingCourse}
          courses={courses}
          departments={departments}
          onClose={closeForm}
          onSave={saveCourse}
        />
      )}
    </div>
  );
}

export default CoursesPage;
