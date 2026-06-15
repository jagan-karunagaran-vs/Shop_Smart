import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAdminLoggedIn } from '../data/adminData.js';

// ─────────────────────────────────────────────────────────────
// ProtectedRoute — Wraps admin pages
// If admin is NOT logged in → redirect to /admin login page
// If admin IS logged in → show the requested page normally
// ─────────────────────────────────────────────────────────────

function ProtectedRoute({ children }) {

  // Check localStorage for admin session
  const loggedIn = isAdminLoggedIn();

  if (!loggedIn) {
    // Not logged in → send to admin login page
    return <Navigate to="/admin" replace />;
  }

  // Logged in → render the protected page
  return children;
}

export default ProtectedRoute;