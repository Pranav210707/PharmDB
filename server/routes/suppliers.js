import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all suppliers
router.get('/', async (req, res, next) => {
  try {
    const suppliers = await query(
      'SELECT * FROM supplier WHERE is_active = TRUE ORDER BY name ASC'
    );
    res.json({ success: true, data: suppliers });
  } catch (err) {
    next(err);
  }
});

// GET supplier by ID
router.get('/:id', async (req, res, next) => {
  try {
    const suppliers = await query('SELECT * FROM supplier WHERE supplier_id = ?', [req.params.id]);
    if (suppliers.length === 0) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    res.json({ success: true, data: suppliers[0] });
  } catch (err) {
    next(err);
  }
});

// POST create supplier
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email, address } = req.body;
    const contact_person = req.body.contact_person || req.body.contactPerson || null;
    const gst_no = req.body.gst_no || req.body.gstin || null;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Supplier name is required' });
    }
    const result = await query(
      'INSERT INTO supplier (name, contact_person, phone, email, address, gst_no, is_active) VALUES (?, ?, ?, ?, ?, ?, TRUE)',
      [name, contact_person, phone || '', email || '', address || '', gst_no]
    );

    const newSupplier = {
      supplier_id: result.insertId,
      name,
      contact_person: contact_person || '',
      phone: phone || '',
      email: email || '',
      address: address || '',
      gst_no: gst_no || '',
      is_active: true
    };

    res.status(201).json({ 
      success: true, 
      supplier_id: result.insertId, 
      data: newSupplier, 
      message: 'Supplier created successfully' 
    });
  } catch (err) {
    next(err);
  }
});

// PUT update supplier
router.put('/:id', async (req, res, next) => {
  try {
    const { name, contact_person, phone, email, address, gst_no, is_active } = req.body;
    await query(
      `UPDATE supplier SET 
        name = COALESCE(?, name),
        contact_person = COALESCE(?, contact_person),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        address = COALESCE(?, address),
        gst_no = COALESCE(?, gst_no),
        is_active = COALESCE(?, is_active)
       WHERE supplier_id = ?`,
      [name, contact_person, phone, email, address, gst_no, is_active, req.params.id]
    );
    res.json({ success: true, message: 'Supplier updated' });
  } catch (err) {
    next(err);
  }
});

// DELETE supplier (soft delete)
router.delete('/:id', async (req, res, next) => {
  try {
    await query('UPDATE supplier SET is_active = FALSE WHERE supplier_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Supplier deactivated' });
  } catch (err) {
    next(err);
  }
});

export default router;
