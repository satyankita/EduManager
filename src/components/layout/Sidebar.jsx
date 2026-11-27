import React from "react";
import { NavLink } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  CalendarDays,
  Archive,
  Database,
  LogOut,
  X,
} from "lucide-react";

function Sidebar({ open, onClose, onLogout }) {
  const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/students", label: "Students", icon: Users },
    { to: "/departments", label: "Departments", icon: Building2 },
    { to: "/courses", label: "Courses", icon: BookOpen },
    { to: "/batches", label: "Academic Batches", icon: CalendarDays },
    { to: "/archive", label: "Former Students", icon: Archive },
    { to: "/backup", label: "Data Backup", icon: Database },
  ];

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-icon"><GraduationCap /></div>
        <div className="brand-copy">
          <h2>EduManage</h2>
          <span>Student Information Management System</span>
        </div>
        <button className="mobile-close" onClick={onClose} aria-label="Close menu">
          <X />
        </button>
      </div>

      <p className="menu-label">MENU</p>
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          aria-label={label}
          onClick={onClose}
        >
          <Icon size={19} /> {label}
        </NavLink>
      ))}

      <div className="sidebar-bottom">
        <div className="profile-avatar">SS</div>
        <div>
          <strong>Admin</strong>
          <p>Administrator</p>
        </div>
        <button
          className="logout-btn"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
