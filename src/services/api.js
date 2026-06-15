// ─────────────────────────────────────────────────────────────
// ShopSmart Dummy API Service
// No real backend. Uses setTimeout to simulate API calls.
// All functions return Promises — just like real API calls.
// ─────────────────────────────────────────────────────────────

import adminData from '../data/adminData.js';

// ─────────────────────────────────────────────────────────────
// HELPER — Simulate network delay
// ─────────────────────────────────────────────────────────────
const simulateDelay = (ms = 800) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

// ─────────────────────────────────────────────────────────────
// HELPER — Simulate API response wrapper
// ─────────────────────────────────────────────────────────────
const apiResponse = (data, success = true, message = '') => {
  return {
    success,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
};

// ─────────────────────────────────────────────────────────────
// AUTH API
// ─────────────────────────────────────────────────────────────

// ── User Login ────────────────────────────────────────────
export const apiUserLogin = async (email, password) => {
  await simulateDelay(600);

  const savedUser = JSON.parse(localStorage.getItem('user'));

  if (savedUser && savedUser.email === email && savedUser.password === password) {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', savedUser.name);
    return apiResponse(
      { name: savedUser.name, email: savedUser.email },
      true,
      'Login successful.'
    );
  }

  return apiResponse(null, false, 'Invalid email or password.');
};

// ── User Signup ───────────────────────────────────────────
export const apiUserSignup = async (name, email, password) => {
  await simulateDelay(600);

  const existingUser = JSON.parse(localStorage.getItem('user'));

  if (existingUser && existingUser.email.toLowerCase() === email.toLowerCase()) {
    return apiResponse(null, false, 'An account with this email already exists.');
  }

  const newUser = { name, email, password };
  localStorage.setItem('user', JSON.stringify(newUser));

  return apiResponse(
    { name, email },
    true,
    'Account created successfully.'
  );
};

// ── User Logout ───────────────────────────────────────────
export const apiUserLogout = async () => {
  await simulateDelay(300);

  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('currentUser');

  return apiResponse(null, true, 'Logged out successfully.');
};

// ─────────────────────────────────────────────────────────────
// ADMIN AUTH API
// ─────────────────────────────────────────────────────────────

// ── Admin Login ───────────────────────────────────────────
export const apiAdminLogin = async (email, password) => {
  await simulateDelay(600);

  if (
    email === adminData.email &&
    password === adminData.password
  ) {
    localStorage.setItem('isAdminLoggedIn', 'true');
    localStorage.setItem('adminName', adminData.name);
    return apiResponse(
      { name: adminData.name, role: adminData.role },
      true,
      'Admin login successful.'
    );
  }

  return apiResponse(null, false, 'Invalid admin credentials.');
};

// ── Admin Logout ──────────────────────────────────────────
export const apiAdminLogout = async () => {
  await simulateDelay(300);

  localStorage.removeItem('isAdminLoggedIn');
  localStorage.removeItem('adminName');

  return apiResponse(null, true, 'Admin logged out successfully.');
};

// ─────────────────────────────────────────────────────────────
// PRODUCTS API
// ─────────────────────────────────────────────────────────────

// ── Get All Products ──────────────────────────────────────
export const apiGetProducts = async () => {
  await simulateDelay(500);

  const saved = localStorage.getItem('adminProducts');
  const products = saved ? JSON.parse(saved) : [];

  return apiResponse(products, true, `${products.length} products fetched.`);
};

// ── Add Product ───────────────────────────────────────────
export const apiAddProduct = async (product) => {
  await simulateDelay(600);

  if (!product.name || !product.category || !product.price) {
    return apiResponse(null, false, 'Missing required product fields.');
  }

  const saved = localStorage.getItem('adminProducts');
  const products = saved ? JSON.parse(saved) : [];

  const newProduct = {
    ...product,
    id: Date.now(),
  };

  const updated = [newProduct, ...products];
  localStorage.setItem('adminProducts', JSON.stringify(updated));

  return apiResponse(newProduct, true, `"${newProduct.name}" added successfully.`);
};

// ── Delete Product ────────────────────────────────────────
export const apiDeleteProduct = async (productId) => {
  await simulateDelay(400);

  const saved = localStorage.getItem('adminProducts');
  const products = saved ? JSON.parse(saved) : [];

  const found = products.find((p) => p.id === productId);

  if (!found) {
    return apiResponse(null, false, 'Product not found.');
  }

  const updated = products.filter((p) => p.id !== productId);
  localStorage.setItem('adminProducts', JSON.stringify(updated));

  return apiResponse(
    { id: productId },
    true,
    `"${found.name}" deleted successfully.`
  );
};

// ─────────────────────────────────────────────────────────────
// CART API
// ─────────────────────────────────────────────────────────────

// ── Get Cart ──────────────────────────────────────────────
export const apiGetCart = async () => {
  await simulateDelay(300);

  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  return apiResponse(cart, true, `${cart.length} items in cart.`);
};

// ── Save Cart ─────────────────────────────────────────────
export const apiSaveCart = async (cart) => {
  await simulateDelay(300);

  localStorage.setItem('cart', JSON.stringify(cart));
  return apiResponse(cart, true, 'Cart updated.');
};

// ── Clear Cart ────────────────────────────────────────────
export const apiClearCart = async () => {
  await simulateDelay(300);

  localStorage.setItem('cart', JSON.stringify([]));
  return apiResponse([], true, 'Cart cleared.');
};

// ─────────────────────────────────────────────────────────────
// WISHLIST API
// ─────────────────────────────────────────────────────────────

// ── Get Wishlist ──────────────────────────────────────────
export const apiGetWishlist = async () => {
  await simulateDelay(300);

  const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  return apiResponse(wishlist, true, `${wishlist.length} items in wishlist.`);
};

// ── Save Wishlist ─────────────────────────────────────────
export const apiSaveWishlist = async (wishlist) => {
  await simulateDelay(300);

  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  return apiResponse(wishlist, true, 'Wishlist updated.');
};

// ─────────────────────────────────────────────────────────────
// PAYMENT API
// ─────────────────────────────────────────────────────────────

// ── Process Payment ───────────────────────────────────────
export const apiProcessPayment = async ({ cardHolder, cardNumber, expiry, cvv, amount }) => {
  await simulateDelay(2000);

  // Simulate occasional failure (10% chance) for realism
  const random = Math.random();
  if (random < 0.1) {
    return apiResponse(
      null,
      false,
      'Payment declined. Please try again or use a different card.'
    );
  }

  // Generate transaction ID
  const txnId = 'TXN' + Date.now();

  // Save order to localStorage for history
  const order = {
    txnId,
    amount,
    cardHolder,
    cardLast4  : cardNumber.replace(/\s/g, '').slice(-4),
    timestamp  : new Date().toISOString(),
    status     : 'SUCCESS',
  };

  const existingOrders = JSON.parse(localStorage.getItem('orders')) || [];
  localStorage.setItem('orders', JSON.stringify([order, ...existingOrders]));

  // Clear cart after payment
  localStorage.setItem('cart', JSON.stringify([]));

  return apiResponse(
    { txnId, amount, status: 'SUCCESS' },
    true,
    'Payment processed successfully.'
  );
};

// ── Get Order History ─────────────────────────────────────
export const apiGetOrders = async () => {
  await simulateDelay(400);

  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  return apiResponse(orders, true, `${orders.length} orders found.`);
};

// ─────────────────────────────────────────────────────────────
// SEARCH API
// ─────────────────────────────────────────────────────────────

// ── Search Products ───────────────────────────────────────
export const apiSearchProducts = async (query, products) => {
  await simulateDelay(300);

  if (!query || query.trim() === '') {
    return apiResponse(products, true, 'All products returned.');
  }

  const lower = query.toLowerCase().trim();
  const results = products.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      p.category.toLowerCase().includes(lower) ||
      p.description.toLowerCase().includes(lower)
  );

  return apiResponse(
    results,
    true,
    `${results.length} products found for "${query}".`
  );
};