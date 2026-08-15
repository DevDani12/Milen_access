import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice, deliveryFee } from '../utils/format.js';

export default function Cart() {
  const { cart, updateQty, removeFromCart, subtotal } = useStore();

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="big">🛍️</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/shop" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container cart-layout">
      <div>
        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '1.9rem', marginBottom: 24 }}>
          Shopping cart <span className="muted small">({cart.length} item{cart.length > 1 ? 's' : ''})</span>
        </h1>
        <div className="cart-items">
          {cart.map((item) => (
            <div className="cart-item" key={`${item.productId}-${item.color}-${item.size}`}>
              <img src={item.image} alt={item.name} />
              <div>
                <h3>
                  <Link to={`/product/${item.productId}`}>{item.name}</Link>
                </h3>
                <p className="variant">
                  {[item.color, item.size].filter(Boolean).join(' · ')}
                  {!item.color && !item.size && item.brand}
                </p>
                <p className="unit">{formatPrice(item.price)} each</p>
              </div>
              <div className="actions">
                <div className="qty-stepper">
                  <button onClick={() => updateQty(item.productId, item.qty - 1, item.color, item.size)}>−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateQty(item.productId, item.qty + 1, item.color, item.size)}>+</button>
                </div>
                <span className="line-total">{formatPrice(item.price * item.qty)}</span>
                <button
                  className="remove-link"
                  onClick={() => removeFromCart(item.productId, item.color, item.size)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
        <Link to="/shop" className="btn btn-ghost btn-sm" style={{ marginTop: 20 }}>
          ← Continue shopping
        </Link>
      </div>

      <aside className="summary-card">
        <h3>Order summary</h3>
        <div className="summary-row">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>Delivery</span>
          <span>{formatPrice(deliveryFee)}</span>
        </div>
        <div className="summary-row total">
          <span>Total</span>
          <span>{formatPrice(subtotal + deliveryFee)}</span>
        </div>
        <Link to="/checkout" className="btn btn-primary">
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}