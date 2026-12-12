
const express = require('express');
const db = require('../config/db');
const router = express.Router();
const auth = require('../middleware/auth');

// ADMIN CHECK
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Admin access only.'
    });
  }
  next();
}

// GET ALL PRODUCTS - Public
router.get('/', (req, res) => {
  db.query('SELECT * FROM products ORDER BY id DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({
        message: 'Could not load products'
      });
    }
    res.json(rows);
  });
});

// GET PRODUCT BY ID - Public
router.get('/:id', (req, res) => {
  db.query(
    'SELECT * FROM products WHERE id = ?',
    [req.params.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: 'Database error'
        });
      }

      if (!rows.length) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.json(rows[0]);
    }
  );
});

// ADD PRODUCT - Admin Only
router.post('/', auth, requireAdmin, (req, res) => {
  const {
    name,
    description = '',
    price,
    image = '',
    category = '',
    stock = 0
  } = req.body;

  if (
    !name ||
    price === undefined ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return res.status(400).json({
      message: 'Enter valid product name, price and stock.'
    });
  }

  const sql = `
    INSERT INTO products
    (name, description, price, image, category, stock)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, description, Number(price), image, category, Number(stock)],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Could not add product',
          error: err.message
        });
      }

      res.status(201).json({
        message: 'Product added successfully',
        id: result.insertId
      });
    }
  );
});

// UPDATE PRODUCT - Admin Only
router.put('/:id', auth, requireAdmin, (req, res) => {
  const {
    name,
    description = '',
    price,
    image = '',
    category = '',
    stock = 0
  } = req.body;

  if (
    !name ||
    price === undefined ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return res.status(400).json({
      message: 'Enter valid product name, price and stock.'
    });
  }

  const sql = `
    UPDATE products
    SET name = ?,
        description = ?,
        price = ?,
        image = ?,
        category = ?,
        stock = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      name,
      description,
      Number(price),
      image,
      category,
      Number(stock),
      req.params.id
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Could not update product',
          error: err.message
        });
      }

      if (!result.affectedRows) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.json({
        message: 'Product updated successfully'
      });
    }
  );
});

// DELETE PRODUCT - Admin Only
router.delete('/:id', auth, requireAdmin, (req, res) => {
  db.query(
    'DELETE FROM products WHERE id = ?',
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Could not delete product. It may be used in an order.'
        });
      }

      if (!result.affectedRows) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.json({
        message: 'Product deleted successfully'
      });
    }
  );
});

module.exports = router;
