import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import '../styles/Cart.css';
import {
  getCartFromStorage,
  saveCartToStorage,
  getWishlistFromStorage,
  saveWishlistToStorage,
  isInWishlist,
  formatPrice,
  isLoggedIn,
} from '../utils/helpers.js';

function Cart() {
  const navigate = useNavigate();
  const [cart, setCart]   = useState([]);
  const [toast, setToast] = useState({ show: false, message: '' });

  // ── Auth guard ────────────────────────────────────────────
  useEffect(() => {
    if (!isLoggedIn()) navigate('/');
  }, [navigate]);

  // ── Load cart from localStorage on mount ──────────────────
  useEffect(() => {
    setCart(getCartFromStorage());
  }, []);

  // ── Toast ─────────────────────────────────────────────────
  const showToast = useCallback((message) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 2500);
  }, []);

  // ── Save cart to localStorage & sync navbar badge ─────────
  const persistCart = (updatedCart) => {
    saveCartToStorage(updatedCart);
    setCart(updatedCart);
    window.dispatchEvent(new Event('shopsmart-update'));
  };

  // ── Increase quantity ─────────────────────────────────────
  const handleIncrease = (id) => {
    const updated = cart.map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    );
    persistCart(updated);
  };

  // ── Decrease quantity — minimum 1 ────────────────────────
  const handleDecrease = (id) => {
    const updated = cart.map((item) =>
      item.id === id && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
    );
    persistCart(updated);
  };

  // ── Remove item from cart ─────────────────────────────────
  const handleRemove = (id, name) => {
    const updated = cart.filter((item) => item.id !== id);
    persistCart(updated);
    showToast(`🗑️ "${name}" removed from cart.`);
  };

  // ── Save item to wishlist ─────────────────────────────────
  const handleSaveForLater = (item) => {
    const wishlist = getWishlistFromStorage();
    if (!isInWishlist(wishlist, item.id)) {
      const updated = [...wishlist, item];
      saveWishlistToStorage(updated);
      window.dispatchEvent(new Event('shopsmart-update'));
      showToast(`❤️ "${item.name}" saved to wishlist!`);
    } else {
      showToast(`"${item.name}" is already in your wishlist.`);
    }
  };

  // ── Clear entire cart ─────────────────────────────────────
  const handleClearCart = () => {
    persistCart([]);
    showToast('🗑️ Cart cleared.');
  };

  // ── Computed totals ───────────────────────────────────────
  const subtotal = cart.reduce(
    (sum, item) => sum + item.originalPrice * item.quantity, 0
  );
  const discount = cart.reduce(
    (sum, item) => sum + (item.originalPrice - item.price) * item.quantity, 0
  );
  const deliveryCharge = subtotal - discount > 499 ? 0 : 49;
  const total          = subtotal - discount + deliveryCharge;
  const totalItems     = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-page">

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Page Header ── */}
      <div className="cart-header">
        <div className="cart-header-inner">
          <div>
            <span className="cart-header-title">My Cart</span>
            <span className="cart-header-count">
              ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </span>
          </div>
          {cart.length > 0 && (
            <button
              style={{
                background: 'none',
                border: 'none',
                color: '#e53935',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
              }}
              onClick={handleClearCart}
            >
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {cart.length === 0 ? (

        /* ── Empty Cart State ── */
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px 40px' }}>
          <div className="cart-empty">
            <div className="cart-empty-icon">🛒</div>
            <h3>Your cart is empty!</h3>
            <p>
              Looks like you haven't added anything yet.
              Start shopping to fill it up.
            </p>
            <button
              className="cart-empty-btn"
              onClick={() => navigate('/home')}
            >
              Continue Shopping
            </button>
          </div>
        </div>

      ) : (

        /* ── Cart Layout ── */
        <div className="cart-layout">

          {/* ── Items Panel ── */}
          <div className="cart-items-panel">
            {cart.map((item) => (
              <div key={item.id} className="cart-item-row">

                {/* Product Image */}
                <div
                  className="cart-item-image-wrap"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-image"
                    onError={(e) => {
                      e.target.src =
                        'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&q=80';
                    }}
                  />
                </div>

                {/* Product Details */}
                <div className="cart-item-details">
                  <div className="cart-item-category">{item.category}</div>
                  <div
                    className="cart-item-name"
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/product/${item.id}`)}
                  >
                    {item.name}
                  </div>
                  <div className="cart-item-rating">
                    {item.rating} ★
                  </div>

                  {/* Quantity Controls + Actions */}
                  <div className="cart-qty-row">
                    <div className="cart-qty-controls">
                      <button
                        className="cart-qty-btn"
                        onClick={() => handleDecrease(item.id)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="cart-qty-value">
                        {item.quantity}
                      </span>
                      <button
                        className="cart-qty-btn"
                        onClick={() => handleIncrease(item.id)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="cart-remove-btn"
                      onClick={() => handleRemove(item.id, item.name)}
                    >
                      🗑️ Remove
                    </button>

                    <button
                      className="cart-save-btn"
                      onClick={() => handleSaveForLater(item)}
                    >
                      ❤️ Wishlist
                    </button>
                  </div>
                </div>

                {/* Item Price */}
                <div className="cart-item-price-col">
                  <div className="cart-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                  {item.originalPrice && (
                    <div className="cart-item-original">
                      {formatPrice(item.originalPrice * item.quantity)}
                    </div>
                  )}
                  {item.discount > 0 && (
                    <div className="cart-item-saving">
                      {item.discount}% off
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>

          {/* ── Summary Panel ── */}
          <div className="cart-summary-panel">
            <div className="cart-summary-header">Price Details</div>
            <div className="cart-summary-body">

              <div className="cart-summary-row">
                <span className="cart-summary-row-label">
                  Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </span>
                <span className="cart-summary-row-value">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="cart-summary-row">
                <span className="cart-summary-row-label">Discount</span>
                <span className="cart-summary-row-value discount">
                  − {formatPrice(discount)}
                </span>
              </div>

              <div className="cart-summary-row">
                <span className="cart-summary-row-label">
                  Delivery Charges
                </span>
                <span className="cart-summary-row-value">
                  {deliveryCharge === 0 ? (
                    <span style={{ color: '#388e3c', fontWeight: 700 }}>
                      FREE
                    </span>
                  ) : (
                    formatPrice(deliveryCharge)
                  )}
                </span>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total-row">
                <span className="cart-summary-total-label">
                  Total Amount
                </span>
                <span className="cart-summary-total-value">
                  {formatPrice(total)}
                </span>
              </div>

              {discount > 0 && (
                <div className="cart-summary-savings-note">
                  🎉 You save {formatPrice(discount)} on this order!
                </div>
              )}

              {/* ── Place Order → navigates to Payment page ── */}
              <button
                className="cart-checkout-btn"
                onClick={() => navigate('/payment')}
              >
                Proceed to Payment
              </button>

              <button
                className="cart-continue-btn"
                onClick={() => navigate('/home')}
              >
                Continue Shopping
              </button>

              <div className="cart-secure-badge">
                🔒 Safe and Secure Payments
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ── Footer ── */}
      <Footer />

      {/* ── Toast ── */}
      <div className={`toast-notification ${toast.show ? 'show' : ''}`}>
        {toast.message}
      </div>

    </div>
  );
}

export default Cart;