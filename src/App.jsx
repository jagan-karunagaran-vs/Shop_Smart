import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// ── User Pages ────────────────────────────────────────────
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Home from './pages/Home.jsx';
import Cart from './pages/Cart.jsx';
import Wishlist from './pages/Wishlist.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Payment from './pages/Payment.jsx';

// ── Admin Pages ───────────────────────────────────────────
import AdminDashboard from './pages/AdminDashboard.jsx';

// ── Protected Route ───────────────────────────────────────
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  return (
    <Router>
      <div>
        <Routes>

          {/* ── User Routes ── */}
          <Route path="/"            element={<Login />} />
          <Route path="/signup"      element={<Signup />} />
          <Route path="/home"        element={<Home />} />
          <Route path="/cart"        element={<Cart />} />
          <Route path="/wishlist"    element={<Wishlist />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/payment"     element={<Payment />} />

          {/* ── Admin Routes ── */}
          {/* No separate /admin login page needed anymore.        */}
          {/* Login page handles both user and admin roles.        */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

        </Routes>
      </div>
    </Router>
  );
}

export default App;