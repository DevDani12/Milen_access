import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import client from '../api/client.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice, deliveryFee } from '../utils/format.js';
import { paymentMethods } from '../utils/payment.js';

export default function Checkout() {
  const { cart, subtotal, clearCart, showToast } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    city: '',
    address: '',
    telegramUsername: '',
    message: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('TELEBIRR');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="big">🛍️</div>
          <h2>Nothing to check out</h2>
          <p>Your cart is empty. Add some products first.</p>
          <Link to="/shop" className="btn btn-primary">
            Go to shop
          </Link>
        </div>
      </div>
    );
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setError('');
    setStep(2);
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const items = cart.map((i) => ({ productId: i.productId, quantity: i.qty }));
      const { data } = await client.post('/orders', { ...form, items, paymentMethod });
      const order = data.order;
      clearCart();
      showToast('Order placed — we\'ll be in touch');
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="container checkout-layout">
      <form className="card" onSubmit={step === 1 ? handlePlaceOrder : handleConfirm}>
        <div className="tabs" style={{ marginBottom: 20 }}>
          <button type="button" className={step === 1 ? 'active' : ''}>1 · Delivery details</button>
          <button type="button" className={step === 2 ? 'active' : ''}>2 · Payment</button>
        </div>

        {error && <div className="alert error">{error}</div>}

        {step === 1 && (
          <>
            <h2>Delivery details</h2>
            <div className="form-grid">
              <div className="field full">
                <label>Full name *</label>
                <input
                  required
                  minLength={2}
                  placeholder="Your name"
                  value={form.customerName}
                  onChange={set('customerName')}
                />
              </div>
              <div className="field">
                <label>Phone number *</label>
                <input
                  required
                  type="tel"
                  placeholder="+251 9xx xxx xxx"
                  value={form.phone}
                  onChange={set('phone')}
                />
              </div>
              <div className="field">
                <label>City *</label>
                <input required placeholder="City" value={form.city} onChange={set('city')} />
              </div>
              <div className="field full">
                <label>Delivery address *</label>
                <input
                  required
                  minLength={3}
                  placeholder="Street, building, apartment…"
                  value={form.address}
                  onChange={set('address')}
                />
              </div>
            </div>
            <p className="small muted" style={{ marginTop: 14 }}>
              Choose how you'd like to pay. After placing your order, our team will confirm it with you on
              Telegram or phone.
            </p>
            <button type="submit" className="btn btn-primary" style={{ marginTop: 20 }}>
              Place order · {formatPrice(subtotal + deliveryFee)}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2>Payment & contact</h2>
            <div className="field">
              <label>Telegram username (optional)</label>
              <input
                placeholder="@yourusername — for fast order updates"
                value={form.telegramUsername}
                onChange={set('telegramUsername')}
              />
            </div>
            <div className="field">
              <label>Order notes (optional)</label>
              <textarea placeholder="Anything we should know?" value={form.message} onChange={set('message')} />
            </div>
            <label className="field-label">Choose payment method *</label>
            <div className="pay-options">
              {paymentMethods.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  className={`pay-option ${paymentMethod === m.id ? 'active' : ''}`}
                  onClick={() => setPaymentMethod(m.id)}
                >
                  {m.image ? (
                    <span className="pay-logo"><img src={m.image} alt={m.name} /></span>
                  ) : (
                    <span className="pay-logo" style={{ background: m.color }}>{m.logo}</span>
                  )}
                  <span className="pay-info">
                    <strong>{m.name}</strong>
                    <small>{m.tagline}</small>
                  </span>
                  {paymentMethod === m.id && <span className="pay-check">✓</span>}
                </button>
              ))}
            </div>
            {paymentMethod !== 'CASH_ON_DELIVERY' && (
              <p className="small muted" style={{ marginTop: 10 }}>
                💬 You'll confirm payment with us on Telegram after placing your order.
              </p>
            )}
            <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
                ← Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Placing order…' : 'Confirm order'}
              </button>
            </div>
          </>
        )}
      </form>

      <aside className="summary-card">
        <h3>Your order</h3>
        {cart.map((item) => (
          <div className="summary-row" key={`${item.productId}-${item.color}-${item.size}`}>
            <span>
              {item.qty} × {item.name}
              {[item.color, item.size].filter(Boolean).length ? ` (${[item.color, item.size].filter(Boolean).join(', ')})` : ''}
            </span>
            <span>{formatPrice(item.price * item.qty)}</span>
          </div>
        ))}
        <div className="summary-row" style={{ marginTop: 10 }}>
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
        <Link to="/cart" className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}>
          ← Back to cart
        </Link>
      </aside>
    </div>
  );
}