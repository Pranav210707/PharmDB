import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all customers with search support (phone or name)
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    let sql = `
      SELECT 
        c.customer_id,
        c.name,
        c.phone,
        c.email,
        c.address,
        c.dob,
        c.gender,
        c.loyalty_points,
        c.created_at,
        COALESCE((SELECT COUNT(*) FROM sales_invoice si WHERE si.customer_id = c.customer_id), 0) AS total_visits
      FROM customer c
    `;
    const params = [];

    if (search) {
      sql += ' WHERE c.name LIKE ? OR c.phone LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY c.name ASC';

    const customers = await query(sql, params);
    res.json({ success: true, count: customers.length, data: customers });
  } catch (err) {
    next(err);
  }
});

// GET customer by ID
router.get('/:id', async (req, res, next) => {
  try {
    const customers = await query(
      `SELECT 
        c.customer_id,
        c.name,
        c.phone,
        c.email,
        c.address,
        c.dob,
        c.gender,
        c.loyalty_points,
        c.created_at,
        COALESCE((SELECT COUNT(*) FROM sales_invoice si WHERE si.customer_id = c.customer_id), 0) AS total_visits
       FROM customer c 
       WHERE c.customer_id = ?`,
      [req.params.id]
    );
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
    const { name, phone, email, address, dob, gender } = req.body;
    const loyalty_points = req.body.loyalty_points ?? req.body.loyaltyPoints ?? 0;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Customer name is required' });
    }
    const result = await query(
      `INSERT INTO customer 
        (name, phone, email, address, dob, gender, loyalty_points) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, phone || null, email || null, address || null, dob || null, gender || 'Other', loyalty_points]
    );

    const newCustomer = {
      customer_id: result.insertId,
      name,
      phone: phone || '',
      email: email || '',
      address: address || '',
      dob: dob || null,
      gender: gender || 'Other',
      loyalty_points: Number(loyalty_points) || 0,
      total_visits: 1
    };

    res.status(201).json({ 
      success: true, 
      customer_id: result.insertId, 
      data: newCustomer, 
      message: 'Customer created successfully' 
    });
  } catch (err) {
    next(err);
  }
});

// PUT update customer
router.put('/:id', async (req, res, next) => {
  try {
    const { name, phone, email, address, dob, gender } = req.body;
    const loyalty_points = req.body.loyalty_points ?? req.body.loyaltyPoints;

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
    res.json({ success: true, message: 'Customer updated successfully' });
  } catch (err) {
    next(err);
  }
});

// DELETE customer
router.delete('/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM customer WHERE customer_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
