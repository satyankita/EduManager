import React, { useMemo, useState } from "react";
import { Archive, Building2, Pencil, Plus, Search, Users, X } from "lucide-react";
import { getStudentDepartment } from "../../students/utils/studentFields.js";
import "./DepartmentsPage.css";

function getAssociatedStudentCount(department, students) {
  const departmentId = String(department.id);
  const departmentName = department.name.trim().toLocaleLowerCase();

  return students.filter((student) => {
    const studentDepartment = getStudentDepartment(student);
    return (
      String(student.departmentId || "") === departmentId ||
      String(studentDepartment).trim() === departmentId ||
      String(studentDepartment).trim().toLocaleLowerCase() === departmentName
    );
  }).length;
}

function DepartmentForm({ department, departments, onClose, onSave }) {
  const [name, setName] = useState(department?.name || "");
  const [description, setDescription] = useState(department?.description || "");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedName = name.trim();

    if (!normalizedName) {
      setError("Department name is required.");
      return;
    }

    const duplicate = departments.some(
      (item) =>
        item.id !== department?.id &&
        item.name.trim().toLocaleLowerCase() === normalizedName.toLocaleLowerCase()
    );

    if (duplicate) {
      setError("A department with this name already exists.");
      return;
    }

    onSave({
      ...(department || {}),
      name: normalizedName,
      description: description.trim(),
    });
  };

  return (
    <div className="modal-overlay department-modal-overlay" role="presentation">
      <section
        className="department-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="department-form-title"
      >
        <div className="department-modal-heading">
          <div>
            <span className="department-eyebrow">
              {department ? "UPDATE RECORD" : "NEW RECORD"}
            </span>
            <h2 id="department-form-title">
              {department ? "Edit Department" : "Create Department"}
            </h2>
            <p>Department details can be updated at any time.</p>
          </div>
          <button
            className="department-icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close department form"
          >
            <X size={19} />
          </button>
        </div>

        <form className="department-form" onSubmit={handleSubmit}>
          <label htmlFor="department-name">Department name</label>
          <input
            id="department-name"
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="e.g. Mathematics"
            maxLength={100}
          />

          <label htmlFor="department-description">Description</label>
          <textarea
            id="department-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Briefly describe this department"
            rows={4}
            maxLength={500}
          />

          {error && <p className="department-form-error" role="alert">{error}</p>}

          <div className="department-form-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              {department ? "Save Changes" : "Create Department"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function DepartmentsPage({
  departments,
  students,
  onSaveDepartment,
  onArchiveDepartment,
}) {
  const [search, setSearch] = useState("");
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return departments;
    return departments.filter((department) =>
      [department.name, department.description, department.status]
        .some((value) => value?.toLocaleLowerCase().includes(query))
    );
  }, [departments, search]);

  const closeForm = () => {
    setEditingDepartment(null);
    setIsCreating(false);
  };

  const saveDepartment = (departmentData) => {
    onSaveDepartment(departmentData);
    closeForm();
  };

  return (
    <div className="departments-page">
      <section className="departments-intro">
        <div className="departments-intro-icon"><Building2 size={24} /></div>
        <div>
          <span className="department-eyebrow">ORGANIZATION</span>
          <h2>Department Management</h2>
          <p>Organize departments while keeping their student records intact.</p>
        </div>
        <button
          className="primary-btn department-create-button"
          onClick={() => setIsCreating(true)}
        >
          <Plus size={18} /> New Department
        </button>
      </section>

      <section className="departments-panel">
        <div className="departments-panel-heading">
          <div>
            <h2>Departments</h2>
            <p>{departments.length} total {departments.length === 1 ? "department" : "departments"}</p>
          </div>
          <label className="department-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search departments..."
              aria-label="Search departments"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        {filteredDepartments.length > 0 ? (
          <div className="department-grid">
            {filteredDepartments.map((department) => {
              const status = department.status === "archived" ? "archived" : "active";
              return (
                <article className="department-card" key={department.id}>
                  <div className="department-card-top">
                    <div className="department-card-icon"><Building2 size={20} /></div>
                    <span className={`department-status department-status-${status}`}>
                      {status === "active" ? "Active" : "Archived"}
                    </span>
                  </div>
                  <h3>{department.name}</h3>
                  <p className="department-description">
                    {department.description || "No description provided."}
                  </p>
                  <div className="department-card-footer">
                    <span className="department-student-count">
                      <Users size={15} />
                      {getAssociatedStudentCount(department, students)} students
                    </span>
                    <div className="department-actions">
                      <button
                        type="button"
                        className="department-icon-button"
                        onClick={() => setEditingDepartment(department)}
                        aria-label={`Edit ${department.name}`}
                        title="Edit department"
                      >
                        <Pencil size={16} />
                      </button>
                      {status === "active" && (
                        <button
                          type="button"
                          className="department-icon-button archive-department-button"
                          onClick={() => onArchiveDepartment(department.id)}
                          aria-label={`Archive ${department.name}`}
                          title="Archive department"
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
          <div className="departments-empty-state">
            <div className="department-empty-icon">
              {search ? <Search size={22} /> : <Building2 size={22} />}
            </div>
            <h3>{search ? "No departments found" : "No departments yet"}</h3>
            <p>
              {search
                ? "Try a different search term."
                : "Create a department to start organizing your institution."}
            </p>
            {!search && (
              <button
                className="primary-btn"
                onClick={() => setIsCreating(true)}
              >
                <Plus size={17} /> Create Department
              </button>
            )}
          </div>
        )}
      </section>

      {(isCreating || editingDepartment) && (
        <DepartmentForm
          department={editingDepartment}
          departments={departments}
          onClose={closeForm}
          onSave={saveDepartment}
        />
      )}
    </div>
  );
}

export default DepartmentsPage;
