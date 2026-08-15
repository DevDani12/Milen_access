import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import client from '../api/client.js';
import Spinner from '../components/Spinner.jsx';
import { formatPrice } from '../utils/format.js';
import { paymentMethod, orderStatusPill } from '../utils/payment.js';

export default function PaymentStatus() {
  const [params] = useSearchParams();
  const reference = params.get('reference') || '';
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [telegramUser, setTelegramUser] = useState('');

  useEffect(() => {
    client.get('/config').then((res) => setTelegramUser(res.data.telegramUsername)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!reference) {
      setFailed(true);
      setLoading(false);
      return;
    }
    let active = true;
    client
      .get(`/payments/verify/${encodeURIComponent(reference)}`)
      .then((res) => active && setData(res.data))
      .catch(() => active && setFailed(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reference]);

  if (loading) return <Spinner />;

  const order = data?.order;
  const payment = data?.payment;
  const paid = order?.paymentStatus === 'PAID';
  const pay = paymentMethod(order?.paymentMethod);
  const contactTelegram = telegramUser
    ? `https://t.me/${telegramUser.replace(/^@/, '')}`
    : 'https://t.me/';

  return (
    <div className="container">
      <div className="success-wrap">
        {paid ? (
          <>
            <div className="success-icon" style={{ background: 'var(--green)' }}>🎉</div>
            <h1>Payment Successful</h1>
            <p className="muted" style={{ marginBottom: 20 }}>
              Thank you for shopping with <strong>Milen Accessories</strong>
            </p>
            <div className="card" style={{ textAlign: 'left' }}>
              <div className="summary-row">
                <span>Order ID</span>
                <span style={{ fontWeight: 700 }}>#{order.orderNumber}</span>
              </div>
              <div className="summary-row">
                <span>Payment Method</span>
                <span>
                  <span className="status-pill" style={{ background: pay.bg, color: pay.color }}>{pay.name}</span>
                </span>
              </div>
              <div className="summary-row">
                <span>Amount Paid</span>
                <span style={{ fontWeight: 700 }}>{formatPrice(payment?.amount ?? order.total)}</span>
              </div>
              <div className="summary-row">
                <span>Payment Status</span>
                <span><span className="status-pill status-PAID">PAID</span></span>
              </div>
              <div className="summary-row">
                <span>Order Status</span>
                <span><span className={`status-pill ${orderStatusPill(order.status)}`}>{order.status}</span></span>
              </div>
              {payment?.transactionReference && (
                <div className="summary-row">
                  <span>Reference</span>
                  <span className="small" style={{ fontWeight: 700 }}>{payment.transactionReference}</span>
                </div>
              )}
            </div>
            <p className="muted small" style={{ marginTop: 16 }}>
              Your order has been received successfully. We'll contact you shortly to confirm delivery.
            </p>
          </>
        ) : (
          <>
            <div className="success-icon" style={{ background: 'var(--red)' }}>✕</div>
            <h1>Payment Failed</h1>
            <p className="muted" style={{ marginBottom: 20 }}>
              ❌ Payment Failed. Please try again or select another payment method.
            </p>
            <div className="card" style={{ textAlign: 'left' }}>
              {order && (
                <div className="summary-row">
                  <span>Order ID</span>
                  <span style={{ fontWeight: 700 }}>#{order.orderNumber}</span>
                </div>
              )}
              {payment?.failureReason && (
                <div className="summary-row">
                  <span>Reason</span>
                  <span className="small muted">{payment.failureReason}</span>
                </div>
              )}
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}>
          <Link to="/shop" className="btn btn-primary">
            Continue Shopping
          </Link>
          {order && (
            <Link to={`/order-success/${order.id}`} className="btn btn-outline">
              View Order
            </Link>
          )}
          <a href={contactTelegram} target="_blank" rel="noreferrer" className="btn btn-ghost">
            Contact on Telegram
          </a>
        </div>
      </div>
    </div>
  );
}