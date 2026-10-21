import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all medicines with category details and aggregate current stock
router.get('/', async (req, res, next) => {
  try {
    const { search, category_id } = req.query;
    let sql = `
      SELECT 
        m.medicine_id,
        m.category_id,
        c.name AS category_name,
        m.name,
        m.generic_name,
        m.manufacturer,
        m.hsn_code,
        m.gst_rate,
        m.schedule_type,
        m.unit,
        m.reorder_level,
        m.is_active,
        COALESCE(SUM(inv.quantity_on_hand), 0) AS total_stock
      FROM medicine m
      JOIN category c ON m.category_id = c.category_id
      LEFT JOIN inventory inv ON m.medicine_id = inv.medicine_id
      WHERE m.is_active = TRUE
    `;
    const params = [];

    if (search) {
      sql += ' AND (m.name LIKE ? OR m.generic_name LIKE ? OR m.manufacturer LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category_id) {
      sql += ' AND m.category_id = ?';
      params.push(category_id);
    }

    sql += ' GROUP BY m.medicine_id ORDER BY m.name ASC';

    const medicines = await query(sql, params);
    res.json({ success: true, data: medicines });
  } catch (err) {
    next(err);
  }
});

// GET single medicine by ID with active batches
router.get('/:id', async (req, res, next) => {
  try {
    const medicines = await query(
      `SELECT m.*, c.name AS category_name 
       FROM medicine m 
       JOIN category c ON m.category_id = c.category_id 
       WHERE m.medicine_id = ?`,
      [req.params.id]
    );

    if (medicines.length === 0) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    const batches = await query(
      `SELECT b.*, inv.quantity_on_hand, inv.rack_location 
       FROM batch b 
       LEFT JOIN inventory inv ON b.batch_id = inv.batch_id 
       WHERE b.medicine_id = ? 
       ORDER BY b.expiry_date ASC`,
      [req.params.id]
    );

    res.json({
      success: true,
      data: {
        ...medicines[0],
        batches
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST create new medicine
router.post('/', async (req, res, next) => {
  try {
    const {
      category_id,
      name,
      generic_name,
      manufacturer,
      hsn_code,
      gst_rate = 12.00,
      schedule_type = 'OTC',
      unit = 'Strip',
      reorder_level = 10
    } = req.body;

    if (!name || !category_id) {
      return res.status(400).json({ success: false, message: 'Name and Category ID are required' });
    }

    const result = await query(
      `INSERT INTO medicine 
        (category_id, name, generic_name, manufacturer, hsn_code, gst_rate, schedule_type, unit, reorder_level, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [category_id, name, generic_name, manufacturer, hsn_code, gst_rate, schedule_type, unit, reorder_level]
    );

    res.status(201).json({
      success: true,
      medicine_id: result.insertId,
      message: 'Medicine added successfully'
    });
  } catch (err) {
    next(err);
  }
});

// PUT update medicine
router.put('/:id', async (req, res, next) => {
  try {
    const {
      category_id,
      name,
      generic_name,
      manufacturer,
      hsn_code,
      gst_rate,
      schedule_type,
      unit,
      reorder_level,
      is_active
    } = req.body;

    await query(
      `UPDATE medicine SET 
        category_id = COALESCE(?, category_id),
        name = COALESCE(?, name),
        generic_name = COALESCE(?, generic_name),
        manufacturer = COALESCE(?, manufacturer),
        hsn_code = COALESCE(?, hsn_code),
        gst_rate = COALESCE(?, gst_rate),
        schedule_type = COALESCE(?, schedule_type),
        unit = COALESCE(?, unit),
        reorder_level = COALESCE(?, reorder_level),
        is_active = COALESCE(?, is_active)
       WHERE medicine_id = ?`,
      [category_id, name, generic_name, manufacturer, hsn_code, gst_rate, schedule_type, unit, reorder_level, is_active, req.params.id]
    );

    res.json({ success: true, message: 'Medicine updated successfully' });
  } catch (err) {
    next(err);
  }
});

// DELETE medicine (soft delete)
router.delete('/:id', async (req, res, next) => {
  try {
    await query('UPDATE medicine SET is_active = FALSE WHERE medicine_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Medicine deactivated successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
