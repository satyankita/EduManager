import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, LockKeyhole, Mail } from "lucide-react";
import "./AdminLoginPage.css";

function AdminLoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!onLogin(email, password)) {
      setError("The admin email or password is incorrect.");
      return;
    }

    navigate("/", { replace: true });
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon"><GraduationCap size={25} /></div>
          <div>
            <strong>EduManage</strong>
            <span>Student Information Management System</span>
          </div>
        </div>

        <div className="login-heading">
          <span className="login-eyebrow">ADMIN PORTAL</span>
          <h1>Welcome back</h1>
          <p>Sign in with the administrator account to continue.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Admin ID / Email</label>
          <div className="login-input-wrap">
            <Mail size={18} aria-hidden="true" />
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              placeholder="admin@edumanage.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <label htmlFor="admin-password">Password</label>
          <div className="login-input-wrap">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button className="login-submit" type="submit">Sign in as Admin</button>
        </form>

        <div className="demo-credentials">
          <strong>Demo administrator access</strong>
          <span>Email: admin@edumanage.com</span>
          <span>Password: Admin@123</span>
        </div>

        <p className="login-security-note">
          Demo authentication only. Credentials are checked in this browser and
          are not secure for production use.
        </p>
      </section>
    </main>
  );
}

export default AdminLoginPage;
