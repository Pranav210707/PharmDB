import express from 'express';
import { query, getConnection } from '../db/connection.js';

const router = express.Router();

// GET all sales invoices
router.get('/', async (req, res, next) => {
  try {
    const { startDate, endDate, limit = 50 } = req.query;
    let sql = `
      SELECT 
        si.invoice_id,
        si.invoice_number,
        si.invoice_date,
        si.subtotal,
        si.discount_amount,
        si.tax_amount,
        si.grand_total,
        si.payment_status,
        si.customer_id,
        COALESCE(c.name, 'Walk-in Customer') AS customer_name,
        c.phone AS customer_phone,
        si.employee_id,
        e.name AS employee_name,
        p.payment_method,
        COUNT(item.sales_item_id) AS total_items
      FROM sales_invoice si
      LEFT JOIN customer c ON si.customer_id = c.customer_id
      LEFT JOIN employee e ON si.employee_id = e.employee_id
      LEFT JOIN payment p ON si.invoice_id = p.invoice_id
      LEFT JOIN sales_item item ON si.invoice_id = item.invoice_id
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      sql += ' AND DATE(si.invoice_date) >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND DATE(si.invoice_date) <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY si.invoice_id ORDER BY si.invoice_date DESC LIMIT ?';
    params.push(parseInt(limit, 10));

    const invoices = await query(sql, params);
    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (err) {
    next(err);
  }
});

// GET single invoice with all details, items, batch info, and payment for printing
router.get('/:id', async (req, res, next) => {
  try {
    const invoiceSql = `
      SELECT 
        si.*,
        COALESCE(c.name, 'Walk-in Customer') AS customer_name,
        c.phone AS customer_phone,
        c.address AS customer_address,
        e.name AS cashier_name,
        doc.name AS doctor_name,
        pmt.payment_method,
        pmt.transaction_ref
      FROM sales_invoice si
      LEFT JOIN customer c ON si.customer_id = c.customer_id
      LEFT JOIN employee e ON si.employee_id = e.employee_id
      LEFT JOIN prescription pr ON si.prescription_id = pr.prescription_id
      LEFT JOIN doctor doc ON pr.doctor_id = doc.doctor_id
      LEFT JOIN payment pmt ON si.invoice_id = pmt.invoice_id
      WHERE si.invoice_id = ?
    `;
    const invoices = await query(invoiceSql, [req.params.id]);

    if (invoices.length === 0) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    const itemsSql = `
      SELECT 
        item.sales_item_id,
        item.medicine_id,
        m.name AS medicine_name,
        m.generic_name,
        m.hsn_code,
        m.gst_rate,
        item.batch_id,
        b.batch_no,
        b.expiry_date,
        item.quantity,
        item.unit_price,
        item.line_total
      FROM sales_item item
      JOIN medicine m ON item.medicine_id = m.medicine_id
      JOIN batch b ON item.batch_id = b.batch_id
      WHERE item.invoice_id = ?
    `;
    const items = await query(itemsSql, [req.params.id]);

    res.json({
      success: true,
      data: {
        ...invoices[0],
        items
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/sales/checkout
 * ACID Transactional POS Checkout:
 * 1. Verifies stock availability
 * 2. Creates sales_invoice
 * 3. Creates sales_item records
 * 4. Deducts inventory.quantity_on_hand
 * 5. Logs each item to stock_ledger
 * 6. Records payment
 * 7. Adds customer loyalty points
 */
router.post('/checkout', async (req, res, next) => {
  const conn = await getConnection();
  try {
    const {
      customer_id = null,
      employee_id = null,
      prescription_id = null,
      subtotal,
      discount_amount = 0,
      tax_amount = 0,
      grand_total,
      payment_method = 'Cash',
      transaction_ref = null,
      items
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required for checkout' });
    }

    if (grand_total == null || grand_total <= 0) {
      return res.status(400).json({ success: false, message: 'Grand total must be greater than zero' });
    }

    await conn.beginTransaction();

    // 1. Generate unique invoice number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const invoiceNumber = `INV-${dateStr}-${randomSuffix}`;

    // 2. Validate stock availability and lock inventory rows
    for (const item of items) {
      const [invRows] = await conn.execute(
        'SELECT quantity_on_hand FROM inventory WHERE batch_id = ? FOR UPDATE',
        [item.batch_id]
      );

      if (invRows.length === 0) {
        await conn.rollback();
        return res.status(400).json({ 
          success: false, 
          message: `Inventory batch #${item.batch_id} not found in stock.` 
        });
      }

      if (invRows[0].quantity_on_hand < item.quantity) {
        await conn.rollback();
        return res.status(400).json({ 
          success: false, 
          message: `Insufficient stock for medicine ID ${item.medicine_id} (Requested: ${item.quantity}, Available: ${invRows[0].quantity_on_hand})` 
        });
      }
    }

    // 3. Insert sales invoice header
    const [invoiceResult] = await conn.execute(
      `INSERT INTO sales_invoice 
        (invoice_number, customer_id, employee_id, prescription_id, subtotal, discount_amount, tax_amount, grand_total, payment_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Paid')`,
      [
        invoiceNumber,
        customer_id || null,
        employee_id || null,
        prescription_id || null,
        subtotal,
        discount_amount,
        tax_amount,
        grand_total
      ]
    );
    const invoiceId = invoiceResult.insertId;

    // 4. Process each sales item
    for (const item of items) {
      // 4a. Insert sales_item
      await conn.execute(
        `INSERT INTO sales_item 
          (invoice_id, medicine_id, batch_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [invoiceId, item.medicine_id, item.batch_id, item.quantity, item.unit_price, item.line_total]
      );

      // 4b. Deduct stock from inventory
      await conn.execute(
        'UPDATE inventory SET quantity_on_hand = quantity_on_hand - ? WHERE batch_id = ?',
        [item.quantity, item.batch_id]
      );

      // 4c. Fetch updated balance for audit ledger
      const [newBalRows] = await conn.execute(
        'SELECT quantity_on_hand FROM inventory WHERE batch_id = ?',
        [item.batch_id]
      );
      const balanceAfter = newBalRows[0].quantity_on_hand;

      // 4d. Write audit trail in stock_ledger
      await conn.execute(
        `INSERT INTO stock_ledger 
          (medicine_id, batch_id, transaction_type, reference_id, in_qty, out_qty, balance_after)
         VALUES (?, ?, 'Sale', ?, 0, ?, ?)`,
        [item.medicine_id, item.batch_id, invoiceId, item.quantity, balanceAfter]
      );
    }

    // 5. Record Payment
    await conn.execute(
      `INSERT INTO payment 
        (invoice_id, customer_id, amount_paid, payment_method, transaction_ref)
       VALUES (?, ?, ?, ?, ?)`,
      [invoiceId, customer_id || null, grand_total, payment_method, transaction_ref || null]
    );

    // 6. Loyalty Points reward (1 point per 100 spent)
    if (customer_id) {
      const pointsEarned = Math.floor(grand_total / 100);
      if (pointsEarned > 0) {
        await conn.execute(
          'UPDATE customer SET loyalty_points = loyalty_points + ? WHERE customer_id = ?',
          [pointsEarned, customer_id]
        );
      }
    }

    await conn.commit();

    res.status(201).json({
      success: true,
      message: 'Sale completed successfully',
      data: {
        invoice_id: invoiceId,
        invoice_number: invoiceNumber,
        grand_total,
        payment_method
      }
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
