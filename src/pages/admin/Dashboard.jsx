import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../../api/client.js';
import { formatPrice } from '../../utils/format.js';
import Spinner from '../../components/Spinner.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/admin/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert error">{error}</div>;
  if (!stats) return <Spinner />;

  const statusMap = Object.fromEntries(stats.statusCounts.map((s) => [s._id, s.count]));

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="admin-sub">Store overview</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total sales</div>
          <div className="value">{formatPrice(stats.totalSales)}</div>
        </div>
        <div className="stat-card">
          <div className="label">Orders</div>
          <div className="value">{stats.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="label">Active orders</div>
          <div className="value">{stats.pendingOrders}</div>
        </div>
        <div className="stat-card">
          <div className="label">Products</div>
          <div className="value">{stats.totalProducts}</div>
        </div>
        <div className="stat-card">
          <div className="label">Categories</div>
          <div className="value">{stats.categoryCount}</div>
        </div>
        <div className="stat-card">
          <div className="label">Cancelled</div>
          <div className="value small">{stats.cancelledOrders}</div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-tools">
          <strong>Recent orders</strong>
          <Link to="/admin/orders" className="btn btn-ghost btn-sm">
            View all →
          </Link>
        </div>
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o._id}>
                  <td>{o.orderNumber}</td>
                  <td>{o.customerName}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td>
                    <span className={`status-pill status-${o.status}`}>{o.status}</span>
                  </td>
                  <td className="muted small">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}