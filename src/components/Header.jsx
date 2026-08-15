import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

export default function Header() {
  const { cartCount } = useStore();
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) return null;

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="mark">M</span>
          Milen Accessories
        </Link>
        <nav className="header-nav">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <Link to="/cart" className="cart-link" aria-label="Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && <span className="count">{cartCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}