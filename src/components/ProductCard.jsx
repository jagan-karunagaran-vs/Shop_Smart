import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/ProductCard.css';
import {
  formatPrice,
  getCartFromStorage,
  saveCartToStorage,
  getWishlistFromStorage,
  saveWishlistToStorage,
  isInWishlist,
} from '../utils/helpers.js';

function ProductCard({ product, onCartUpdate, onWishlistUpdate }) {
  const navigate = useNavigate();

  const cart = getCartFromStorage();
  const wishlist = getWishlistFromStorage();
  const inCart = cart.some((item) => item.id === product.id);
  const wishlisted = isInWishlist(wishlist, product.id);

  // ── Add to Cart ───────────────────────────────────────────
  const handleAddToCart = (e) => {
    e.stopPropagation();
    const currentCart = getCartFromStorage();
    const existing = currentCart.find((i) => i.id === product.id);

    let updatedCart;
    if (existing) {
      updatedCart = currentCart.map((i) =>
        i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
      );
    } else {
      updatedCart = [...currentCart, { ...product, quantity: 1 }];
    }

    saveCartToStorage(updatedCart);
    window.dispatchEvent(new Event('shopsmart-update'));
    if (onCartUpdate) onCartUpdate(product.name, 'cart');
  };

  // ── Toggle Wishlist ───────────────────────────────────────
  const handleWishlist = (e) => {
    e.stopPropagation();
    const currentWishlist = getWishlistFromStorage();
    let updatedWishlist;

    if (isInWishlist(currentWishlist, product.id)) {
      updatedWishlist = currentWishlist.filter((i) => i.id !== product.id);
      if (onWishlistUpdate) onWishlistUpdate(product.name, 'removed');
    } else {
      updatedWishlist = [...currentWishlist, product];
      if (onWishlistUpdate) onWishlistUpdate(product.name, 'wishlist');
    }

    saveWishlistToStorage(updatedWishlist);
    window.dispatchEvent(new Event('shopsmart-update'));
  };

  // ── Rating color ──────────────────────────────────────────
  const getRatingClass = (rating) => {
    if (rating >= 4) return '';
    if (rating >= 3) return 'low';
    return 'verylow';
  };

  return (
    <div
      className="product-card"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* ── Discount Badge ── */}
      {product.discount > 0 && (
        <span className="product-discount-badge">{product.discount}% off</span>
      )}

      {/* ── Wishlist Button ── */}
      <button
        className={`product-wishlist-btn ${wishlisted ? 'wishlisted' : ''}`}
        onClick={handleWishlist}
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        {wishlisted ? '❤️' : '🤍'}
      </button>

      {/* ── Product Image ── */}
      
      <div className="product-image-wrap">
   <img
  className="product-image"
  src={product.image?.trim() || ''}
  alt={product.name}
  onError={(e) => {
    e.target.style.display = 'none';
  }}
/>
</div>
      {/* ── Card Body ── */}
      <div className="product-body">
        <div className="product-category-tag">{product.category}</div>

        <div className="product-name">{product.name}</div>

        {/* ── Rating ── */}
        <div className="product-rating-row">
          <span className={`product-rating-badge ${getRatingClass(product.rating)}`}>
            {product.rating} <span className="product-rating-star">★</span>
          </span>
          <span className="product-reviews">
            ({product.reviews?.toLocaleString('en-IN')})
          </span>
        </div>

        {/* ── Price ── */}
        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="product-original-price">
              {formatPrice(product.originalPrice)}
            </span>
          )}
          {product.discount > 0 && (
            <span className="product-discount-text">{product.discount}% off</span>
          )}
        </div>

        {/* ── Add to Cart ── */}
        <button
          className={`product-cart-btn ${inCart ? 'added' : ''}`}
          onClick={handleAddToCart}
        >
          {inCart ? '✓ Added to Cart' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;