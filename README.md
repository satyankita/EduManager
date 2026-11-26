# EduManage — Student Information Management System

EduManage is a frontend-only student information management portal built with React. It gives an administrator a central place to maintain student records and organize them by department, course, and academic batch.

## Overview

Colleges and universities need to keep student information organized across departments and academic stages. EduManage brings those records into one responsive interface, with tools to manage current and former students and view a summary of student statuses.

This project is a frontend prototype. It does not connect to a server or database; its data is stored in the browser.

## Features

- **Admin-only demo authentication:** one hard-coded demo administrator account protects the management routes.
- **Dashboard:** displays total, active, graduated, and withdrawn student counts; recent students; and a status distribution.
- **Student directory:** register and edit students, search records, and filter by available department, course, batch, and status values.
- **Department management:** create, edit, search, and archive departments.
- **Course management:** create, edit, search, filter, and archive courses associated with departments.
- **Academic batch management:** create, edit, search, filter, and archive batches associated with departments and courses.
- **Former Students:** view graduated and withdrawn students, search and filter records, inspect student details, and restore a record to active status.
- **Record preservation:** students and archived departments, courses, and batches remain in their browser-stored collections rather than being permanently deleted through the normal archive/withdraw flows.
- **Responsive interface:** indigo and lavender styling adapts across desktop, tablet, and mobile layouts.

## Technology stack

- React 19
- Vite 8
- React Router DOM 7
- Lucide React icons
- CSS (no CSS framework)
- Oxlint
- Browser `localStorage` for application records and `sessionStorage` for the demo admin session

## Project structure

```text
src/
├── components/
│   ├── dashboard/       # Shared dashboard components
│   └── layout/          # App shell, sidebar, and topbar
├── features/
│   ├── auth/            # Demo admin login
│   ├── batches/         # Academic batch management
│   ├── courses/         # Course management
│   ├── dashboard/       # Dashboard page
│   ├── departments/     # Department management
│   └── students/
│       ├── components/  # Student form, table, and filters
│       ├── data/        # Initial student examples
│       ├── pages/       # Student directory and Former Students
│       └── utils/       # Student field helpers
├── routes/              # Application routes and route protection
├── App.jsx              # Shared application state and persistence
├── App.css
├── index.css
└── visual-polish.css
```

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (required by the installed Vite version)
- npm

## Installation

Clone or download the project, open a terminal in the project directory, and install the locked dependencies:

```bash
npm ci
```

## Run the development server

```bash
npm run dev
```

Vite prints the local development URL in the terminal.

## Demo administrator credentials

- **Email:** [admin@edumanage.com](mailto:admin@edumanage.com)
- **Password:** `Admin@123`

The credentials are included in the frontend demo. Do not use them to protect real data.

## Build and lint

Create a production build:

```bash
npm run build
```

Run the configured linter:

```bash
npm run lint
```

## Limitations

- EduManage is a frontend-only application.
- Student, department, course, and batch data is stored in the browser's `localStorage`; it is not synchronized to a server.
- The demo admin session is stored in browser `sessionStorage`.
- Demo authentication is not production-secure. The credential check runs in the client and can be inspected or bypassed.
- No backend API or database is currently implemented.
- Clearing the browser's site data can remove locally stored application records.

## Future improvements

- Add a backend API for validated, centralized data access.
- Replace demo authentication with secure server-side authentication.
- Integrate a database for durable, shared records and backups.
- Add role-based access if the application later needs multiple administrator or staff roles.
