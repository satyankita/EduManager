import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

const pageTitles = {
  "/": "Dashboard",
  "/students": "Students",
  "/departments": "Departments",
  "/courses": "Courses",
  "/batches": "Academic Batches",
  "/archive": "Former Students",
  "/backup": "Data Backup",
};

function AppShell({ children, search, onSearchChange, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const pageTitle = pageTitles[pathname] || "EduManage";

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-container">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} onLogout={onLogout} />
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}
      <main className="main-content">
        <Topbar
          title={pageTitle}
          search={search}
          onSearchChange={onSearchChange}
          menuOpen={sidebarOpen}
          onOpenMenu={() => setSidebarOpen(true)}
        />
        {children || <Outlet />}
      </main>
    </div>
  );
}

export default AppShell;
