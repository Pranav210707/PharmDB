import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all customers with search support (phone or name)
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM customer';
    const params = [];

    if (search) {
      sql += ' WHERE name LIKE ? OR phone LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY name ASC';

    const customers = await query(sql, params);
    res.json({ success: true, count: customers.length, data: customers });
  } catch (err) {
    next(err);
  }
});

// GET customer by ID
router.get('/:id', async (req, res, next) => {
  try {
    const customers = await query('SELECT * FROM customer WHERE customer_id = ?', [req.params.id]);
    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, data: customers[0] });
  } catch (err) {
    next(err);
  }
});

// POST create customer
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email, address, dob, gender, loyalty_points = 0 } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Customer name is required' });
    }
    const result = await query(
      `INSERT INTO customer 
        (name, phone, email, address, dob, gender, loyalty_points) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, phone, email, address, dob || null, gender || 'Other', loyalty_points]
    );
    res.status(201).json({ success: true, customer_id: result.insertId, message: 'Customer created' });
  } catch (err) {
    next(err);
  }
});

// PUT update customer
router.put('/:id', async (req, res, next) => {
  try {
    const { name, phone, email, address, dob, gender, loyalty_points } = req.body;
    await query(
      `UPDATE customer SET 
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        address = COALESCE(?, address),
        dob = COALESCE(?, dob),
        gender = COALESCE(?, gender),
        loyalty_points = COALESCE(?, loyalty_points)
       WHERE customer_id = ?`,
      [name, phone, email, address, dob, gender, loyalty_points, req.params.id]
    );
    res.json({ success: true, message: 'Customer updated' });
  } catch (err) {
    next(err);
  }
});

export default router;
