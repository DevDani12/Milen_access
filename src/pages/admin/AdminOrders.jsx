import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import client from '../../api/client.js';
import { formatPrice } from '../../utils/format.js';
import { paymentMethod, paymentStatusLabel, orderStatusPill } from '../../utils/payment.js';
import Spinner from '../../components/Spinner.jsx';

const STATUSES = ['PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ orders: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    client
      .get('/admin/orders', {
        params: { page, limit: 20, status: status === 'All' ? undefined : status, search: search || undefined },
      })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const openId = params.get('open');
  useEffect(() => {
    if (!openId) return;
    client
      .get(`/admin/orders/${openId}`)
      .then((res) => setDetail(res.data))
      .catch(() => {})
      .finally(() => {
        setParams({}, { replace: true });
      });
  }, [openId]);

  const openDetail = async (order) => {
    try {
      const res = await client.get(`/admin/orders/${order._id}`);
      setDetail(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const changeStatus = async (orderId, nextStatus) => {
    try {
      await client.put(`/admin/orders/${orderId}/status`, { status: nextStatus });
      setDetail(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const retryTelegram = async (orderId) => {
    try {
      await client.post(`/admin/orders/${orderId}/telegram`);
      setDetail(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Orders</h1>
      <p className="admin-sub">{data.total} total</p>

      <div className="table-tools" style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: 'var(--radius)', marginBottom: 14 }}>
        <input
          type="text"
          placeholder="Search order #, name or phone…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          style={{ flex: 1, minWidth: 220 }}
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <Spinner />
      ) : (
        <div className="table-card">
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Telegram</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.map((o) => {
                  const pay = paymentMethod(o.paymentMethod);
                  return (
                    <tr key={o._id} onClick={() => openDetail(o)} style={{ cursor: 'pointer' }}>
                      <td>#{o.orderNumber}</td>
                      <td>{o.customerName}</td>
                      <td>{o.phone}</td>
                      <td>{formatPrice(o.total)}</td>
                      <td>
                        <span className="status-pill" style={{ background: pay.bg, color: pay.color }}>{pay.name}</span>{' '}
                        <span className={`status-pill ${o.paymentStatus === 'PAID' ? 'status-PAID' : o.paymentStatus === 'FAILED' ? 'status-FAILED' : 'status-PENDING'}`}>
                          {paymentStatusLabel(o.paymentMethod, o.paymentStatus)}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill ${orderStatusPill(o.status)}`}>{o.status}</span>
                      </td>
                      <td>
                        {o.telegramSent ? (
                          <span className="muted small">Sent</span>
                        ) : (
                          <span className="status-pill status-PENDING">Pending</span>
                        )}
                      </td>
                      <td className="muted small">{new Date(o.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
                {data.orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="muted">No orders found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data.pages > 1 && (
        <div className="pagination" style={{ marginTop: 18 }}>
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
          <span className="small muted" style={{ padding: '0 10px' }}>
            Page {page} of {data.pages}
          </span>
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>›</button>
        </div>
      )}

      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Order #{detail.order.orderNumber}</h2>
            <p className="muted small">
              Placed {new Date(detail.order.createdAt).toLocaleString()} · {detail.order.telegramSent ? 'Telegram sent ✓' : 'Telegram not sent'}
            </p>

            {(() => {
              const pay = paymentMethod(detail.order.paymentMethod);
              return (
                <div className="pay-receipt" style={{ margin: '14px 0' }}>
                  <div className="pay-summary"><span>Payment method</span><strong>{pay.name}</strong></div>
                  <div className="pay-summary">
                    <span>Payment status</span>
                    <strong>
                      <span className={`status-pill ${detail.order.paymentStatus === 'PAID' ? 'status-PAID' : detail.order.paymentStatus === 'FAILED' ? 'status-FAILED' : 'status-PENDING'}`}>
                        {paymentStatusLabel(detail.order.paymentMethod, detail.order.paymentStatus)}
                      </span>
                    </strong>
                  </div>
                  {detail.order.paymentRef && (
                    <div className="pay-summary"><span>Reference</span><strong className="small">{detail.order.paymentRef}</strong></div>
                  )}
                  {detail.order.paidAt && (
                    <div className="pay-summary"><span>Paid at</span><strong className="small">{new Date(detail.order.paidAt).toLocaleString()}</strong></div>
                  )}
                </div>
              );
            })()}

            <div style={{ margin: '14px 0' }}>
              <p><strong>{detail.order.customerName}</strong> · {detail.order.phone}</p>
              <p className="small">{detail.order.city} — {detail.order.address}</p>
              {detail.order.telegramUsername && (
                <p className="small">Telegram: @{detail.order.telegramUsername}</p>
              )}
              {detail.order.message && <p className="small muted">"{detail.order.message}"</p>}
            </div>

            <div className="table-scroll" style={{ marginBottom: 16 }}>
              <table className="data">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.items.map((it) => (
                    <tr key={it._id}>
                      <td>{it.name}</td>
                      <td>{it.quantity}</td>
                      <td>{formatPrice(it.price)}</td>
                      <td>{formatPrice(it.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="summary-row"><span>Subtotal</span><span>{formatPrice(detail.order.subtotal)}</span></div>
            <div className="summary-row"><span>Delivery</span><span>{formatPrice(detail.order.deliveryFee)}</span></div>
            <div className="summary-row total"><span>Total</span><span>{formatPrice(detail.order.total)}</span></div>

            {detail.order.telegramError && (
              <div className="alert error" style={{ marginTop: 14 }}>
                Telegram error: {detail.order.telegramError}
                <button className="btn btn-ghost btn-sm" style={{ marginLeft: 10 }} onClick={() => retryTelegram(detail.order._id)}>
                  Retry
                </button>
              </div>
            )}

            <div className="modal-actions">
              <label className="field" style={{ marginBottom: 0 }}>
                <select value={detail.order.status} onChange={(e) => changeStatus(detail.order._id, e.target.value)}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <button className="btn btn-ghost" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}