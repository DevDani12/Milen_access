import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import client from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';

const LIMIT = 24;

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const search = params.get('search') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') === 'true';
  const featured = params.get('featured') === 'true';
  const bestseller = params.get('bestseller') === 'true';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page')) || 1;

  useEffect(() => {
    Promise.all([client.get('/categories'), client.get('/products/brands')])
      .then(([catRes, brandRes]) => {
        setCategories(catRes.data.categories);
        setBrands(brandRes.data.brands);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const q = {
      category: category || undefined,
      brand: brand || undefined,
      search: search || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      inStock: inStock || undefined,
      featured: featured || undefined,
      bestseller: bestseller || undefined,
      sort,
      page,
      limit: LIMIT,
    };
    client
      .get('/products', { params: q })
      .then((res) => active && setData(res.data))
      .catch(() => active && setData({ products: [], total: 0, pages: 1 }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [category, brand, search, minPrice, maxPrice, inStock, featured, bestseller, sort, page]);

  const setParam = useCallback(
    (key, value, resetPage = true) => {
      const next = new URLSearchParams(params);
      if (value === '' || value === null || value === false) next.delete(key);
      else next.set(key, String(value));
      if (resetPage) next.delete('page');
      setParams(next, { replace: false });
    },
    [params, setParams]
  );

  const clearFilters = useCallback(() => setParams(new URLSearchParams()), [setParams]);

  const hasFilters = useMemo(
    () => Boolean(category || brand || search || minPrice || maxPrice || inStock || featured || bestseller),
    [category, brand, search, minPrice, maxPrice, inStock, featured, bestseller]
  );

  const pages = useMemo(() => {
    const arr = [];
    for (let i = 1; i <= data.pages; i++) arr.push(i);
    return arr;
  }, [data.pages]);

  return (
    <div className="container shop-layout">
      <aside className="filters">
        <div>
          <h4>Categories</h4>
          <ul className="filter-list">
            <li>
              <button className={!category ? 'active' : ''} onClick={() => setParam('category', '')}>
                All <span>{categories.reduce((s, c) => s + c.productCount, 0)}</span>
              </button>
            </li>
            {categories.map((c) => (
              <li key={c._id}>
                <button className={category === c.name ? 'active' : ''} onClick={() => setParam('category', c.name)}>
                  {c.name} <span>{c.productCount}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Brand</h4>
          <ul className="filter-list">
            {brands.map((b) => (
              <li key={b}>
                <button className={brand === b ? 'active' : ''} onClick={() => setParam('brand', brand === b ? '' : b)}>
                  {b}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Price (ETB)</h4>
          <div className="filter-row">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setParam('minPrice', e.target.value)}
            />
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setParam('maxPrice', e.target.value)}
            />
          </div>
        </div>

        <label className="checkbox-row">
          <input type="checkbox" checked={inStock} onChange={(e) => setParam('inStock', e.target.checked)} />
          In stock only
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={featured} onChange={(e) => setParam('featured', e.target.checked)} />
          Featured only
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={bestseller} onChange={(e) => setParam('bestseller', e.target.checked)} />
          Bestsellers only
        </label>

        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            Clear all filters
          </button>
        )}
      </aside>

      <div>
        <div className="shop-topbar">
          <div className="search-box">
            <svg
              className="icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setParam('search', e.target.value)}
            />
          </div>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="popular">Most popular</option>
          </select>
        </div>

        <p className="results-count">
          {data.total} product{data.total === 1 ? '' : 's'}
          {category ? ` in ${category}` : ''}
        </p>

        {loading ? (
          <Spinner />
        ) : data.products.length === 0 ? (
          <div className="empty-state">
            <div className="big">🔍</div>
            <h2>No products found</h2>
            <p>Try adjusting your search or filters.</p>
            <button className="btn btn-primary" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="product-grid" style={{ marginTop: 18 }}>
              {data.products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
            {data.pages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} onClick={() => setParam('page', page - 1, false)}>
                  ‹
                </button>
                {pages.map((p) => (
                  <button key={p} className={p === page ? 'active' : ''} onClick={() => setParam('page', p, false)}>
                    {p}
                  </button>
                ))}
                <button disabled={page >= data.pages} onClick={() => setParam('page', page + 1, false)}>
                  ›
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}