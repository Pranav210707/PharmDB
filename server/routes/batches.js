import express from 'express';
import { query, getConnection } from '../db/connection.js';

const router = express.Router();

// GET all batches with medicine details and current inventory
router.get('/', async (req, res, next) => {
  try {
    const { medicine_id } = req.query;
    let sql = `
      SELECT 
        b.batch_id,
        b.medicine_id,
        m.name AS medicine_name,
        m.generic_name,
        m.unit,
        b.supplier_id,
        s.name AS supplier_name,
        b.batch_no,
        b.mfg_date,
        b.expiry_date,
        b.cost_price,
        b.mrp,
        b.selling_price,
        COALESCE(inv.quantity_on_hand, 0) AS quantity_on_hand,
        inv.rack_location,
        DATEDIFF(b.expiry_date, CURRENT_DATE) AS days_to_expiry
      FROM batch b
      JOIN medicine m ON b.medicine_id = m.medicine_id
      LEFT JOIN supplier s ON b.supplier_id = s.supplier_id
      LEFT JOIN inventory inv ON b.batch_id = inv.batch_id
      WHERE m.is_active = TRUE
    `;
    const params = [];

    if (medicine_id) {
      sql += ' AND b.medicine_id = ?';
      params.push(medicine_id);
    }

    sql += ' ORDER BY b.expiry_date ASC';

    const batches = await query(sql, params);
    res.json({ success: true, data: batches });
  } catch (err) {
    next(err);
  }
});

// POST create a new batch and initialize inventory
router.post('/', async (req, res, next) => {
  const conn = await getConnection();
  try {
    const {
      medicine_id,
      supplier_id,
      batch_no,
      mfg_date,
      expiry_date,
      cost_price,
      mrp,
      selling_price,
      initial_quantity = 0,
      rack_location = 'Unassigned'
    } = req.body;

    if (!medicine_id || !batch_no || !expiry_date || mrp == null || cost_price == null) {
      return res.status(400).json({ success: false, message: 'Missing required batch fields' });
    }

    await conn.beginTransaction();

    // 1. Insert Batch
    const [batchResult] = await conn.execute(
      `INSERT INTO batch 
        (medicine_id, supplier_id, batch_no, mfg_date, expiry_date, cost_price, mrp, selling_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        medicine_id,
        supplier_id || null,
        batch_no,
        mfg_date || null,
        expiry_date,
        cost_price,
        mrp,
        selling_price || mrp
      ]
    );
    const batchId = batchResult.insertId;

    // 2. Insert into Inventory (1:1 with Batch)
    await conn.execute(
      `INSERT INTO inventory 
        (medicine_id, batch_id, quantity_on_hand, rack_location)
       VALUES (?, ?, ?, ?)`,
      [medicine_id, batchId, initial_quantity, rack_location]
    );

    // 3. If initial quantity > 0, write to Stock Ledger
    if (initial_quantity > 0) {
      await conn.execute(
        `INSERT INTO stock_ledger 
          (medicine_id, batch_id, transaction_type, reference_id, in_qty, out_qty, balance_after)
         VALUES (?, ?, 'Purchase', NULL, ?, 0, ?)`,
        [medicine_id, batchId, initial_quantity, initial_quantity]
      );
    }

    await conn.commit();
    res.status(201).json({
      success: true,
      batch_id: batchId,
      message: 'Batch and inventory record created successfully'
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
