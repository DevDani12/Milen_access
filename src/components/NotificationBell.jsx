import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client.js';

const POLL_MS = 20000;

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const boxRef = useRef(null);

  const refresh = () => {
    client.get('/admin/notifications?limit=30').then((res) => {
      setItems(res.data.notifications);
      setUnread(res.data.unread);
    }).catch(() => {});
  };

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const navigate = useNavigate();

  const markAllRead = async () => {
    try {
      await client.put('/admin/notifications/read-all');
      setUnread(0);
      setItems((list) => list.map((n) => ({ ...n, read: true })));
    } catch {}
  };

  const openOrder = async (n) => {
    if (!n.read) {
      try {
        await client.put(`/admin/notifications/${n._id}/read`);
        setUnread((u) => Math.max(0, u - 1));
        setItems((list) => list.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
      } catch {}
    }
    setOpen(false);
    navigate(`/admin/orders?open=${n.order}`);
  };

  const icon = (type) => (type === 'PAYMENT_CONFIRMED' ? '💰' : type === 'ORDER_STATUS' ? '📦' : '🛍️');

  return (
    <div className="notif-bell" ref={boxRef}>
      <button className="notif-btn" onClick={() => { if (!open) refresh(); setOpen(!open); }} aria-label="Notifications">
        🔔
        {unread > 0 && <span className="notif-badge">{unread > 99 ? '99+' : unread}</span>}
      </button>

      {open && (
        <div className="notif-panel">
          <div className="notif-head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button className="notif-markall" onClick={markAllRead}>Mark all read</button>
            )}
          </div>
          <div className="notif-list">
            {items.length === 0 && <p className="notif-empty">No notifications yet</p>}
            {items.map((n) => (
              <button key={n._id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => openOrder(n)}>
                <span className="notif-icon">{icon(n.type)}</span>
                <span className="notif-body">
                  <strong>{n.title}</strong>
                  <span className="small">{n.message}</span>
                  <span className="muted small">{new Date(n.createdAt).toLocaleString()}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}