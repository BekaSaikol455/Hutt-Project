import { useEffect, useState } from 'react';
import { api, money } from '../api';
import { useCart } from '../context';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [added, setAdded] = useState('');
  const { add } = useCart();

  useEffect(() => {
    api('/products/categories', { auth: false }).then(setCats).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    const q = new URLSearchParams({ search, category }).toString();
    const t = setTimeout(() => {
      api('/products?' + q, { auth: false }).then(setProducts).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [search, category]);

  const addToCart = (p) => {
    add(p);
    setAdded(`${p.name} added to your cart.`);
  };

  return (
    <>
      <h1>Everyday things, delivered</h1>
      <div className="filters">
        <div>
          <label htmlFor="search">Search products</label>
          <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. mouse" />
        </div>
        <div>
          <label htmlFor="category">Category</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {error && <p className="msg error" role="alert">{error}</p>}
      <p className="msg ok" role="status" aria-live="polite">{added}</p>

      {products.length === 0 && !error && <p>No products found. Try a different search or category.</p>}
      <ul className="grid">
        {products.map((p) => (
          <li key={p.id} className="card">
            <img src={p.image_url || 'https://picsum.photos/seed/none/400/300'} alt={p.name} loading="lazy" />
            <div className="body">
              <h2>{p.name}</h2>
              <p className="muted">{p.category}</p>
              <p>{p.description}</p>
              <p className="price">{money(p.price)}</p>
              <button className="btn" disabled={p.stock < 1} onClick={() => addToCart(p)}>
                {p.stock < 1 ? 'Out of stock' : 'Add to cart'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
