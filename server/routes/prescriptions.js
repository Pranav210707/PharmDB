import express from 'express';
import { query, getConnection } from '../db/connection.js';

const router = express.Router();

// GET all prescriptions with customer & doctor info
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    let sql = `
      SELECT 
        p.prescription_id,
        p.prescription_date,
        p.diagnosis,
        p.customer_id,
        c.name AS customer_name,
        c.phone AS customer_phone,
        p.doctor_id,
        d.name AS doctor_name,
        d.specialization AS doctor_specialization,
        d.license_no AS doctor_license,
        COUNT(pi.pres_item_id) AS total_items
      FROM prescription p
      JOIN customer c ON p.customer_id = c.customer_id
      JOIN doctor d ON p.doctor_id = d.doctor_id
      LEFT JOIN prescription_item pi ON p.prescription_id = pi.prescription_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (c.name LIKE ? OR d.name LIKE ? OR p.diagnosis LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' GROUP BY p.prescription_id ORDER BY p.prescription_date DESC, p.prescription_id DESC';

    const prescriptions = await query(sql, params);
    res.json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (err) {
    next(err);
  }
});

// GET prescription by ID with detailed items
router.get('/:id', async (req, res, next) => {
  try {
    const sqlHeader = `
      SELECT 
        p.prescription_id,
        p.prescription_date,
        p.diagnosis,
        p.customer_id,
        c.name AS customer_name,
        c.phone AS customer_phone,
        c.dob AS customer_dob,
        c.gender AS customer_gender,
        p.doctor_id,
        d.name AS doctor_name,
        d.specialization AS doctor_specialization,
        d.clinic_address
      FROM prescription p
      JOIN customer c ON p.customer_id = c.customer_id
      JOIN doctor d ON p.doctor_id = d.doctor_id
      WHERE p.prescription_id = ?
    `;
    const headers = await query(sqlHeader, [req.params.id]);

    if (headers.length === 0) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    const sqlItems = `
      SELECT 
        pi.pres_item_id,
        pi.prescription_id,
        pi.medicine_id,
        m.name AS medicine_name,
        m.generic_name,
        m.unit,
        pi.dosage,
        pi.duration_days,
        pi.quantity_prescribed
      FROM prescription_item pi
      JOIN medicine m ON pi.medicine_id = m.medicine_id
      WHERE pi.prescription_id = ?
    `;
    const items = await query(sqlItems, [req.params.id]);

    res.json({
      success: true,
      data: {
        ...headers[0],
        items
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST create prescription with items
router.post('/', async (req, res, next) => {
  const conn = await getConnection();
  try {
    const { customer_id, doctor_id, prescription_date, diagnosis, items } = req.body;

    if (!customer_id || !doctor_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'customer_id, doctor_id, and items are required' });
    }

    await conn.beginTransaction();

    // 1. Insert header
    const [headerResult] = await conn.execute(
      `INSERT INTO prescription 
        (customer_id, doctor_id, prescription_date, diagnosis) 
       VALUES (?, ?, ?, ?)`,
      [customer_id, doctor_id, prescription_date || new Date().toISOString().slice(0, 10), diagnosis || null]
    );
    const prescriptionId = headerResult.insertId;

    // 2. Insert items
    for (const item of items) {
      await conn.execute(
        `INSERT INTO prescription_item 
          (prescription_id, medicine_id, dosage, duration_days, quantity_prescribed)
         VALUES (?, ?, ?, ?, ?)`,
        [prescriptionId, item.medicine_id, item.dosage || '1-0-1', item.duration_days || 5, item.quantity_prescribed || 10]
      );
    }

    await conn.commit();
    res.status(201).json({
      success: true,
      prescription_id: prescriptionId,
      message: 'Prescription created successfully'
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
