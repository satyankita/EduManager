import { getStudentStatus } from "./studentFields.js";

const REQUIRED_COLUMNS = [
  "Student ID",
  "Name",
  "Email",
  "Phone",
  "Gender",
  "Department",
  "Course",
  "Batch",
  "Admission Year",
  "Graduation Year",
  "Address",
  "Status",
];

const VALID_GENDERS = new Map([
  ["female", "Female"],
  ["male", "Male"],
  ["other", "Other"],
]);

const VALID_STATUSES = new Set(["active", "graduated", "withdrawn"]);

function isBlankRow(cells) {
  return cells.every((cell) => cell.trim() === "");
}

function parseCsvRows(text) {
  const source = text.replace(/^\uFEFF/, "");
  const rows = [];
  let cells = [];
  let field = "";
  let inQuotes = false;
  let quoteClosed = false;
  let line = 1;
  let rowLine = 1;

  const finishRow = () => {
    cells.push(field);
    if (!isBlankRow(cells)) rows.push({ line: rowLine, cells });
    cells = [];
    field = "";
    quoteClosed = false;
  };

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (inQuotes) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
          quoteClosed = true;
        }
      } else {
        field += character;
        if (character === "\n") line += 1;
        else if (character === "\r") {
          if (source[index + 1] === "\n") {
            field += "\n";
            index += 1;
          }
          line += 1;
        }
      }
      continue;
    }

    if (quoteClosed) {
      if (character === ",") {
        cells.push(field);
        field = "";
        quoteClosed = false;
      } else if (character === "\n" || character === "\r") {
        finishRow();
        if (character === "\r" && source[index + 1] === "\n") index += 1;
        line += 1;
        rowLine = line;
      } else {
        return {
          rows: [],
          error: {
            row: rowLine,
            reason: "Unexpected characters after a quoted CSV value.",
          },
        };
      }
      continue;
    }

    if (character === '"') {
      if (field.length) {
        return {
          rows: [],
          error: {
            row: rowLine,
            reason: "A quote appears inside an unquoted CSV value.",
          },
        };
      }
      inQuotes = true;
    } else if (character === ",") {
      cells.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      finishRow();
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      line += 1;
      rowLine = line;
    } else {
      field += character;
    }
  }

  if (inQuotes) {
    return {
      rows: [],
      error: {
        row: rowLine,
        reason: "The CSV ends inside a quoted value.",
      },
    };
  }

  if (cells.length || field.length || quoteClosed) finishRow();
  return { rows, error: null };
}

function normalizeName(value) {
  return String(value || "").trim().toLocaleLowerCase();
}

function resolveUniqueRecord(records, name, includeArchived = false) {
  const normalizedName = normalizeName(name);
  const matches = records.filter(
    (record) =>
      (includeArchived || record.status !== "archived") &&
      normalizeName(record.name) === normalizedName
  );
  return matches.length === 1 ? matches[0] : null;
}

function makeError(row, reasons) {
  return { row, reason: reasons.join(" ") };
}

