import React from "react";
import { LogOut, Menu, Search } from "lucide-react";

function Topbar({ title, search, onSearchChange, menuOpen, onOpenMenu, onLogout }) {
  return (
    <header className="topbar">
      <button
        className="mobile-menu"
        aria-label="Open navigation menu"
        aria-expanded={menuOpen}
        onClick={onOpenMenu}
      >
        <Menu />
      </button>
      <div className="topbar-heading">
        <h1>{title}</h1>
        <p>Student Information Management System</p>
      </div>
      <label className="topbar-search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search students..."
          aria-label="Search students by name, email, department, course or batch"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
      <div className="topbar-profile" aria-label="Signed in as Admin">
        <div className="profile-avatar">SS</div>
        <div className="topbar-profile-copy">
          <strong>Admin</strong>
          <span>Administrator</span>
        </div>
        <button
          className="topbar-logout"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
