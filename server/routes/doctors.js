import express from 'express';
import { query } from '../db/connection.js';

const router = express.Router();

// GET all doctors
router.get('/', async (req, res, next) => {
  try {
    const doctors = await query(
      'SELECT * FROM doctor WHERE is_active = TRUE ORDER BY name ASC'
    );
    res.json({ success: true, data: doctors });
  } catch (err) {
    next(err);
  }
});

// GET doctor by ID
router.get('/:id', async (req, res, next) => {
  try {
    const doctors = await query('SELECT * FROM doctor WHERE doctor_id = ?', [req.params.id]);
    if (doctors.length === 0) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.json({ success: true, data: doctors[0] });
  } catch (err) {
    next(err);
  }
});

// POST create doctor
router.post('/', async (req, res, next) => {
  try {
    const { name, specialization, phone } = req.body;
    const license_no = req.body.license_no || req.body.regNo || null;
    const clinic_address = req.body.clinic_address || req.body.clinicHospital || null;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Doctor name is required' });
    }
    const result = await query(
      'INSERT INTO doctor (name, specialization, license_no, phone, clinic_address, is_active) VALUES (?, ?, ?, ?, ?, TRUE)',
      [name, specialization || 'General Physician', license_no, phone || '', clinic_address]
    );

    const newDoctor = {
      doctor_id: result.insertId,
      name,
      specialization: specialization || 'General Physician',
      license_no: license_no || '',
      clinic_address: clinic_address || '',
      phone: phone || '',
      is_active: true
    };

    res.status(201).json({ 
      success: true, 
      doctor_id: result.insertId, 
      data: newDoctor, 
      message: 'Doctor created successfully' 
    });
  } catch (err) {
    next(err);
  }
});

// PUT update doctor
router.put('/:id', async (req, res, next) => {
  try {
    const { name, specialization, phone, is_active } = req.body;
    const license_no = req.body.license_no || req.body.regNo;
    const clinic_address = req.body.clinic_address || req.body.clinicHospital;

    await query(
      `UPDATE doctor SET 
        name = COALESCE(?, name),
        specialization = COALESCE(?, specialization),
        license_no = COALESCE(?, license_no),
        phone = COALESCE(?, phone),
        clinic_address = COALESCE(?, clinic_address),
        is_active = COALESCE(?, is_active)
       WHERE doctor_id = ?`,
      [name, specialization, license_no, phone, clinic_address, is_active, req.params.id]
    );
    res.json({ success: true, message: 'Doctor updated successfully' });
  } catch (err) {
    next(err);
  }
});

// DELETE doctor (soft delete)
router.delete('/:id', async (req, res, next) => {
  try {
    await query('UPDATE doctor SET is_active = FALSE WHERE doctor_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Doctor deactivated successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
