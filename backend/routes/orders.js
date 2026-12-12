
const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');
const router = express.Router();

// PLACE ORDER
router.post('/', auth, async (req, res) => {
  const { items } = req.body;

  if (!req.user || !req.user.id) {
    return res.status(401).json({ message: 'Please login again.' });
  }

  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }

  let connection;

  try {
    connection = await db.promise().getConnection();
    await connection.beginTransaction();

    let total = 0;
    const verifiedItems = [];

    for (const item of items) {
      const quantity = Math.max(1, Number(item.quantity) || 1);

      const [products] = await connection.query(
        'SELECT id, price, stock FROM products WHERE id = ?',
        [item.productId]
      );

      if (!products.length) {
        throw new Error(`Product ${item.productId} was not found.`);
      }

      if (products[0].stock < quantity) {
        throw new Error(`Not enough stock for product ${item.productId}.`);
      }

      const price = Number(products[0].price);
      total += price * quantity;

      verifiedItems.push({
        productId: products[0].id,
        quantity,
        price
      });
    }

    const [order] = await connection.query(
      'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
      [req.user.id, total, 'Pending']
    );

    for (const item of verifiedItems) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [order.insertId, item.productId, item.quantity, item.price]
      );

      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.productId]
      );
    }

    await connection.commit();

    res.status(201).json({
      message: 'Order placed successfully.',
      orderId: order.insertId,
      total
    });

  } catch (err) {
    if (connection) await connection.rollback();

    res.status(400).json({ message: err.message });

  } finally {
    if (connection) connection.release();
  }
});

// MY ORDERS WITH PRODUCT DETAILS
router.get('/my-orders', auth, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Please login again.' });
    }

    const [orders] = await db.promise().query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    if (!orders.length) {
      return res.json([]);
    }

    const [items] = await db.promise().query(
      `SELECT
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.price,
        p.name AS product_name
       FROM order_items oi
       INNER JOIN orders o ON oi.order_id = o.id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = ?
       ORDER BY oi.order_id DESC`,
      [req.user.id]
    );

    const result = orders.map(order => ({
      ...order,
      items: items
        .filter(item => item.order_id === order.id)
        .map(item => ({
          productId: item.product_id,
          productName: item.product_name || 'Product unavailable',
          quantity: item.quantity,
          price: Number(item.price)
        }))
    }));

    res.json(result);

  } catch (err) {
    console.error('My Orders Error:', err);
    res.status(500).json({
      message: 'Could not load orders.',
      error: err.message
    });
  }
});

module.exports = router;
