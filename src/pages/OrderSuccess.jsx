import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import client from '../api/client.js';
import Spinner from '../components/Spinner.jsx';
import { formatPrice } from '../utils/format.js';
import { paymentMethod, paymentStatusLabel, orderStatusPill } from '../utils/payment.js';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [contact, setContact] = useState({ telegramUsername: '', phone: '', cbeAccount: '' });

  useEffect(() => {
    client
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder({}));
    client.get('/config').then((res) => setContact(res.data)).catch(() => {});
  }, [id]);

  if (!order) return <Spinner />;

  const pay = paymentMethod(order.paymentMethod);
  const payStatus = paymentStatusLabel(order.paymentMethod, order.paymentStatus);
  const telegramHandle = contact.telegramUsername.replace(/^@/, '');
  const telegramUrl = telegramHandle ? `https://t.me/${telegramHandle}` : 'https://t.me/';

  return (
    <div className="container">
      <div className="success-wrap">
        <div className="success-icon">✓</div>
        <h1>Thank you for your order!</h1>
        <p className="muted" style={{ marginBottom: 20 }}>
          We have received your order. We will confirm it via Telegram — please send us a message to
          finalize the order.
        </p>

        {contact.phone && order.paymentMethod !== 'CASH_ON_DELIVERY' && (
          <div className="tg-confirm-card">
            <div className="tg-confirm-icon">
              {pay.image ? (
                <img src={pay.image} alt={pay.name} className="tg-pay-img" />
              ) : (
                <span className="pay-logo" style={{ background: pay.color }}>{pay.logo}</span>
              )}
            </div>
            <div style={{ textAlign: 'left' }}>
              <strong>How to pay</strong>
              {order.paymentMethod === 'CBE_BIRR' && contact.cbeAccount ? (
                <>
                  <p className="small muted" style={{ margin: '4px 0 10px' }}>
                    Transfer to this CBE Birr account:
                  </p>
                  <a
                    className="tg-phone"
                    href={`tel:${contact.cbeAccount}`}
                    style={{ fontSize: '1.25rem' }}
                  >
                    {contact.cbeAccount}
                  </a>
                  <p className="small muted" style={{ margin: '10px 0 0' }}>
                    After paying, send us a screenshot of the payment on Telegram to confirm your order.
                  </p>
                </>
              ) : (
                <>
                  <p className="small muted" style={{ margin: '4px 0 10px' }}>
                    Add this number and pay via {pay.name}:
                  </p>
                  <a className="tg-phone" href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a>
                  <p className="small muted" style={{ margin: '10px 0 0' }}>
                    After paying, send us a screenshot of the payment on Telegram to confirm your order.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        <div className="card" style={{ textAlign: 'left' }}>
          <div className="summary-row">
            <span>Order number</span>
            <span style={{ fontWeight: 700 }}>{order.orderNumber}</span>
          </div>
          <div className="summary-row">
            <span>Status</span>
            <span>
              <span className={`status-pill ${orderStatusPill(order.status)}`}>{order.status}</span>
            </span>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <span>
              <span className="status-pill" style={{ background: pay.bg, color: pay.color }}>{pay.name}</span>{' '}
              <span className={`status-pill ${order.paymentStatus === 'PAID' ? 'status-PAID' : 'status-PENDING'}`}>
                {payStatus}
              </span>
            </span>
          </div>
          {order.paymentRef && (
            <div className="summary-row">
              <span>Payment reference</span>
              <span className="small" style={{ fontWeight: 700 }}>{order.paymentRef}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Total</span>
            <span style={{ fontWeight: 700 }}>{formatPrice(order.total)}</span>
          </div>
          {order.telegramUsername && (
            <div className="summary-row">
              <span>Telegram</span>
              <span>@{order.telegramUsername}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery to</span>
            <span>
              {order.city} — {order.address}
            </span>
          </div>
        </div>

        {telegramHandle && (
          <div className="tg-confirm-card">
            <div className="tg-confirm-icon">✈️</div>
            <div style={{ textAlign: 'left' }}>
              <strong>Message us on Telegram</strong>
              <p className="small muted" style={{ margin: '4px 0 10px' }}>
                Send your order number <b>{order.orderNumber}</b> and your payment screenshot to{' '}
                {contact.telegramUsername} and we'll confirm your order.
              </p>
              <a className="btn btn-primary" href={telegramUrl} target="_blank" rel="noreferrer">
                Contact {contact.telegramUsername} on Telegram
              </a>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 26 }}>
          <Link to="/shop" className="btn btn-ghost">
            Continue shopping
          </Link>
          <Link to="/" className="btn btn-outline">
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}