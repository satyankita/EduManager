const DEMO_ADMIN_EMAIL = "admin@edumanage.com";
const DEMO_ADMIN_PASSWORD = "Admin@123";
const ADMIN_SESSION_KEY = "edumanage-demo-admin-authenticated";

export function authenticateDemoAdmin(email, password) {
  const isValid =
    email.trim().toLowerCase() === DEMO_ADMIN_EMAIL &&
    password === DEMO_ADMIN_PASSWORD;

  if (isValid) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
  }

  return isValid;
}

export function isDemoAdminAuthenticated() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
}

export function clearDemoAdminSession() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
