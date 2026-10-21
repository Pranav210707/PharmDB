import express from 'express';
import { query, getConnection } from '../db/connection.js';

const router = express.Router();

// GET all purchase orders grouped or flat
router.get('/', async (req, res, next) => {
  try {
    const { status, supplier_id } = req.query;
    let sql = `
      SELECT 
        po.purchase_id,
        po.po_number,
        po.order_date,
        po.status,
        po.supplier_id,
        s.name AS supplier_name,
        po.employee_id,
        e.name AS employee_name,
        po.medicine_id,
        m.name AS medicine_name,
        m.unit,
        po.batch_no,
        po.expiry_date,
        po.quantity,
        po.cost_price,
        po.total_cost
      FROM purchase_order po
      JOIN supplier s ON po.supplier_id = s.supplier_id
      JOIN medicine m ON po.medicine_id = m.medicine_id
      LEFT JOIN employee e ON po.employee_id = e.employee_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND po.status = ?';
      params.push(status);
    }
    if (supplier_id) {
      sql += ' AND po.supplier_id = ?';
      params.push(supplier_id);
    }

    sql += ' ORDER BY po.order_date DESC, po.purchase_id DESC';

    const orders = await query(sql, params);
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

// POST create purchase order (can contain 1 or multiple items with the same po_number)
router.post('/', async (req, res, next) => {
  const conn = await getConnection();
  try {
    const { supplier_id, employee_id, order_date, items, po_number } = req.body;

    if (!supplier_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Supplier ID and at least one item are required' });
    }

    // Auto-generate PO Number if not supplied
    const generatedPo = po_number || `PO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const effectiveOrderDate = order_date || new Date().toISOString().slice(0, 10);

    await conn.beginTransaction();

    const createdIds = [];
    for (const item of items) {
      const totalCost = (item.quantity * item.cost_price).toFixed(2);
      const [result] = await conn.execute(
        `INSERT INTO purchase_order 
          (po_number, supplier_id, employee_id, medicine_id, batch_no, expiry_date, quantity, cost_price, total_cost, order_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [
          generatedPo,
          supplier_id,
          employee_id || null,
          item.medicine_id,
          item.batch_no || `B-${Date.now()}`,
          item.expiry_date,
          item.quantity,
          item.cost_price,
          totalCost,
          effectiveOrderDate
        ]
      );
      createdIds.push(result.insertId);
    }

    await conn.commit();
    res.status(201).json({
      success: true,
      po_number: generatedPo,
      purchase_ids: createdIds,
      message: `Created purchase order ${generatedPo} with ${items.length} item(s)`
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

// POST receive stock for a purchase order (credits inventory and creates batch)
router.post('/:id/receive', async (req, res, next) => {
  const conn = await getConnection();
  try {
    const purchaseId = req.params.id;
    const { rack_location = 'Main Rack', mrp, selling_price } = req.body;

    await conn.beginTransaction();

    // 1. Fetch the PO row
    const [poRows] = await conn.execute(
      'SELECT * FROM purchase_order WHERE purchase_id = ? FOR UPDATE',
      [purchaseId]
    );

    if (poRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Purchase order record not found' });
    }

    const po = poRows[0];
    if (po.status === 'Received') {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'This purchase order has already been marked as Received' });
    }

    // 2. Check if batch exists; if not, create batch
    let batchId;
    const [existingBatches] = await conn.execute(
      'SELECT batch_id FROM batch WHERE medicine_id = ? AND batch_no = ?',
      [po.medicine_id, po.batch_no]
    );

    const calculatedMrp = mrp || (po.cost_price * 1.35).toFixed(2);
    const calculatedSp = selling_price || calculatedMrp;

    if (existingBatches.length > 0) {
      batchId = existingBatches[0].batch_id;
    } else {
      const [newBatch] = await conn.execute(
        `INSERT INTO batch 
          (medicine_id, supplier_id, batch_no, mfg_date, expiry_date, cost_price, mrp, selling_price)
         VALUES (?, ?, ?, CURRENT_DATE, ?, ?, ?, ?)`,
        [po.medicine_id, po.supplier_id, po.batch_no, po.expiry_date, po.cost_price, calculatedMrp, calculatedSp]
      );
      batchId = newBatch.insertId;
    }

    // 3. Update or Insert 1:1 inventory record
    const [existingInv] = await conn.execute(
      'SELECT inventory_id, quantity_on_hand FROM inventory WHERE batch_id = ? FOR UPDATE',
      [batchId]
    );

    let newBalance = po.quantity;
    if (existingInv.length > 0) {
      newBalance = existingInv[0].quantity_on_hand + po.quantity;
      await conn.execute(
        'UPDATE inventory SET quantity_on_hand = ? WHERE batch_id = ?',
        [newBalance, batchId]
      );
    } else {
      await conn.execute(
        'INSERT INTO inventory (medicine_id, batch_id, quantity_on_hand, rack_location) VALUES (?, ?, ?, ?)',
        [po.medicine_id, batchId, po.quantity, rack_location]
      );
    }

    // 4. Record in Stock Ledger
    await conn.execute(
      `INSERT INTO stock_ledger 
        (medicine_id, batch_id, transaction_type, reference_id, in_qty, out_qty, balance_after)
       VALUES (?, ?, 'Purchase', ?, ?, 0, ?)`,
      [po.medicine_id, batchId, purchaseId, po.quantity, newBalance]
    );

    // 5. Update PO status
    await conn.execute(
      "UPDATE purchase_order SET status = 'Received' WHERE purchase_id = ?",
      [purchaseId]
    );

    await conn.commit();
    res.json({
      success: true,
      message: `Stock received successfully! Added ${po.quantity} units to inventory.`,
      batch_id: batchId,
      new_balance: newBalance
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
