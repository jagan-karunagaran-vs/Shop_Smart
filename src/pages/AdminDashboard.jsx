import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';
import initialProducts from '../data/products.js';
import initialCategories from '../data/categories.js';
import { adminLogout, getAdminName } from '../data/adminData.js';
import { formatPrice } from '../utils/helpers.js';

// ── Get categories from localStorage or fall back to static ──
const getStoredCategories = () => {
  try {
    const saved = localStorage.getItem('adminCategories');
    return saved ? JSON.parse(saved) : initialCategories;
  } catch {
    return initialCategories;
  }
};

// ── Get products from localStorage or fall back to static ────
const getStoredProducts = () => {
  try {
    const saved = localStorage.getItem('adminProducts');
    return saved ? JSON.parse(saved) : initialProducts;
  } catch {
    return initialProducts;
  }
};

function AdminDashboard() {
  const navigate   = useNavigate();
  const adminName  = getAdminName();

  // ── Active tab — 'products' or 'categories' ───────────────
  const [activeTab, setActiveTab] = useState('products');

  // ── Products state ────────────────────────────────────────
  const [productList, setProductList] = useState(getStoredProducts);

  // ── Categories state ──────────────────────────────────────
  const [categoryList, setCategoryList] = useState(getStoredCategories);

  // ── Table search & filter ─────────────────────────────────
  const [tableSearch, setTableSearch]     = useState('');
  const [tableCategory, setTableCategory] = useState('All');

  // ── Product form state ────────────────────────────────────
  const [productForm, setProductForm] = useState({
    name        : '',
    category    : '',
    price       : '',
    originalPrice: '',
    discount    : '',
    rating      : '',
    reviews     : '',
    image       : '',
    description : '',
  });
  const [productFormSuccess, setProductFormSuccess] = useState('');
  const [productFormError, setProductFormError]     = useState('');

  // ── Category form state ───────────────────────────────────
  const [catName, setCatName]             = useState('');
  const [catIcon, setCatIcon]             = useState('');
  const [catFormSuccess, setCatFormSuccess] = useState('');
  const [catFormError, setCatFormError]   = useState('');

  // ── Persist products to localStorage ─────────────────────
  useEffect(() => {
    localStorage.setItem('adminProducts', JSON.stringify(productList));
  }, [productList]);

  // ── Persist categories to localStorage ───────────────────
  useEffect(() => {
    localStorage.setItem('adminCategories', JSON.stringify(categoryList));
    // Fire event so Home page re-reads categories instantly
    window.dispatchEvent(new Event('shopsmart-categories-update'));
  }, [categoryList]);

  // ─────────────────────────────────────────────────────────
  // PRODUCT HANDLERS
  // ─────────────────────────────────────────────────────────

  const handleProductFormChange = (e) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetProductForm = () => {
    setProductForm({
      name        : '',
      category    : '',
      price       : '',
      originalPrice: '',
      discount    : '',
      rating      : '',
      reviews     : '',
      image       : '',
      description : '',
    });
    setProductFormSuccess('');
    setProductFormError('');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    setProductFormSuccess('');
    setProductFormError('');

    if (
      !productForm.name.trim() ||
      !productForm.category ||
      !productForm.price ||
      !productForm.originalPrice ||
      !productForm.description.trim()
    ) {
      setProductFormError('⚠️ Please fill all required fields: Name, Category, Price, Original Price, Description.');
      return;
    }

    if (isNaN(productForm.price) || Number(productForm.price) <= 0) {
      setProductFormError('⚠️ Price must be a valid positive number.');
      return;
    }

    const newProduct = {
      id           : Date.now(),
      name         : productForm.name.trim(),
      category     : productForm.category,
      price        : Number(productForm.price),
      originalPrice: Number(productForm.originalPrice) || Number(productForm.price),
      discount     : Number(productForm.discount) || 0,
      rating       : Number(productForm.rating) || 4.0,
      reviews      : Number(productForm.reviews) || 0,
      image        : productForm.image.trim() ||
        'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&q=80',
      description  : productForm.description.trim(),
    };

    setProductList((prev) => [newProduct, ...prev]);
    setProductFormSuccess(`✅ "${newProduct.name}" added successfully!`);
    handleResetProductForm();
    setTimeout(() => setProductFormSuccess(''), 3000);
  };

  const handleDeleteProduct = (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    setProductList((prev) => prev.filter((p) => p.id !== id));
  };

  // ─────────────────────────────────────────────────────────
  // CATEGORY HANDLERS
  // ─────────────────────────────────────────────────────────

  const handleAddCategory = (e) => {
    e.preventDefault();
    setCatFormSuccess('');
    setCatFormError('');

    if (!catName.trim()) {
      setCatFormError('⚠️ Category name is required.');
      return;
    }

    if (!catIcon.trim()) {
      setCatFormError('⚠️ Category icon (emoji) is required.');
      return;
    }

    // Check for duplicate name
    const exists = categoryList.find(
      (c) => c.name.toLowerCase() === catName.trim().toLowerCase()
    );
    if (exists) {
      setCatFormError('⚠️ A category with this name already exists.');
      return;
    }

    const newCategory = {
      id         : Date.now(),
      name       : catName.trim(),
      icon       : catIcon.trim(),
      image      : 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&q=80',
      description: catName.trim(),
    };

    setCategoryList((prev) => [...prev, newCategory]);
    setCatFormSuccess(`✅ Category "${newCategory.name}" added successfully!`);
    setCatName('');
    setCatIcon('');
    setTimeout(() => setCatFormSuccess(''), 3000);
  };

  const handleDeleteCategory = (id, name) => {
    if (!window.confirm(`Delete category "${name}"? Products in this category will not be deleted.`)) return;
    setCategoryList((prev) => prev.filter((c) => c.id !== id));
  };

  // ─────────────────────────────────────────────────────────
  // FILTERED PRODUCTS for table
  // ─────────────────────────────────────────────────────────
  const tableProducts = productList.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(tableSearch.toLowerCase());
    const matchCategory =
      tableCategory === 'All' || p.category === tableCategory;
    return matchSearch && matchCategory;
  });

  // ─────────────────────────────────────────────────────────
  // STATS
  // ─────────────────────────────────────────────────────────
  const totalProducts   = productList.length;
  const totalCategories = categoryList.length;
  const avgRating       = productList.length
    ? (productList.reduce((s, p) => s + p.rating, 0) / productList.length).toFixed(1)
    : '0.0';
  const highestDiscount = productList.length
    ? Math.max(...productList.map((p) => p.discount))
    : 0;

  // ─────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────
  return (
    <div className="admin-dashboard-page">

      {/* ── Admin Navbar ── */}
      <nav className="admin-navbar">
        <div className="admin-navbar-left">
          <span className="admin-navbar-logo">ShopSmart</span>
          <span className="admin-navbar-tag">Admin Panel</span>
        </div>
        <div className="admin-navbar-right">
          <span className="admin-navbar-welcome">
            Welcome, <strong>{adminName}</strong>
          </span>
          <button
            className="admin-store-btn"
            onClick={() => navigate('/home')}
          >
            🛍️ <span>View Store</span>
          </button>
          <button
            className="admin-logout-btn"
            onClick={() => adminLogout(navigate)}
          >
            🚪 Logout
          </button>
        </div>
      </nav>

      {/* ── Dashboard Content ── */}
      <div className="admin-dashboard-content">

        {/* ── Stats Row ── */}
        <div className="admin-stats-row">
          <div className="admin-stat-card">
            <span className="admin-stat-icon">📦</span>
            <div className="admin-stat-info">
              <span className="admin-stat-number">{totalProducts}</span>
              <span className="admin-stat-label">Total Products</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon">🗂️</span>
            <div className="admin-stat-info">
              <span className="admin-stat-number">{totalCategories}</span>
              <span className="admin-stat-label">Categories</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon">⭐</span>
            <div className="admin-stat-info">
              <span className="admin-stat-number">{avgRating}</span>
              <span className="admin-stat-label">Avg Rating</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon">🏷️</span>
            <div className="admin-stat-info">
              <span className="admin-stat-number">{highestDiscount}%</span>
              <span className="admin-stat-label">Max Discount</span>
            </div>
          </div>
        </div>

        {/* ── Tab Navigation ── */}
        <div className="admin-tabs">
          <button
            className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            📦 Products
          </button>
          <button
            className={`admin-tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            🗂️ Categories
          </button>
        </div>

        {/* ══════════════════════════════════════════════════ */}
        {/* PRODUCTS TAB                                       */}
        {/* ══════════════════════════════════════════════════ */}
        {activeTab === 'products' && (
          <>
            {/* Add Product Form */}
            <div className="admin-add-form-card">
              <h3>➕ Add New Product</h3>

              {productFormError   && <div className="admin-form-error">{productFormError}</div>}
              {productFormSuccess && <div className="admin-form-success">{productFormSuccess}</div>}

              <form onSubmit={handleAddProduct}>
                <div className="admin-form-grid">

                  <div className="admin-form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      className="admin-form-input"
                      placeholder="e.g. Sony WH-1000XM5"
                      value={productForm.name}
                      onChange={handleProductFormChange}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      className="admin-form-select"
                      value={productForm.category}
                      onChange={handleProductFormChange}
                    >
                      <option value="">Select Category</option>
                      {categoryList.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label>Sale Price (₹) *</label>
                    <input
                      type="number"
                      name="price"
                      className="admin-form-input"
                      placeholder="e.g. 24999"
                      value={productForm.price}
                      onChange={handleProductFormChange}
                      min="1"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Original Price (₹) *</label>
                    <input
                      type="number"
                      name="originalPrice"
                      className="admin-form-input"
                      placeholder="e.g. 34999"
                      value={productForm.originalPrice}
                      onChange={handleProductFormChange}
                      min="1"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Discount (%)</label>
                    <input
                      type="number"
                      name="discount"
                      className="admin-form-input"
                      placeholder="e.g. 29"
                      value={productForm.discount}
                      onChange={handleProductFormChange}
                      min="0"
                      max="100"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Rating (0–5)</label>
                    <input
                      type="number"
                      name="rating"
                      className="admin-form-input"
                      placeholder="e.g. 4.5"
                      value={productForm.rating}
                      onChange={handleProductFormChange}
                      min="0"
                      max="5"
                      step="0.1"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Review Count</label>
                    <input
                      type="number"
                      name="reviews"
                      className="admin-form-input"
                      placeholder="e.g. 1200"
                      value={productForm.reviews}
                      onChange={handleProductFormChange}
                      min="0"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Image URL</label>
                    <input
                      type="text"
                      name="image"
                      className="admin-form-input"
                      placeholder="https://... (optional)"
                      value={productForm.image}
                      onChange={handleProductFormChange}
                    />
                  </div>

                  <div className="admin-form-group admin-form-full">
                    <label>Description *</label>
                    <input
                      type="text"
                      name="description"
                      className="admin-form-input"
                      placeholder="Short product description..."
                      value={productForm.description}
                      onChange={handleProductFormChange}
                    />
                  </div>

                </div>

                <div className="admin-form-actions">
                  <button type="submit" className="admin-add-btn">
                    ➕ Add Product
                  </button>
                  <button
                    type="button"
                    className="admin-reset-btn"
                    onClick={handleResetProductForm}
                  >
                    ✕ Reset
                  </button>
                </div>
              </form>
            </div>

            {/* Products Table */}
            <div className="admin-section-header">
              <h2 className="admin-section-title">📋 All Products</h2>
              <span style={{ fontSize: '0.82rem', color: '#757575' }}>
                {tableProducts.length} of {totalProducts} products
              </span>
            </div>

            <div className="admin-table-controls">
              <input
                type="text"
                className="admin-table-search"
                placeholder="🔍 Search by name or category..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
              <select
                className="admin-table-filter"
                value={tableCategory}
                onChange={(e) => setTableCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categoryList.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-table-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Discount</th>
                    <th>Rating</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tableProducts.length > 0 ? (
                    tableProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <img
                            src={product.image}
                            alt={product.name}
                            className="admin-product-img"
                            onError={(e) => {
                              e.target.src =
                                'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&q=80';
                            }}
                          />
                        </td>
                        <td>
                          <div className="admin-product-name">{product.name}</div>
                        </td>
                        <td>
                          <span className="admin-category-badge">{product.category}</span>
                        </td>
                        <td>
                          <span className="admin-price">{formatPrice(product.price)}</span>
                        </td>
                        <td>
                          <span className="admin-discount-badge">{product.discount}% off</span>
                        </td>
                        <td>{product.rating} ★</td>
                        <td>
                          <button
                            className="admin-delete-btn"
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                          >
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7">
                        <div className="admin-table-empty">
                          <div className="admin-table-empty-icon">📭</div>
                          <p>No products found.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="admin-table-footer">
                Showing {tableProducts.length} of {totalProducts} products
              </div>
            </div>
          </>
        )}

        {/* ══════════════════════════════════════════════════ */}
        {/* CATEGORIES TAB                                     */}
        {/* ══════════════════════════════════════════════════ */}
        {activeTab === 'categories' && (
          <>
            {/* Add Category Form */}
            <div className="admin-add-form-card">
              <h3>➕ Add New Category</h3>

              {catFormError   && <div className="admin-form-error">{catFormError}</div>}
              {catFormSuccess && <div className="admin-form-success">{catFormSuccess}</div>}

              <form onSubmit={handleAddCategory}>
                <div className="admin-cat-form-row">

                  <div className="admin-cat-form-group">
                    <label>Category Name *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      placeholder="e.g. Gaming"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                    />
                  </div>

                  <div className="admin-cat-form-group">
                    <label>Icon (Emoji) *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      placeholder="e.g. 🎮"
                      value={catIcon}
                      onChange={(e) => setCatIcon(e.target.value)}
                    />
                  </div>

                  <div className="admin-form-actions" style={{ marginTop: 0 }}>
                    <button type="submit" className="admin-add-btn">
                      ➕ Add Category
                    </button>
                    <button
                      type="button"
                      className="admin-reset-btn"
                      onClick={() => {
                        setCatName('');
                        setCatIcon('');
                        setCatFormError('');
                        setCatFormSuccess('');
                      }}
                    >
                      ✕ Reset
                    </button>
                  </div>

                </div>
              </form>
            </div>

            {/* Categories List */}
            <div className="admin-section-header">
              <h2 className="admin-section-title">🗂️ All Categories</h2>
              <span style={{ fontSize: '0.82rem', color: '#757575' }}>
                {categoryList.length} categories
              </span>
            </div>

            <div className="admin-category-grid">
              {categoryList.map((cat) => {
                const productCount = productList.filter(
                  (p) => p.category === cat.name
                ).length;
                return (
                  <div key={cat.id} className="admin-category-card">
                    <div className="admin-category-card-left">
                      <span className="admin-category-card-icon">{cat.icon}</span>
                      <div>
                        <div className="admin-category-card-name">{cat.name}</div>
                        <div className="admin-category-card-count">
                          {productCount} product{productCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    <button
                      className="admin-delete-btn"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>

          </>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;