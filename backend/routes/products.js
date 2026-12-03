const router = require('express').Router();
const pool = require('../db');
const { auth, admin } = require('../middleware/auth');

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY name');
  res.json(rows);
});

// GET /api/products?search=&category=
router.get('/', async (req, res) => {
  const { search, category } = req.query;
  let sql = `SELECT p.*, c.name AS category FROM products p
             JOIN categories c ON c.id = p.category_id WHERE 1=1`;
  const params = [];
  if (search) { sql += ' AND (p.name LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  if (category) { sql += ' AND p.category_id = ?'; params.push(category); }
  sql += ' ORDER BY p.id DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Product not found.' });
  res.json(rows[0]);
});

function validate(b) {
  if (!b.name || !b.category_id || b.price === undefined || b.price === '' || Number(b.price) < 0 || Number(b.stock) < 0)
    return 'Name, category, price (>= 0) and stock (>= 0) are required.';
  return null;
}

// POST /api/products  (admin)
router.post('/', auth, admin, async (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ message: err });
  const { category_id, name, description, price, stock, image_url } = req.body;
  const [r] = await pool.query(
    'INSERT INTO products (category_id,name,description,price,stock,image_url) VALUES (?,?,?,?,?,?)',
    [category_id, name, description || '', price, stock || 0, image_url || '']);
  res.status(201).json({ id: r.insertId });
});

// PUT /api/products/:id  (admin)
router.put('/:id', auth, admin, async (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ message: err });
  const { category_id, name, description, price, stock, image_url } = req.body;
  await pool.query(
    'UPDATE products SET category_id=?, name=?, description=?, price=?, stock=?, image_url=? WHERE id=?',
    [category_id, name, description || '', price, stock || 0, image_url || '', req.params.id]);
  res.json({ message: 'Updated' });
});

// DELETE /api/products/:id  (admin)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch {
    res.status(409).json({ message: 'This product is part of an existing order, so it cannot be deleted. Set its stock to 0 instead.' });
  }
});

module.exports = router;
