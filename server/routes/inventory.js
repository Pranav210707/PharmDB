import express from 'express';
import { query, getConnection } from '../db/connection.js';

const router = express.Router();

// GET inventory list with rich filters (all, low stock, expiring soon)
router.get('/', async (req, res, next) => {
  try {
    const { status = 'all', search, category_id } = req.query;

    let sql = `
      SELECT 
        inv.inventory_id,
        inv.medicine_id,
        m.name AS medicine_name,
        m.generic_name,
        m.unit,
        m.reorder_level,
        c.name AS category_name,
        inv.batch_id,
        b.batch_no,
        b.mfg_date,
        b.expiry_date,
        b.cost_price,
        b.mrp,
        b.selling_price,
        inv.quantity_on_hand,
        inv.rack_location,
        inv.last_updated,
        DATEDIFF(b.expiry_date, CURRENT_DATE) AS days_to_expiry,
        CASE 
          WHEN DATEDIFF(b.expiry_date, CURRENT_DATE) <= 0 THEN 'EXPIRED'
          WHEN DATEDIFF(b.expiry_date, CURRENT_DATE) <= 30 THEN 'CRITICAL_EXPIRY'
          WHEN DATEDIFF(b.expiry_date, CURRENT_DATE) <= 90 THEN 'NEAR_EXPIRY'
          ELSE 'NORMAL'
        END AS expiry_status,
        CASE
          WHEN inv.quantity_on_hand <= 0 THEN 'OUT_OF_STOCK'
          WHEN inv.quantity_on_hand <= m.reorder_level THEN 'LOW_STOCK'
          ELSE 'ADEQUATE'
        END AS stock_status
      FROM inventory inv
      JOIN medicine m ON inv.medicine_id = m.medicine_id
      JOIN batch b ON inv.batch_id = b.batch_id
      JOIN category c ON m.category_id = c.category_id
      WHERE m.is_active = TRUE
    `;

    const params = [];

    if (search) {
      sql += ' AND (m.name LIKE ? OR m.generic_name LIKE ? OR b.batch_no LIKE ? OR inv.rack_location LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category_id) {
      sql += ' AND m.category_id = ?';
      params.push(category_id);
    }

    if (status === 'low') {
      sql += ' AND inv.quantity_on_hand <= m.reorder_level';
    } else if (status === 'expiring') {
      sql += ' AND DATEDIFF(b.expiry_date, CURRENT_DATE) <= 30';
    }

    sql += ' ORDER BY days_to_expiry ASC, inv.quantity_on_hand ASC';

    const items = await query(sql, params);
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
});

// POST audit stock adjustment (+ / -) with ledger tracking
router.post('/adjust', async (req, res, next) => {
  const conn = await getConnection();
  try {
    const { medicine_id, batch_id, delta, reason } = req.body;

    if (!medicine_id || !batch_id || delta === undefined || delta === 0) {
      return res.status(400).json({ success: false, message: 'medicine_id, batch_id, and non-zero delta are required' });
    }

    await conn.beginTransaction();

    // 1. Fetch current stock
    const [invRows] = await conn.execute(
      'SELECT quantity_on_hand FROM inventory WHERE medicine_id = ? AND batch_id = ? FOR UPDATE',
      [medicine_id, batch_id]
    );

    if (invRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Inventory record not found for this batch' });
    }

    const currentQty = invRows[0].quantity_on_hand;
    const newQty = currentQty + parseInt(delta, 10);

    if (newQty < 0) {
      await conn.rollback();
      return res.status(400).json({ 
        success: false, 
        message: `Adjustment failed: Resulting stock cannot be negative (Current: ${currentQty}, Adjustment: ${delta})` 
      });
    }

    // 2. Update Inventory
    await conn.execute(
      'UPDATE inventory SET quantity_on_hand = ? WHERE medicine_id = ? AND batch_id = ?',
      [newQty, medicine_id, batch_id]
    );

    // 3. Write into Stock Ledger
    const inQty = delta > 0 ? delta : 0;
    const outQty = delta < 0 ? Math.abs(delta) : 0;
    const transType = delta < 0 && reason?.toLowerCase().includes('damage') ? 'Damage' : 'Adjustment';

    await conn.execute(
      `INSERT INTO stock_ledger 
        (medicine_id, batch_id, transaction_type, reference_id, in_qty, out_qty, balance_after)
       VALUES (?, ?, ?, NULL, ?, ?, ?)`,
      [medicine_id, batch_id, transType, inQty, outQty, newQty]
    );

    await conn.commit();
    res.json({
      success: true,
      message: 'Stock adjusted successfully',
      data: {
        medicine_id,
        batch_id,
        previous_quantity: currentQty,
        adjustment: delta,
        new_quantity: newQty,
        reason: reason || 'Audit Adjustment'
      }
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

// GET stock audit ledger for a medicine
router.get('/ledger/:medicineId', async (req, res, next) => {
  try {
    const sql = `
      SELECT 
        l.ledger_id,
        l.medicine_id,
        m.name AS medicine_name,
        l.batch_id,
        b.batch_no,
        l.transaction_date,
        l.transaction_type,
        l.reference_id,
        l.in_qty,
        l.out_qty,
        l.balance_after
      FROM stock_ledger l
      JOIN medicine m ON l.medicine_id = m.medicine_id
      JOIN batch b ON l.batch_id = b.batch_id
      WHERE l.medicine_id = ?
      ORDER BY l.transaction_date DESC, l.ledger_id DESC
    `;
    const ledger = await query(sql, [req.params.medicineId]);
    res.json({ success: true, count: ledger.length, data: ledger });
  } catch (err) {
    next(err);
  }
});

export default router;
