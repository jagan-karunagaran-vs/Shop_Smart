// ─────────────────────────────────────────────────────────────
// adminData.js
// Admin auth helpers — now uses the shared users array
// No hardcoded credentials. Admin is whoever signed up as admin.
// ─────────────────────────────────────────────────────────────

import { getUsersFromStorage } from '../utils/helpers.js';

// ─────────────────────────────────────────────────────────────
// Check if admin is currently logged in
// ─────────────────────────────────────────────────────────────
export const isAdminLoggedIn = () => {
  return (
    localStorage.getItem('isAdminLoggedIn') === 'true' &&
    localStorage.getItem('currentUserRole') === 'admin'
  );
};

// ─────────────────────────────────────────────────────────────
// Admin login — checks users array for role === 'admin'
// ─────────────────────────────────────────────────────────────
export const adminLogin = (email, password) => {
  const users = getUsersFromStorage();

  const adminUser = users.find(
    (u) =>
      u.email.toLowerCase() === email.toLowerCase() &&
      u.password === password &&
      u.role === 'admin'
  );

  if (adminUser) {
    localStorage.setItem('isAdminLoggedIn', 'true');
    localStorage.setItem('adminName', adminUser.name);
    localStorage.setItem('currentUserRole', 'admin');
    return { success: true, name: adminUser.name };
  }

  return { success: false };
};

// ─────────────────────────────────────────────────────────────
// Admin logout — clears admin session
// ─────────────────────────────────────────────────────────────
export const adminLogout = (navigate) => {
  localStorage.removeItem('isAdminLoggedIn');
  localStorage.removeItem('adminName');
  localStorage.removeItem('currentUserRole');
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('currentUser');
  navigate('/');
};

// ─────────────────────────────────────────────────────────────
// Get admin name from localStorage
// ─────────────────────────────────────────────────────────────
export const getAdminName = () => {
  return localStorage.getItem('adminName') || 'Admin';
};