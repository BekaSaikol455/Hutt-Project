const router = require('express').Router();
const pool = require('../db');
const { auth, admin } = require('../middleware/auth');

// Adds an "items" array to each order
async function attachItems(orders) {
  if (!orders.length) return orders;
  const [items] = await pool.query(
    `SELECT oi.*, p.name FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id IN (?)`, [orders.map((o) => o.id)]);
  orders.forEach((o) => (o.items = items.filter((i) => i.order_id === o.id)));
  return orders;
}

// POST /api/orders  { items: [{product_id, quantity}], address }
// Price is read from the database (never trusted from the browser).
router.post('/', auth, async (req, res) => {
  const { items, address } = req.body;
  if (!Array.isArray(items) || !items.length || !address)
    return res.status(400).json({ message: 'Cart items and delivery address are required.' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let total = 0;
    const lines = [];
    for (const it of items) {
      const qty = Number(it.quantity);
      if (!Number.isInteger(qty) || qty < 1) throw new Error('Invalid quantity.');
      const [rows] = await conn.query('SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE', [it.product_id]);
      if (!rows.length) throw new Error('A product in your cart no longer exists.');
      const p = rows[0];
      if (p.stock < qty) throw new Error(`Not enough stock for "${p.name}" (only ${p.stock} left).`);
      total += p.price * qty;
      lines.push([p.id, qty, p.price]);
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, p.id]);
    }
    const [r] = await conn.query('INSERT INTO orders (user_id, total, address) VALUES (?,?,?)',
      [req.user.id, total.toFixed(2), address]);
    for (const [pid, qty, price] of lines)
      await conn.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?,?,?,?)',
        [r.insertId, pid, qty, price]);
    await conn.commit();
    res.status(201).json({ id: r.insertId, total });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ message: e.message });
  } finally {
    conn.release();
  }
});

// GET /api/orders/mine  (logged-in customer)
router.get('/mine', auth, async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [req.user.id]);
  res.json(await attachItems(orders));
});

// GET /api/orders  (admin: all orders)
router.get('/', auth, admin, async (req, res) => {
  const [orders] = await pool.query(
    `SELECT o.*, u.name AS customer, u.email FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC`);
  res.json(await attachItems(orders));
});

// PATCH /api/orders/:id/status  (admin)
router.patch('/:id/status', auth, admin, async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'shipped', 'delivered', 'cancelled'].includes(status))
    return res.status(400).json({ message: 'Invalid status.' });
  await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ message: 'Updated' });
});

module.exports = router;
