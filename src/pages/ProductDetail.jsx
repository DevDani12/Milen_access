import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import client from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice, discountPercent } from '../utils/format.js';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, showToast } = useStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [contact, setContact] = useState({ telegramUsername: '', email: '' });

  useEffect(() => {
    client.get('/config').then((res) => setContact(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setData(null);
    setError('');
    setQty(1);
    setColor('');
    setSize('');
    client
      .get(`/products/${id}`)
      .then((res) => active && setData(res.data))
      .catch((err) => active && setError(err.message))
      .finally(() => {});
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="big">😕</div>
          <h2>Product not found</h2>
          <p>{error}</p>
          <Link to="/shop" className="btn btn-primary">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return <Spinner />;

  const { product, related } = data;
  const off = discountPercent(product.price, product.discountPrice);
  const inStock = product.stock > 0;
  const unit = product.discountPrice > 0 ? product.discountPrice : product.price;

  const handleAdd = () => {
    if (!inStock) return;
    if (product.colors.length && !color) return showToast('Please choose a color', 'error');
    if (product.sizes.length && !size) return showToast('Please choose a size', 'error');
    addToCart(product, qty, color, size);
  };

  return (
    <div className="container">
      <div className="pd-grid">
        <div className="pd-gallery">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="pd-info">
          <p className="brand">
            {product.brand} · {product.category?.name}
          </p>
          <h1>{product.name}</h1>
          <div className="pd-price-row">
            <span className="price">{formatPrice(unit)}</span>
            {product.discountPrice > 0 && <span className="price old">{formatPrice(product.price)}</span>}
            {off > 0 && <span className="badge badge-sale">Save {off}%</span>}
          </div>

          <p className={`stock-line ${inStock ? 'in' : 'out'}`}>
            {inStock ? `✓ In stock — ${product.stock} available` : '✕ Out of stock'}
          </p>

          {product.colors.length > 0 && (
            <div className="option-group">
              <label>Color</label>
              <div className="chips">
                {product.colors.map((c) => (
                  <button key={c} className={`chip ${color === c ? 'active' : ''}`} onClick={() => setColor(c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div className="option-group">
              <label>Size</label>
              <div className="chips">
                {product.sizes.map((s) => (
                  <button key={s} className={`chip ${size === s ? 'active' : ''}`} onClick={() => setSize(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="qty-row">
            <div className="qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}>+</button>
            </div>
            <button className="btn btn-primary" disabled={!inStock} onClick={handleAdd}>
              Add to cart · {formatPrice(unit * qty)}
            </button>
          </div>

          <div className="pd-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="pd-specs">
            <h3>Product Details</h3>
            <div className="spec-grid">
              {product.category?.name && <div className="spec-item"><span>Category</span><strong>{product.category.name}</strong></div>}
              {product.subcategory && <div className="spec-item"><span>Subcategory</span><strong>{product.subcategory}</strong></div>}
              {product.volume && <div className="spec-item"><span>Volume</span><strong>{product.volume}</strong></div>}
              {product.gender && <div className="spec-item"><span>Gender</span><strong>{product.gender}</strong></div>}
              {product.scentType && <div className="spec-item"><span>Scent Type</span><strong>{product.scentType}</strong></div>}
              {product.countryOfOrigin && <div className="spec-item"><span>Country of Origin</span><strong>{product.countryOfOrigin}</strong></div>}
              {product.deliveryInfo && <div className="spec-item"><span>Delivery</span><strong>{product.deliveryInfo}</strong></div>}
              {product.topNotes && <div className="spec-item"><span>Top Notes</span><strong>{product.topNotes}</strong></div>}
              {product.heartNotes && <div className="spec-item"><span>Heart Notes</span><strong>{product.heartNotes}</strong></div>}
              {product.baseNotes && <div className="spec-item"><span>Base Notes</span><strong>{product.baseNotes}</strong></div>}
              {contact.telegramUsername && (
                <div className="spec-item">
                  <span>Telegram</span>
                  <strong>
                    <a className="spec-link" href={`https://t.me/${contact.telegramUsername.replace(/^@/, '')}`} target="_blank" rel="noreferrer">{contact.telegramUsername}</a>
                  </strong>
                </div>
              )}
              {contact.email && (
                <div className="spec-item">
                  <span>Email</span>
                  <strong>
                    <a className="spec-link" href={`mailto:${contact.email}`}>{contact.email}</a>
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section style={{ paddingBottom: 60 }}>
          <div className="section-title">
            <h2>You may also like</h2>
          </div>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}