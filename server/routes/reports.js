import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET Sales Summary Report
router.get('/sales', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let filterClause = '';
    const params = [];

    if (startDate && endDate) {
      filterClause = 'WHERE DATE(si.invoice_date) BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    // Payment mode totals
    const paymentBreakdown = await query(`
      SELECT 
        COALESCE(p.payment_method, 'Cash') AS method,
        COUNT(si.invoice_id) AS transactions,
        COALESCE(SUM(si.grand_total), 0) AS total_amount
      FROM sales_invoice si
      LEFT JOIN payment p ON si.invoice_id = p.invoice_id
      ${filterClause}
      GROUP BY p.payment_method
    `, params);

    // Overall metrics
    const overall = await query(`
      SELECT 
        COUNT(*) AS total_invoices,
        COALESCE(SUM(subtotal), 0) AS gross_sales,
        COALESCE(SUM(discount_amount), 0) AS total_discount,
        COALESCE(SUM(tax_amount), 0) AS total_tax,
        COALESCE(SUM(grand_total), 0) AS net_revenue
      FROM sales_invoice si
      ${filterClause}
    `, params);

    res.json({
      success: true,
      data: {
        summary: overall[0],
        paymentBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET GST / Tax Register (GSTR-1 compliant)
router.get('/gst', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let filterClause = '';
    const params = [];

    if (startDate && endDate) {
      filterClause = 'WHERE DATE(si.invoice_date) BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    const gstRows = await query(`
      SELECT 
        si.invoice_number,
        si.invoice_date,
        COALESCE(c.name, 'Walk-in') AS customer_name,
        COALESCE(c.phone, '-') AS customer_phone,
        si.subtotal AS taxable_value,
        ROUND(si.tax_amount / 2, 2) AS cgst_amount,
        ROUND(si.tax_amount / 2, 2) AS sgst_amount,
        si.tax_amount AS total_gst,
        si.grand_total
      FROM sales_invoice si
      LEFT JOIN customer c ON si.customer_id = c.customer_id
      ${filterClause}
      ORDER BY si.invoice_date DESC
    `, params);

    const totals = await query(`
      SELECT 
        COALESCE(SUM(subtotal), 0) AS total_taxable,
        COALESCE(SUM(tax_amount / 2), 0) AS total_cgst,
        COALESCE(SUM(tax_amount / 2), 0) AS total_sgst,
        COALESCE(SUM(tax_amount), 0) AS grand_total_gst,
        COALESCE(SUM(grand_total), 0) AS grand_total
      FROM sales_invoice si
      ${filterClause}
    `, params);

    res.json({
      success: true,
      data: {
        totals: totals[0],
        register: gstRows
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET Profit & Loss Analysis (Revenue vs Cost of Goods Sold)
router.get('/profit-loss', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let filterClause = '';
    const params = [];

    if (startDate && endDate) {
      filterClause = 'WHERE DATE(si.invoice_date) BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    const pnlRows = await query(`
      SELECT 
        m.name AS medicine_name,
        c.name AS category_name,
        SUM(item.quantity) AS units_sold,
        SUM(item.line_total) AS total_revenue,
        SUM(item.quantity * b.cost_price) AS total_cogs,
        SUM(item.line_total) - SUM(item.quantity * b.cost_price) AS gross_profit,
        ROUND(((SUM(item.line_total) - SUM(item.quantity * b.cost_price)) / NULLIF(SUM(item.line_total), 0)) * 100, 2) AS margin_percentage
      FROM sales_item item
      JOIN sales_invoice si ON item.invoice_id = si.invoice_id
      JOIN medicine m ON item.medicine_id = m.medicine_id
      JOIN batch b ON item.batch_id = b.batch_id
      JOIN category c ON m.category_id = c.category_id
      ${filterClause}
      GROUP BY m.medicine_id, b.batch_id
      ORDER BY gross_profit DESC
    `, params);

    const overallTotals = await query(`
      SELECT 
        COALESCE(SUM(item.line_total), 0) AS total_revenue,
        COALESCE(SUM(item.quantity * b.cost_price), 0) AS total_cogs,
        COALESCE(SUM(item.line_total) - SUM(item.quantity * b.cost_price), 0) AS gross_profit
      FROM sales_item item
      JOIN sales_invoice si ON item.invoice_id = si.invoice_id
      JOIN batch b ON item.batch_id = b.batch_id
      ${filterClause}
    `, params);

    const rev = parseFloat(overallTotals[0].total_revenue || 0);
    const profit = parseFloat(overallTotals[0].gross_profit || 0);
    const overallMargin = rev > 0 ? ((profit / rev) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      data: {
        summary: {
          ...overallTotals[0],
          margin_percentage: overallMargin
        },
        items: pnlRows
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
