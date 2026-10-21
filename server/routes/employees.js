import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all active employees (excluding password hash)
router.get('/', async (req, res, next) => {
  try {
    const employees = await query(
      `SELECT employee_id, name, role, phone, email, username, is_active 
       FROM employee 
       WHERE is_active = TRUE 
       ORDER BY name ASC`
    );
    res.json({ success: true, data: employees });
  } catch (err) {
    next(err);
  }
});

// POST create employee
router.post('/', async (req, res, next) => {
  try {
    const { name, role = 'Pharmacist', phone, email, username, password } = req.body;
    if (!name || !username) {
      return res.status(400).json({ success: false, message: 'Name and username are required' });
    }
    const result = await query(
      `INSERT INTO employee 
        (name, role, phone, email, username, password_hash, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
      [name, role, phone, email, username, password || 'password123']
    );
    res.status(201).json({ success: true, employee_id: result.insertId, message: 'Employee created' });
  } catch (err) {
    next(err);
  }
});

// PUT update employee
router.put('/:id', async (req, res, next) => {
  try {
    const { name, role, phone, email, is_active } = req.body;
    await query(
      `UPDATE employee SET 
        name = COALESCE(?, name),
        role = COALESCE(?, role),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        is_active = COALESCE(?, is_active)
       WHERE employee_id = ?`,
      [name, role, phone, email, is_active, req.params.id]
    );
    res.json({ success: true, message: 'Employee updated' });
  } catch (err) {
    next(err);
  }
});

// POST employee login authentication
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }
    const users = await query(
      'SELECT employee_id, name, role, username, password_hash FROM employee WHERE username = ? AND is_active = TRUE',
      [username]
    );
    if (users.length === 0 || users[0].password_hash !== password) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    const user = { ...users[0] };
    delete user.password_hash;
    res.json({ success: true, message: 'Login successful', user });
  } catch (err) {
    next(err);
  }
});

export default router;
