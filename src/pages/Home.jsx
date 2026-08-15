import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      client.get('/categories'),
      client.get('/products', { params: { featured: 'true', limit: 8 } }),
      client.get('/products', { params: { bestseller: 'true', limit: 8 } }),
    ])
      .then(([catRes, featRes, bestRes]) => {
        if (!active) return;
        setCategories(catRes.data.categories);
        setFeatured(featRes.data.products);
        setBestsellers(bestRes.data.products);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>
              Beauty that <em>blooms</em> every day
            </h1>
            <p>
              Discover a curated collection of cosmetics, skincare, fragrance and beauty
              essentials — quality brands at prices you'll love, delivered right to your door.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary">
                Shop now
              </Link>
              <Link to="/shop?featured=true" className="btn btn-outline">
                Featured picks
              </Link>
            </div>
          </div>
          <div className="hero-img">
            <img
              src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&auto=format&fit=crop"
              alt="Beauty products"
            />
          </div>
        </div>
      </section>

      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <div className="section-title">
            <h2>Shop by category</h2>
            <Link to="/shop" className="link">
              View all →
            </Link>
          </div>
          {loading ? (
            <Spinner />
          ) : (
            <div className="category-grid">
              {categories.map((c) => (
                <Link key={c._id} to={`/shop?category=${encodeURIComponent(c.name)}`} className="category-card">
                  <img src={c.image} alt={c.name} loading="lazy" />
                  <div className="overlay">
                    <h3>{c.name}</h3>
                    <span>{c.productCount} products</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section style={{ padding: '20px 0 60px' }}>
        <div className="container">
          <div className="section-title">
            <h2>Featured products</h2>
            <Link to="/shop?featured=true" className="link">
              View all →
            </Link>
          </div>
          {loading ? (
            <Spinner />
          ) : (
            <div className="product-grid">
              {featured.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section style={{ padding: '0 0 60px' }}>
        <div className="container">
          <div className="section-title">
            <h2>Bestsellers</h2>
            <Link to="/shop?bestseller=true" className="link">
              View all →
            </Link>
          </div>
          {loading ? (
            <Spinner />
          ) : (
            <div className="product-grid">
              {bestsellers.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}