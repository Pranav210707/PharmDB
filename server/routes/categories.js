import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all categories
router.get('/', async (req, res, next) => {
  try {
    const categories = await query(
      'SELECT category_id, name, description, is_active FROM category WHERE is_active = TRUE ORDER BY name ASC'
    );
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

// POST create category
router.post('/', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const result = await query(
      'INSERT INTO category (name, description, is_active) VALUES (?, ?, TRUE)',
      [name, description || null]
    );
    res.status(201).json({ success: true, category_id: result.insertId, message: 'Category created' });
  } catch (err) {
    next(err);
  }
});

// PUT update category
router.put('/:id', async (req, res, next) => {
  try {
    const { name, description, is_active } = req.body;
    await query(
      'UPDATE category SET name = COALESCE(?, name), description = COALESCE(?, description), is_active = COALESCE(?, is_active) WHERE category_id = ?',
      [name, description, is_active, req.params.id]
    );
    res.json({ success: true, message: 'Category updated' });
  } catch (err) {
    next(err);
  }
});

// DELETE category (soft delete)
router.delete('/:id', async (req, res, next) => {
  try {
    // Check if any medicines are linked
    const linked = await query('SELECT COUNT(*) as count FROM medicine WHERE category_id = ?', [req.params.id]);
    if (linked[0].count > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot delete category: ${linked[0].count} medicine(s) are linked to it.` 
      });
    }
    await query('UPDATE category SET is_active = FALSE WHERE category_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
