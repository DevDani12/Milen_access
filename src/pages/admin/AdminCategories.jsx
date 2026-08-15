import { useEffect, useState } from 'react';
import client from '../../api/client.js';
import Spinner from '../../components/Spinner.jsx';

const emptyForm = () => ({ name: '', description: '', image: '' });

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    setLoading(true);
    client
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const openCreate = () => {
    setForm(emptyForm());
    setEditingId(null);
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (c) => {
    setForm({ name: c.name, description: c.description || '', image: c.image || '' });
    setEditingId(c._id);
    setImageFile(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    if (imageFile) fd.append('image', imageFile);
    else if (!editingId) fd.append('image', form.image);
    try {
      if (editingId) await client.put(`/admin/categories/${editingId}`, fd);
      else await client.post('/admin/categories', fd);
      setForm(emptyForm());
      setEditingId(null);
      setImageFile(null);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await client.delete(`/admin/categories/${confirmDelete._id}`);
      setConfirmDelete(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Categories</h1>
      <p className="admin-sub">{categories.length} total</p>

      {error && <div className="alert error">{error}</div>}

      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {loading ? (
          <Spinner />
        ) : (
          categories.map((c) => (
            <div className="table-card" key={c._id} style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {c.image && <img src={c.image} alt={c.name} style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />}
                <div>
                  <strong>{c.name}</strong>
                  <span className="muted small" style={{ display: 'block' }}>{c.productCount} products</span>
                  {c.description && <span className="muted small" style={{ display: 'block' }}>{c.description}</span>}
                </div>
              </div>
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(c)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={openCreate}>
        + New category
      </button>

      {showForm && (
        <div className="modal-backdrop" onClick={() => { setForm(emptyForm()); setEditingId(null); setImageFile(null); setShowForm(false); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit category' : 'New category'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field full">
                  <label>Name *</label>
                  <input required maxLength={80} value={form.name} onChange={set('name')} placeholder="Category name" />
                </div>
                <div className="field full">
                  <label>Description</label>
                  <input maxLength={500} value={form.description} onChange={set('description')} placeholder="Optional" />
                </div>
                <div className="field full">
                  <label>Image</label>
                  <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0] || null)} />
                  {!imageFile && form.image && <span className="muted small">Current: {form.image}</span>}
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => { setForm(emptyForm()); setEditingId(null); setImageFile(null); setShowForm(false); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Delete category?</h2>
            <p>"{confirmDelete.name}" will be removed. Products in this category will keep existing but lose their category.</p>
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