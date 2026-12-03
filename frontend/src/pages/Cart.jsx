import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth, useCart } from '../context';

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/orders', {
        method: 'POST',
        body: { address, items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })) },
      });
      clear();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0)
    return (
      <>
        <h1>Your cart</h1>
        <p>Your cart is empty. <Link to="/">Browse products</Link></p>
      </>
    );

  return (
    <>
      <h1>Your cart</h1>
      <div className="scroll">
        <table>
          <thead>
            <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th><span className="sr">Remove</span></th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{money(i.price)}</td>
                <td>
                  <label className="sr" htmlFor={'q' + i.id}>Quantity for {i.name}</label>
                  <input id={'q' + i.id} type="number" min="1" max={i.stock} value={i.quantity}
                    onChange={(e) => setQty(i.id, Number(e.target.value) || 1)} />
                </td>
                <td>{money(i.price * i.quantity)}</td>
                <td><button className="linkbtn" onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="total">Total: {money(total)}</p>

      {!user ? (
        <p>Please <Link to="/login">log in</Link> or <Link to="/register">register</Link> to place your order.</p>
      ) : (
        <form onSubmit={placeOrder} className="form">
          <label htmlFor="address">Delivery address</label>
          <textarea id="address" required rows="3" value={address} onChange={(e) => setAddress(e.target.value)} />
          <p className="muted">Payment: cash on delivery.</p>
          {error && <p className="msg error" role="alert">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
        </form>
      )}
    </>
  );
}
