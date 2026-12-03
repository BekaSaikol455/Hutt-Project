import { useEffect, useState } from 'react';
import { api, money } from '../api';

const EMPTY = { name: '', category_id: '', price: '', stock: '', image_url: '', description: '' };
const STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('products');
  return (
    <>
      <h1>Admin panel</h1>
      <div className="tabs" role="group" aria-label="Admin sections">
        <button className={tab === 'products' ? 'btn' : 'btn ghost'} aria-pressed={tab === 'products'} onClick={() => setTab('products')}>Products</button>
        <button className={tab === 'orders' ? 'btn' : 'btn ghost'} aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>Orders</button>
      </div>
      {tab === 'products' ? <ProductsAdmin /> : <OrdersAdmin />}
    </>
  );
}

function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({ text: '', error: false });

  const load = () => api('/products', { auth: false }).then(setProducts);
  useEffect(() => {
    load();
    api('/products/categories', { auth: false }).then(setCats);
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      await api(editId ? '/products/' + editId : '/products', { method: editId ? 'PUT' : 'POST', body: form });
      setMsg({ text: editId ? 'Product updated.' : 'Product added.', error: false });
      setForm(EMPTY);
      setEditId(null);
      load();
    } catch (err) {
      setMsg({ text: err.message, error: true });
    }
  };

  const edit = (p) => {
    setEditId(p.id);
    setForm({ name: p.name, category_id: p.category_id, price: p.price, stock: p.stock, image_url: p.image_url || '', description: p.description || '' });
    window.scrollTo({ top: 0 });
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await api('/products/' + p.id, { method: 'DELETE' });
      setMsg({ text: 'Product deleted.', error: false });
      load();
    } catch (err) {
      setMsg({ text: err.message, error: true });
    }
  };

  return (
    <>
      <h2>{editId ? 'Edit product' : 'Add a product'}</h2>
      <form onSubmit={save} className="form">
        <label htmlFor="pname">Name</label>
        <input id="pname" required value={form.name} onChange={set('name')} />
        <label htmlFor="pcat">Category</label>
        <select id="pcat" required value={form.category_id} onChange={set('category_id')}>
          <option value="">Choose a category</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label htmlFor="pprice">Price ($)</label>
        <input id="pprice" type="number" step="0.01" min="0" required value={form.price} onChange={set('price')} />
        <label htmlFor="pstock">Stock</label>
        <input id="pstock" type="number" min="0" required value={form.stock} onChange={set('stock')} />
        <label htmlFor="pimg">Image URL</label>
        <input id="pimg" value={form.image_url} onChange={set('image_url')} />
        <label htmlFor="pdesc">Description</label>
        <textarea id="pdesc" rows="3" value={form.description} onChange={set('description')} />
        <p className={'msg ' + (msg.error ? 'error' : 'ok')} role={msg.error ? 'alert' : 'status'}>{msg.text}</p>
        <div>
          <button className="btn">{editId ? 'Save changes' : 'Add product'}</button>{' '}
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}
        </div>
      </form>

      <h2>All products</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.stock}</td>
                <td>
                  <button className="linkbtn" onClick={() => edit(p)} aria-label={`Edit ${p.name}`}>Edit</button>{' '}
                  <button className="linkbtn danger" onClick={() => del(p)} aria-label={`Delete ${p.name}`}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/orders').then(setOrders).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    try {
      await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h2>All orders</h2>
      {error && <p className="msg error" role="alert">{error}</p>}
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((o) => (
        <article key={o.id} className="order">
          <h3>Order #{o.id} – {o.customer} ({o.email})</h3>
          <p className="muted">{new Date(o.created_at).toLocaleString()} · {o.address}</p>
          <ul>{o.items.map((i) => <li key={i.id}>{i.name} × {i.quantity}</li>)}</ul>
          <p className="total">Total: {money(o.total)}</p>
          <label htmlFor={'st' + o.id}>Status</label>
          <select id={'st' + o.id} value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </article>
      ))}
    </>
  );
}
