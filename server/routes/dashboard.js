import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all dashboard statistics, KPIs, charts, and operational alerts
router.get('/stats', async (req, res, next) => {
  try {
    // 1. Today's Sales & Order Count
    const todaySalesRows = await query(`
      SELECT 
        COALESCE(SUM(grand_total), 0) AS today_sales,
        COUNT(*) AS today_orders
      FROM sales_invoice
      WHERE DATE(invoice_date) = CURRENT_DATE
    `);

    // 2. Low Stock Count
    const lowStockRows = await query(`
      SELECT COUNT(*) AS low_stock_count
      FROM inventory inv
      JOIN medicine m ON inv.medicine_id = m.medicine_id
      WHERE inv.quantity_on_hand <= m.reorder_level AND m.is_active = TRUE
    `);

    // 3. Expiring in 30 Days Count
    const expiringRows = await query(`
      SELECT COUNT(*) AS expiring_count
      FROM batch b
      JOIN inventory inv ON b.batch_id = inv.batch_id
      WHERE DATEDIFF(b.expiry_date, CURRENT_DATE) BETWEEN 0 AND 30
        AND inv.quantity_on_hand > 0
    `);

    // 4. Sales Trend (Last 7 Days)
    const salesTrendRows = await query(`
      SELECT 
        DATE_FORMAT(d.dt, '%a') AS day_name,
        DATE(d.dt) AS date,
        COALESCE(SUM(si.grand_total), 0) AS total_sales,
        COUNT(si.invoice_id) AS orders
      FROM (
        SELECT CURRENT_DATE - INTERVAL 6 DAY AS dt UNION ALL
        SELECT CURRENT_DATE - INTERVAL 5 DAY UNION ALL
        SELECT CURRENT_DATE - INTERVAL 4 DAY UNION ALL
        SELECT CURRENT_DATE - INTERVAL 3 DAY UNION ALL
        SELECT CURRENT_DATE - INTERVAL 2 DAY UNION ALL
        SELECT CURRENT_DATE - INTERVAL 1 DAY UNION ALL
        SELECT CURRENT_DATE
      ) d
      LEFT JOIN sales_invoice si ON DATE(si.invoice_date) = d.dt
      GROUP BY d.dt
      ORDER BY d.dt ASC
    `);

    // 5. Sales by Category
    const categorySalesRows = await query(`
      SELECT 
        c.name AS category_name,
        COALESCE(SUM(item.line_total), 0) AS total_revenue
      FROM category c
      JOIN medicine m ON c.category_id = m.category_id
      JOIN sales_item item ON m.medicine_id = item.medicine_id
      GROUP BY c.category_id
      ORDER BY total_revenue DESC
      LIMIT 6
    `);

    // 6. Recent Sales (Last 5)
    const recentSales = await query(`
      SELECT 
        si.invoice_id,
        si.invoice_number,
        si.invoice_date,
        si.grand_total,
        COALESCE(c.name, 'Walk-in') AS customer_name,
        pmt.payment_method
      FROM sales_invoice si
      LEFT JOIN customer c ON si.customer_id = c.customer_id
      LEFT JOIN payment pmt ON si.invoice_id = pmt.invoice_id
      ORDER BY si.invoice_date DESC
      LIMIT 5
    `);

    // 7. Critical Expiry List
    const criticalExpiry = await query(`
      SELECT 
        b.batch_id,
        b.batch_no,
        m.name AS medicine_name,
        b.expiry_date,
        DATEDIFF(b.expiry_date, CURRENT_DATE) AS days_left,
        inv.quantity_on_hand,
        inv.rack_location
      FROM batch b
      JOIN medicine m ON b.medicine_id = m.medicine_id
      JOIN inventory inv ON b.batch_id = inv.batch_id
      WHERE DATEDIFF(b.expiry_date, CURRENT_DATE) BETWEEN 0 AND 30
        AND inv.quantity_on_hand > 0
      ORDER BY b.expiry_date ASC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        kpis: {
          todaySales: parseFloat(todaySalesRows[0].today_sales || 0),
          totalOrdersToday: parseInt(todaySalesRows[0].today_orders || 0, 10),
          lowStockCount: parseInt(lowStockRows[0].low_stock_count || 0, 10),
          expiring30DaysCount: parseInt(expiringRows[0].expiring_count || 0, 10)
        },
        salesTrend: salesTrendRows,
        categorySales: categorySalesRows,
        recentSales,
        criticalExpiry
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
