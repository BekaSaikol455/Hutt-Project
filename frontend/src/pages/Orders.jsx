import { useEffect, useState } from 'react';
import { api, money } from '../api';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders/mine').then(setOrders).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="msg error" role="alert">{error}</p>;
  if (!orders) return <p>Loading your orders…</p>;

  return (
    <>
      <h1>My orders</h1>
      {orders.length === 0 && <p>You have not placed any orders yet.</p>}
      {orders.map((o) => (
        <article key={o.id} className="order">
          <h2>Order #{o.id} <span className={'badge ' + o.status}>{o.status}</span></h2>
          <p className="muted">{new Date(o.created_at).toLocaleString()} · Deliver to: {o.address}</p>
          <ul>
            {o.items.map((i) => (
              <li key={i.id}>{i.name} × {i.quantity} – {money(i.unit_price * i.quantity)}</li>
            ))}
          </ul>
          <p className="total">Total: {money(o.total)}</p>
        </article>
      ))}
    </>
  );
}
