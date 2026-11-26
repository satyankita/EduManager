import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  GraduationCap,
  Plus,
  UserCheck,
  UserRoundX,
  Users,
} from "lucide-react";
import StatsCard from "../../../components/dashboard/StatsCard.jsx";
import "./DashboardPage.css";

const statusDetails = [
  { key: "active", label: "Active", className: "active" },
  { key: "graduated", label: "Graduated", className: "graduated" },
  { key: "withdrawn", label: "Withdrawn", className: "withdrawn" },
];

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function DashboardPage({ students }) {
  const counts = students.reduce(
    (result, student) => {
      result.total += 1;
      if (student.status === "active") result.active += 1;
      if (student.status === "graduated") result.graduated += 1;
      if (student.status === "withdrawn") result.withdrawn += 1;
      return result;
    },
    { total: 0, active: 0, graduated: 0, withdrawn: 0 }
  );
  const recentStudents = students.slice(-5).reverse();

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h2>Student Management Dashboard</h2>
          <p>Here’s a snapshot of your students and their academic journey.</p>
        </div>
        <div className="welcome-mark" aria-hidden="true">
          <GraduationCap size={34} />
        </div>
      </section>

      <section className="dashboard-stats" aria-label="Student summary">
        <StatsCard
          title="Total Students"
          value={counts.total}
          icon={Users}
          color="purple"
        />
        <StatsCard
          title="Active Students"
          value={counts.active}
          icon={UserCheck}
          color="blue"
        />
        <StatsCard
          title="Graduated Students"
          value={counts.graduated}
          icon={GraduationCap}
          color="pink"
        />
        <StatsCard
          title="Withdrawn Students"
          value={counts.withdrawn}
          icon={UserRoundX}
          color="lavender"
        />
      </section>

      <div className="dashboard-content-grid">
        <section className="dashboard-panel recent-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Recent Students</h2>
              <p>Latest student records added to EduManage.</p>
            </div>
            <Link className="dashboard-text-link" to="/students">
              View all <ArrowRight size={16} />
            </Link>
          </div>

          {recentStudents.length > 0 ? (
            <div className="recent-student-list">
              {recentStudents.map((student) => {
                const status = student.status || "active";
                return (
                  <div className="recent-student" key={student.id}>
                    <div className="recent-student-avatar" aria-hidden="true">
                      {getInitials(student.name)}
                    </div>
                    <div className="recent-student-details">
                      <strong>{student.name}</strong>
                      <span>{student.email}</span>
                    </div>
                    <div className="recent-student-course">
                      {student.course || "No course"}
                    </div>
                    <span className={`status-badge status-${status}`}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <Users size={24} />
              <p>No student records yet.</p>
            </div>
          )}
        </section>

        <section className="dashboard-panel status-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Student Status Overview</h2>
              <p>Distribution across all student records.</p>
            </div>
          </div>
          <div className="status-overview">
            {statusDetails.map(({ key, label, className }) => {
              const value = counts[key];
              const percentage = counts.total
                ? Math.round((value / counts.total) * 100)
                : 0;
              return (
                <div className="status-overview-row" key={key}>
                  <div className="status-overview-label">
                    <span className={`status-dot ${className}`} />
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                  <div
                    className="status-progress-track"
                    role="progressbar"
                    aria-label={`${label} students`}
                    aria-valuemin={0}
                    aria-valuemax={counts.total}
                    aria-valuenow={value}
                  >
                    <span
                      className={`status-progress-fill ${className}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="status-percentage">{percentage}%</span>
                </div>
              );
            })}
          </div>
          <div className="status-overview-total">
            <span>Total records</span>
            <strong>{counts.total}</strong>
          </div>
        </section>
      </div>

      <section className="dashboard-panel quick-actions-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Jump straight to common student tasks.</p>
          </div>
        </div>
        <div className="quick-actions">
          <Link
            className="quick-action-card"
            to="/students"
            state={{ openRegistration: true }}
          >
            <span className="quick-action-icon"><Plus size={20} /></span>
            <span>
              <strong>Register New Student</strong>
              <small>Add a student record to your directory</small>
            </span>
            <ArrowRight className="quick-action-arrow" size={18} />
          </Link>
          <Link className="quick-action-card" to="/students">
            <span className="quick-action-icon secondary"><Users size={20} /></span>
            <span>
              <strong>View All Students</strong>
              <small>Browse and manage student records</small>
            </span>
            <ArrowRight className="quick-action-arrow" size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
