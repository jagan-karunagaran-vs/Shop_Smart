// ─── Currency Formatter ─────────────────────────────────────
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
};

// ─── Discount Calculator ────────────────────────────────────
export const calculateDiscount = (original, current) => {
  return Math.round(((original - current) / original) * 100);
};

// ─── Rating Stars Generator ─────────────────────────────────
export const getStarRating = (rating) => {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return { full, half, empty };
};

// ─── Truncate Text ──────────────────────────────────────────
export const truncateText = (text, maxLength = 60) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

// ─── Cart Helpers ───────────────────────────────────────────
export const getCartFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem('cart')) || [];
  } catch {
    return [];
  }
};

export const saveCartToStorage = (cart) => {
  localStorage.setItem('cart', JSON.stringify(cart));
};

export const getCartTotal = (cart) => {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
};

export const getCartCount = (cart) => {
  return cart.reduce((count, item) => count + item.quantity, 0);
};

// ─── Wishlist Helpers ───────────────────────────────────────
export const getWishlistFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem('wishlist')) || [];
  } catch {
    return [];
  }
};

export const saveWishlistToStorage = (wishlist) => {
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
};

export const isInWishlist = (wishlist, productId) => {
  return wishlist.some((item) => item.id === productId);
};

// ─── Multi-User Auth Helpers ─────────────────────────────────
// Users stored as array in localStorage key 'users'
// Each user: { name, email, password, role }

export const getUsersFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem('users')) || [];
  } catch {
    return [];
  }
};

export const saveUsersToStorage = (users) => {
  localStorage.setItem('users', JSON.stringify(users));
};

// Find user by email (case-insensitive)
export const findUserByEmail = (email) => {
  const users = getUsersFromStorage();
  return users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  ) || null;
};

// Register new user — returns { success, message }
export const registerUser = (name, email, password, role) => {
  const users = getUsersFromStorage();
  const exists = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (exists) {
    return { success: false, message: 'An account with this email already exists.' };
  }
  const newUser = { name: name.trim(), email: email.trim(), password, role };
  users.push(newUser);
  saveUsersToStorage(users);
  return { success: true, message: 'Account created successfully.' };
};

// Login user — returns { success, user, message }
export const loginUser = (email, password) => {
  const user = findUserByEmail(email);
  if (!user) {
    return { success: false, message: 'No account found with this email.' };
  }
  if (user.password !== password) {
    return { success: false, message: 'Incorrect password. Please try again.' };
  }
  return { success: true, user };
};

// ─── Session Helpers ─────────────────────────────────────────
export const isLoggedIn = () => {
  return localStorage.getItem('isLoggedIn') === 'true';
};

export const getCurrentUser = () => {
  return localStorage.getItem('currentUser') || 'Guest';
};

export const getCurrentUserRole = () => {
  return localStorage.getItem('currentUserRole') || 'user';
};

export const logout = (navigate) => {
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('currentUserRole');
  navigate('/');
};

// ─── Admin Session Helpers ────────────────────────────────────
export const isAdminSession = () => {
  return (
    localStorage.getItem('isAdminLoggedIn') === 'true' &&
    localStorage.getItem('currentUserRole') === 'admin'
  );
};

export const setAdminSession = (name) => {
  localStorage.setItem('isAdminLoggedIn', 'true');
  localStorage.setItem('adminName', name);
  localStorage.setItem('currentUserRole', 'admin');
};

export const clearAdminSession = () => {
  localStorage.removeItem('isAdminLoggedIn');
  localStorage.removeItem('adminName');
  localStorage.removeItem('currentUserRole');
};

// ─── Review Count Formatter ─────────────────────────────────
export const formatReviewCount = (count) => {
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'k';
  }
  return count.toString();
};