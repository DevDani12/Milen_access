import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand">
              <span className="mark">M</span>
              Milen Accessories
            </Link>
            <p>
              Your trusted beauty destination — cosmetics, skincare, perfume and accessories
              delivered to your door.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><Link to="/shop">All products</Link></li>
              <li><Link to="/cart">Cart</Link></li>
              <li><Link to="/checkout">Checkout</Link></li>
            </ul>
          </div>
          <div>
            <h4>Orders</h4>
            <ul>
              <li><span>Cash on delivery</span></li>
              <li><span>Fast delivery nationwide</span></li>
              <li><span>Order confirmed via Telegram</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} Milen Accessories. All rights reserved.</div>
      </div>
    </footer>
  );
}