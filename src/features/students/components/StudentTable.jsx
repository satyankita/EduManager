import React from "react";
import { Mail, Phone, Pencil, Archive, Users } from "lucide-react";
import {
  getStudentCourse,
  getStudentDepartment,
  getStudentStatus,
} from "../utils/studentFields.js";

function StudentTable({ students, onEdit, onWithdraw, showDepartment }) {
  return (
    <>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>STUDENT</th>
              <th>PHONE</th>
              {showDepartment && <th>DEPARTMENT</th>}
              <th>COURSE</th>
              <th>GENDER</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>
                  <div className="student-info">
                    <div className="student-avatar">
                      {student.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{student.name}</strong>
                      <span><Mail size={13} /> {student.email}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="phone-text"><Phone size={14} /> {student.phone}</span>
                </td>
                {showDepartment && <td>{getStudentDepartment(student) || "—"}</td>}
                <td><span className="course-badge">{getStudentCourse(student) || "—"}</span></td>
                <td>{student.gender}</td>
                <td>
                  <span className={`status-badge status-${getStudentStatus(student)}`}>
                    {getStudentStatus(student).charAt(0).toUpperCase() + getStudentStatus(student).slice(1)}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="edit-btn" onClick={() => onEdit(student)} title="Edit">
                      <Pencil size={17} />
                    </button>
                    <button
                      className="archive-btn"
                      onClick={() => onWithdraw(student.id)}
                      title="Archive as withdrawn"
                      aria-label={`Withdraw ${student.name}`}
                    >
                      <Archive size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {students.length === 0 && (
          <div className="empty-state">
            <Users size={38} />
            <h3>No students found</h3>
            <p>Try another search or register a new student.</p>
          </div>
        )}
      </div>
    </>
  );
}

export default StudentTable;
