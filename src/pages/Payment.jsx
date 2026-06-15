import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import PaymentForm from '../components/PaymentForm.jsx';
import '../styles/Payment.css';
import {
  getCartFromStorage,
  saveCartToStorage,
  formatPrice,
  isLoggedIn,
} from '../utils/helpers.js';

function Payment() {
  const navigate = useNavigate();

  const [cart, setCart]       = useState([]);
  const [success, setSuccess] = useState(false);
  const [txnId, setTxnId]     = useState('');

  // ── Auth guard ────────────────────────────────────────────
  useEffect(() => {
    if (!isLoggedIn()) {
      navigate('/');
      return;
    }
    // Load cart
    const currentCart = getCartFromStorage();
    // If cart is empty redirect back to cart page
    if (currentCart.length === 0) {
      navigate('/cart');
      return;
    }
    setCart(currentCart);
  }, [navigate]);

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

  // ── Payment success handler ───────────────────────────────
  const handlePaymentSuccess = (transactionId) => {
    // Clear cart after successful payment
    saveCartToStorage([]);
    window.dispatchEvent(new Event('shopsmart-update'));
    setTxnId(transactionId);
    setSuccess(true);
  };

  // ── Redirect to home after success ────────────────────────
  const handleGoHome = () => {
    navigate('/home');
  };

  return (
    <div className="payment-page">

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Page Header ── */}
      <div className="payment-header">
        <div className="payment-header-inner">
          <button
            className="payment-header-back"
            onClick={() => navigate('/cart')}
          >
            ← Back
          </button>
          <span className="payment-header-title">
            💳 Secure Checkout
          </span>
          <span className="payment-header-secure">
            🔒 100% Secure Payment
          </span>
        </div>
      </div>

      {/* ── Payment Layout ── */}
      <div className="payment-layout">

        {/* ── Left — Payment Form Card ── */}
        <div className="payment-form-card">

          {/* Success State */}
          {success ? (
            <div className="payment-success">
              <div className="payment-success-icon">✅</div>
              <h3>Payment Successful!</h3>
              <p>
                Thank you for shopping with ShopSmart.<br />
                Your order has been placed successfully.
              </p>
              <p>
                You will receive a confirmation shortly.
              </p>
              <div className="payment-success-id">
                Transaction ID: {txnId}
              </div>
              <button
                className="payment-home-btn"
                onClick={handleGoHome}
              >
                🛍️ Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <h2>💳 Payment Details</h2>
              <p className="payment-form-subtitle">
                Enter your card details to complete the purchase.
                Your information is safe and encrypted.
              </p>

              {/* PaymentForm component */}
              <PaymentForm
                amount={formatPrice(total)}
                onSuccess={handlePaymentSuccess}
              />
            </>
          )}

        </div>

        {/* ── Right — Order Summary Panel ── */}
        <div className="payment-summary-panel">
          <div className="payment-summary-header">
            Order Summary
          </div>
          <div className="payment-summary-body">

            {/* Cart Items List */}
            <div className="payment-summary-items">
              {cart.map((item) => (
                <div key={item.id} className="payment-summary-item">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="payment-summary-item-img"
                    onError={(e) => {
                      e.target.src =
                        'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&q=80';
                    }}
                  />
                  <div className="payment-summary-item-info">
                    <div className="payment-summary-item-name">
                      {item.name}
                    </div>
                    <div className="payment-summary-item-qty">
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div className="payment-summary-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="payment-summary-row">
              <span className="payment-summary-row-label">
                Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})
              </span>
              <span className="payment-summary-row-value">
                {formatPrice(subtotal)}
              </span>
            </div>

            <div className="payment-summary-row">
              <span className="payment-summary-row-label">Discount</span>
              <span className="payment-summary-row-value discount">
                − {formatPrice(discount)}
              </span>
            </div>

            <div className="payment-summary-row">
              <span className="payment-summary-row-label">
                Delivery Charges
              </span>
              <span className="payment-summary-row-value">
                {deliveryCharge === 0 ? (
                  <span style={{ color: '#388e3c', fontWeight: 700 }}>
                    FREE
                  </span>
                ) : (
                  formatPrice(deliveryCharge)
                )}
              </span>
            </div>

            <div className="payment-summary-divider" />

            {/* Total */}
            <div className="payment-summary-total-row">
              <span className="payment-summary-total-label">
                Total Amount
              </span>
              <span className="payment-summary-total-value">
                {formatPrice(total)}
              </span>
            </div>

            {/* Savings Note */}
            {discount > 0 && (
              <div className="payment-summary-saving">
                🎉 You save {formatPrice(discount)} on this order!
              </div>
            )}

            {/* Secure Note */}
            <div className="payment-secure-note">
              🔒 Safe and Secure Payments
            </div>

          </div>
        </div>

      </div>

      {/* ── Footer ── */}
      <Footer />

    </div>
  );
}

export default Payment;