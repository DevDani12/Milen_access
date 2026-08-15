import { useCallback, useEffect, useState } from 'react';
import client from '../../api/client.js';
import { formatPrice } from '../../utils/format.js';
import Spinner from '../../components/Spinner.jsx';

const emptyForm = () => ({
  name: '',
  description: '',
  price: '',
  discountPrice: '',
  brand: '',
  category: '',
  subcategory: '',
  volume: '',
  gender: '',
  scentType: '',
  topNotes: '',
  heartNotes: '',
  baseNotes: '',
  countryOfOrigin: '',
  deliveryInfo: '',
  image: '',
  colors: '',
  sizes: '',
  stock: 0,
  isFeatured: false,
  isBestseller: false,
});

export default function AdminProducts() {
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    client
      .get('/admin/products', { params: { page, limit: 20, search: search || undefined } })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    client.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setBool = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.checked }));

  const openCreate = () => {
    setForm({ ...emptyForm(), brand: 'Milen Accessories', category: categories[0]?._id || '' });
    setEditingId(null);
    setImageFile(null);
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice || '',
      brand: p.brand || '',
      category: p.category?._id || p.categoryId || '',
      subcategory: p.subcategory || '',
      volume: p.volume || '',
      gender: p.gender || '',
      scentType: p.scentType || '',
      topNotes: p.topNotes || '',
      heartNotes: p.heartNotes || '',
      baseNotes: p.baseNotes || '',
      countryOfOrigin: p.countryOfOrigin || '',
      deliveryInfo: p.deliveryInfo || '',
      image: p.image || '',
      colors: (p.colors || []).join(', '),
      sizes: (p.sizes || []).join(', '),
      stock: p.stock,
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
    });
    setEditingId(p._id);
    setImageFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      discountPrice: form.discountPrice === '' ? undefined : Number(form.discountPrice),
      brand: form.brand.trim(),
      category: form.category,
      subcategory: form.subcategory.trim(),
      volume: form.volume.trim(),
      gender: form.gender.trim(),
      scentType: form.scentType.trim(),
      topNotes: form.topNotes.trim(),
      heartNotes: form.heartNotes.trim(),
      baseNotes: form.baseNotes.trim(),
      countryOfOrigin: form.countryOfOrigin.trim(),
      deliveryInfo: form.deliveryInfo.trim(),
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      stock: Number(form.stock) || 0,
      isFeatured: form.isFeatured,
      isBestseller: form.isBestseller,
    };
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => fd.append(k, v === undefined ? '' : v));
    if (imageFile) fd.append('image', imageFile);
    else if (!editingId) fd.append('image', form.image);

    try {
      if (editingId) await client.put(`/admin/products/${editingId}`, fd);
      else await client.post('/admin/products', fd);
      setForm(emptyForm());
      setEditingId(null);
      setImageFile(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await client.delete(`/admin/products/${confirmDelete._id}`);
      setConfirmDelete(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Products</h1>
      <p className="admin-sub">{data.total} total</p>

      <div className="table-tools" style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: 'var(--radius)', marginBottom: 14 }}>
        <input
          type="text"
          placeholder="Search name or brand…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ flex: 1, minWidth: 220 }}
        />
        <button className="btn btn-primary" onClick={openCreate}>+ New product</button>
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
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <strong>{p.name}</strong>
                      <span className="muted small" style={{ display: 'block' }}>{p.brand}</span>
                    </td>
                    <td>{p.category?.name || p.categoryId || '—'}</td>
                    <td>
                      {formatPrice(p.price)}
                      {p.discountPrice > 0 && (
                        <span className="muted small" style={{ display: 'block' }}>was {formatPrice(p.discountPrice)}</span>
                      )}
                    </td>
                    <td>
                      <span className={p.stock === 0 ? 'status-pill status-CANCELLED' : ''}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="small">
                      {p.isFeatured && <span className="status-pill status-CONFIRMED">Featured</span>}{' '}
                      {p.isBestseller && <span className="status-pill status-CONFIRMED">Bestseller</span>}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>{' '}
                      <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {data.products.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">No products found</td>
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

      {(form.name !== '' || editingId || form.category) && (
        <div className="modal-backdrop" onClick={() => { setForm(emptyForm()); setEditingId(null); setImageFile(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit product' : 'New product'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field full">
                  <label>Name *</label>
                  <input required maxLength={150} value={form.name} onChange={set('name')} placeholder="Product name" />
                </div>
                <div className="field full">
                  <label>Description *</label>
                  <textarea required maxLength={3000} rows={3} value={form.description} onChange={set('description')} placeholder="Describe the product" />
                </div>
                <div className="field">
                  <label>Price (ETB) *</label>
                  <input required type="number" min="0" value={form.price} onChange={set('price')} />
                </div>
                <div className="field">
                  <label>Discount price (ETB)</label>
                  <input type="number" min="0" value={form.discountPrice} onChange={set('discountPrice')} placeholder="Optional" />
                </div>
                <div className="field">
                  <label>Brand</label>
                  <input value={form.brand} onChange={set('brand')} placeholder="Milen Accessories" />
                </div>
                <div className="field">
                  <label>Category *</label>
                  <select required value={form.category} onChange={set('category')}>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Subcategory</label>
                  <input value={form.subcategory} onChange={set('subcategory')} placeholder="Women's Perfume" />
                </div>
                <div className="field">
                  <label>Volume</label>
                  <input value={form.volume} onChange={set('volume')} placeholder="100 ml" />
                </div>
                <div className="field">
                  <label>Gender</label>
                  <select value={form.gender} onChange={set('gender')}>
                    <option value="">Select</option>
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
                <div className="field">
                  <label>Scent Type</label>
                  <input value={form.scentType} onChange={set('scentType')} placeholder="Fruity Floral Oriental" />
                </div>
                <div className="field full">
                  <label>Top Notes</label>
                  <input value={form.topNotes} onChange={set('topNotes')} placeholder="Peach, Apple, Pear, Blackcurrant" />
                </div>
                <div className="field full">
                  <label>Heart Notes</label>
                  <input value={form.heartNotes} onChange={set('heartNotes')} placeholder="Jasmine, Orange Blossom, Rose" />
                </div>
                <div className="field full">
                  <label>Base Notes</label>
                  <input value={form.baseNotes} onChange={set('baseNotes')} placeholder="Vanilla, Musk, Patchouli, Sandalwood" />
                </div>
                <div className="field">
                  <label>Country of Origin</label>
                  <input value={form.countryOfOrigin} onChange={set('countryOfOrigin')} placeholder="United Arab Emirates" />
                </div>
                <div className="field">
                  <label>Delivery</label>
                  <input value={form.deliveryInfo} onChange={set('deliveryInfo')} placeholder="Within 2 weeks" />
                </div>
                <div className="field">
                  <label>Colors (comma separated)</label>
                  <input value={form.colors} onChange={set('colors')} placeholder="Black, Gold, Rose" />
                </div>
                <div className="field">
                  <label>Sizes (comma separated)</label>
                  <input value={form.sizes} onChange={set('sizes')} placeholder="S, M, L" />
                </div>
                <div className="field">
                  <label>Stock</label>
                  <input type="number" min="0" value={form.stock} onChange={set('stock')} />
                </div>
                <div className="field">
                  <label>Image</label>
                  <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0] || null)} />
                  {!imageFile && form.image && <span className="muted small">Current: {form.image}</span>}
                </div>
                <div className="field full">
                  <label className="checkbox-row">
                    <input type="checkbox" checked={form.isFeatured} onChange={setBool('isFeatured')} />
                    Featured
                  </label>
                  <label className="checkbox-row">
                    <input type="checkbox" checked={form.isBestseller} onChange={setBool('isBestseller')} />
                    Bestseller
                  </label>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => { setForm(emptyForm()); setEditingId(null); setImageFile(null); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Delete product?</h2>
            <p>"{confirmDelete.name}" will be permanently removed. This cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}