import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import NotificationBell from '../../components/NotificationBell.jsx';

export default function AdminLayout() {
  const { admin, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/admin" className="brand">
          <span className="mark">M</span> Milen Admin
        </Link>
        <NavLink to="/admin" end>
          Dashboard
        </NavLink>
        <NavLink to="/admin/orders">Orders</NavLink>
        <NavLink to="/admin/products">Products</NavLink>
        <NavLink to="/admin/categories">Categories</NavLink>
        <Link to="/" style={{ marginTop: 'auto' }}>
          View store →
        </Link>
        <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#f4e9ee', opacity: 0.75, padding: '11px 22px', fontWeight: 600, fontSize: '0.94rem', textAlign: 'left', cursor: 'pointer' }}>
          Sign out
        </button>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            {admin && (
              <p className="admin-sub" style={{ marginBottom: 0 }}>
                Signed in as {admin.username}
              </p>
            )}
          </div>
          <NotificationBell />
        </div>
        <Outlet />
      </main>
    </div>
  );
}