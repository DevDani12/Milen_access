import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice, discountPercent } from '../utils/format.js';

export default function ProductCard({ product }) {
  const { addToCart } = useStore();
  const off = discountPercent(product.price, product.discountPrice);
  const inStock = product.stock > 0;

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="thumb">
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className="badges">
          {product.isBestseller && <span className="badge badge-bestseller">Bestseller</span>}
          {off > 0 && <span className="badge badge-sale">-{off}%</span>}
          {!inStock && <span className="badge badge-out">Out of stock</span>}
        </div>
      </Link>
      <div className="body">
        <span className="brand">{product.brand}</span>
        <h3>
          <Link to={`/product/${product._id}`}>{product.name}</Link>
        </h3>
        <div className="price-row">
          <span className="price">{formatPrice(product.effectivePrice ?? product.price)}</span>
          {product.discountPrice > 0 && <span className="price old">{formatPrice(product.price)}</span>}
        </div>
        <button
          className="btn btn-outline btn-sm add-btn"
          disabled={!inStock}
          onClick={() => addToCart(product, 1)}
        >
          {inStock ? 'Add to cart' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
}