export function importStudentsFromCsv(
  text,
  students,
  departments,
  courses,
  batches
) {
  const parsed = parseCsvRows(text);
  if (parsed.error) {
    return {
      records: [],
      skipped: 0,
      errors: [parsed.error],
      fatal: true,
    };
  }

  if (!parsed.rows.length) {
    return {
      records: [],
      skipped: 0,
      errors: [{ row: 1, reason: "The CSV file is empty." }],
      fatal: true,
    };
  }

  const header = parsed.rows[0].cells.map((value) => value.trim());
  const headerIndexes = new Map();
  const duplicateHeaders = new Set();
  header.forEach((value, index) => {
    const normalized = value.toLocaleLowerCase();
    if (headerIndexes.has(normalized)) duplicateHeaders.add(value);
    else headerIndexes.set(normalized, index);
  });
  const missingColumns = REQUIRED_COLUMNS.filter(
    (column) => !headerIndexes.has(column.toLocaleLowerCase())
  );

  if (duplicateHeaders.size || missingColumns.length) {
    const reasons = [];
    if (missingColumns.length) {
      reasons.push(`Missing required columns: ${missingColumns.join(", ")}.`);
    }
    if (duplicateHeaders.size) {
      reasons.push(`Duplicate columns: ${[...duplicateHeaders].join(", ")}.`);
    }
    return {
      records: [],
      skipped: Math.max(0, parsed.rows.length - 1),
      errors: [{ row: parsed.rows[0].line, reason: reasons.join(" ") }],
      fatal: true,
    };
  }

  const records = [];
  const errors = [];
  const seenEmails = new Set(
    students.map((student) => String(student.email || "").trim().toLocaleLowerCase())
      .filter(Boolean)
  );
  const dataRows = parsed.rows.slice(1);

  for (const row of dataRows) {
    if (row.cells.length !== header.length) {
      errors.push(makeError(row.line, [
        `Expected ${header.length} columns but found ${row.cells.length}.`,
      ]));
      continue;
    }

    const values = new Map(
      [...headerIndexes].map(([key, index]) => [key, row.cells[index].trim()])
    );
    const get = (column) => values.get(column.toLocaleLowerCase()) || "";
    const name = get("Name");
    const email = get("Email").toLocaleLowerCase();
    const phone = get("Phone");
    const genderValue = get("Gender").toLocaleLowerCase();
    const departmentName = get("Department");
    const courseName = get("Course");
    const batchName = get("Batch");
    const admissionYearText = get("Admission Year");
    const graduationYearText = get("Graduation Year");
    const status = get("Status").toLocaleLowerCase();
    const reasons = [];

    if (!name) reasons.push("Name is required.");
    if (!email) reasons.push("Email is required.");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      reasons.push("Email format is invalid.");
    }
    if (!phone) reasons.push("Phone is required.");
    else if (!/^\d{10}$/.test(phone)) {
      reasons.push("Phone must contain exactly 10 digits.");
    }
    if (!VALID_GENDERS.has(genderValue)) {
      reasons.push("Gender must be Female, Male, or Other.");
    }
    if (!departmentName) reasons.push("Department is required.");
    if (!courseName) reasons.push("Course is required.");
    if (!batchName) reasons.push("Batch is required.");

    const admissionYear = Number(admissionYearText);
    const graduationYear = Number(graduationYearText);
    if (!/^\d{4}$/.test(admissionYearText)) {
      reasons.push("Admission Year must be a four-digit year.");
    }
    if (!/^\d{4}$/.test(graduationYearText)) {
      reasons.push("Graduation Year must be a four-digit year.");
    }
    if (
      /^\d{4}$/.test(admissionYearText) &&
      /^\d{4}$/.test(graduationYearText) &&
      graduationYear <= admissionYear
    ) {
      reasons.push("Graduation Year must be later than Admission Year.");
    }
    if (!VALID_STATUSES.has(status)) {
      reasons.push("Status must be active, graduated, or withdrawn.");
    }

    const duplicateEmail = Boolean(email && seenEmails.has(email));
    if (duplicateEmail) {
      reasons.push("Email already exists in the student records or this CSV.");
    }
    if (email) seenEmails.add(email);

    const includeArchived = status !== "active";
    const department = departmentName
      ? resolveUniqueRecord(departments, departmentName, includeArchived)
      : null;
    if (departmentName && !department) {
      reasons.push("Department does not match one unique, non-archived catalog record.");
    }

    const departmentCourses = department
      ? courses.filter(
          (course) =>
            String(course.departmentId) === String(department.id) &&
            (includeArchived || course.status !== "archived")
        )
      : [];
    const course = courseName
      ? resolveUniqueRecord(departmentCourses, courseName, includeArchived)
      : null;
    if (courseName && !course) {
      reasons.push("Course does not uniquely belong to the selected department.");
    }

    const courseBatches = course
      ? batches.filter(
          (batch) =>
            String(batch.departmentId) === String(department.id) &&
            String(batch.courseId) === String(course.id) &&
            (includeArchived || batch.status !== "archived")
        )
      : [];
    const batch = batchName
      ? resolveUniqueRecord(courseBatches, batchName, includeArchived)
      : null;
    if (batchName && !batch) {
      reasons.push("Batch does not uniquely belong to the selected department and course.");
    } else if (
      batch &&
      (
        Number(batch.admissionYear) !== admissionYear ||
        Number(batch.graduationYear) !== graduationYear
      )
    ) {
      reasons.push("Academic years do not match the selected batch.");
    }

    if (reasons.length) {
      errors.push(makeError(row.line, reasons));
      continue;
    }

    records.push({
      name,
      email,
      phone,
      gender: VALID_GENDERS.get(genderValue),
      departmentId: department.id,
      departmentName: department.name,
      courseId: course.id,
      courseName: course.name,
      course: course.name,
      batchId: batch.id,
      batchName: batch.name,
      admissionYear,
      graduationYear,
      address: get("Address"),
      status: getStudentStatus({ status }),
    });
  }

  if (dataRows.length === 0) {
    errors.push({ row: parsed.rows[0].line, reason: "The CSV contains no student records." });
  }

  return {
    records,
    skipped: errors.filter((error) => error.row > parsed.rows[0].line).length,
    errors,
    fatal: false,
  };
}
