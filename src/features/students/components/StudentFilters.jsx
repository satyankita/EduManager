import React from "react";

function StudentFilters({ filters, options, onChange }) {
  const filterFields = [
    { key: "department", label: "Department", allLabel: "All departments", values: options.departments },
    { key: "course", label: "Course", allLabel: "All courses", values: options.courses },
    { key: "batch", label: "Academic batch", allLabel: "All academic batches", values: options.batches },
    { key: "status", label: "Status", allLabel: "All statuses", values: options.statuses },
  ];

  return (
    <div className="student-filters" aria-label="Filter student records">
      {filterFields.map(({ key, label, allLabel, values }) => (
        values.length > 0 && (
          <label className="student-filter" key={key}>
            <span>{label}</span>
            <select
              value={filters[key]}
              onChange={(event) => onChange(key, event.target.value)}
              aria-label={`Filter by ${label.toLowerCase()}`}
            >
              <option value="all">{allLabel}</option>
              {values.map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
        )
      ))}
    </div>
  );
}

export default StudentFilters;
