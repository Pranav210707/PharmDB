-- ====================================================================
-- PharmDB - Initial Seed Data (Categories, Medicines, Batches, Stock)
-- ====================================================================

USE pharmdb;

-- Categories
INSERT INTO category (name, description, is_active) VALUES
('Antibiotics', 'Broad & narrow spectrum anti-bacterial medications', 1),
('Analgesics & Antipyretics', 'Pain relief and fever reducers', 1),
('Cardiovascular', 'Heart health, hypertension and cholesterol regulators', 1),
('Gastrointestinal', 'Antacids, PPIs, anti-emetic medications', 1),
('Antidiabetic', 'Blood glucose regulation and insulin sensitizers', 1),
('Respiratory', 'Bronchodilators, anti-allergics, cough syrups', 1),
('Vitamins & Supplements', 'Multivitamins, zinc, calcium, iron formulations', 1);

-- Suppliers
INSERT INTO supplier (name, contact_person, phone, email, address, gst_no, is_active) VALUES
('Apex Pharma Distributors', 'Ramesh Kumar', '+91 98450 11223', 'orders@apexpharma.com', 'Plot 45, Peenya Industrial Area, Bengaluru, KA', '29AABCA1234F1Z5', 1),
('MedLife Wholesale Logistics', 'Sunil Shetty', '+91 97410 44556', 'sales@medlifewholesale.in', '7th Cross, Gandhi Nagar, Hyderabad, TG', '36AABCM9876E1Z3', 1),
('Cipla Regional Agency', 'Kavita Menon', '+91 94480 77889', 'agency@cipladealers.com', '12/B Central Avenue, Mumbai, MH', '27AABCC3344D1Z2', 1);

-- Doctors
INSERT INTO doctor (name, specialization, license_no, phone, clinic_address, is_active) VALUES
('Dr. Arvind Joshi, MD', 'General Physician', 'KMC-45902', '+91 98860 12345', 'City Care Clinic, Main Road, Indiranagar', 1),
('Dr. Priya Sharma, MBBS, DNB', 'Cardiologist', 'DMC-88219', '+91 98451 98765', 'Fortis Heart Institute, Bannerghatta Road', 1),
('Dr. Rajesh Verma, MD', 'Pulmonologist', 'MMC-31405', '+91 99002 55667', 'Breathe Well Chest Hospital, Whitefield', 1);

-- Customers
INSERT INTO customer (name, phone, email, address, dob, gender, loyalty_points) VALUES
('Walk-in Customer', '0000000000', 'walkin@store.local', 'Counter Sale', '1990-01-01', 'Other', 0),
('Suresh Raina', '+91 98765 43210', 'suresh.r@gmail.com', 'Flat 402, Green Acres Apt, Koramangala', '1986-11-27', 'Male', 120),
('Ananya Deshmukh', '+91 98123 45678', 'ananya.d@outlook.com', '#18, 4th Main, HSR Layout Sector 2', '1994-05-14', 'Female', 45);

-- Employees
INSERT INTO employee (name, role, phone, email, username, password_hash, is_active) VALUES
('Chief Pharmacist (Admin)', 'Admin', '+91 99887 76655', 'admin@pharmdb.local', 'admin', 'admin123', 1),
('Pooja Nair', 'Pharmacist', '+91 91234 56789', 'pooja@pharmdb.local', 'pooja', 'pharmacist123', 1),
('Rohan Gupta', 'Cashier', '+91 98765 11223', 'rohan@pharmdb.local', 'rohan', 'cashier123', 1);

-- Medicines
INSERT INTO medicine (category_id, name, generic_name, manufacturer, hsn_code, gst_rate, schedule_type, unit, reorder_level, is_active) VALUES
(1, 'Augmentin 625 Duo', 'Amoxicillin 500mg + Clavulanic Acid 125mg', 'GlaxoSmithKline (GSK)', '30041000', 12.00, 'H', 'Strip', 20, 1),
(2, 'Dolo 650', 'Paracetamol 650mg', 'Micro Labs Ltd', '30049060', 12.00, 'OTC', 'Strip', 50, 1),
(4, 'Pantocid 40', 'Pantoprazole Sodium 40mg', 'Sun Pharma Ltd', '30049099', 12.00, 'H', 'Strip', 25, 1),
(3, 'Telma 40', 'Telmisartan 40mg', 'Glenmark Pharmaceuticals', '30049049', 12.00, 'H', 'Strip', 15, 1),
(5, 'Glycomet GP 1', 'Metformin 500mg + Glimepiride 1mg', 'USV Ltd', '30049032', 12.00, 'H', 'Strip', 30, 1),
(6, 'Ascoril D Plus Syrup', 'Dextromethorphan + Chlorpheniramine + Phenylephrine', 'Glenmark Pharmaceuticals', '30049089', 12.00, 'OTC', 'Bottle', 10, 1),
(7, 'Becosules Z Capsules', 'B-Complex with Vitamin C & Zinc', 'Pfizer India Ltd', '30045020', 12.00, 'OTC', 'Strip', 40, 1);

-- Batches
INSERT INTO batch (medicine_id, supplier_id, batch_no, mfg_date, expiry_date, cost_price, mrp, selling_price) VALUES
-- Augmentin
(1, 1, 'AUG-24B01', '2024-02-01', DATE_ADD(CURRENT_DATE, INTERVAL 450 DAY), 145.00, 210.00, 201.60),
-- Dolo 650 Batch 1
(2, 2, 'DL-650A', '2024-01-10', DATE_ADD(CURRENT_DATE, INTERVAL 600 DAY), 22.00, 34.00, 30.60),
-- Dolo 650 Batch 2 (Expiring Soon - 20 days)
(2, 2, 'DL-650B-EXP', '2023-05-01', DATE_ADD(CURRENT_DATE, INTERVAL 20 DAY), 20.00, 32.00, 28.00),
-- Pantocid 40
(3, 1, 'PNT-9901', '2024-03-01', DATE_ADD(CURRENT_DATE, INTERVAL 380 DAY), 110.00, 165.00, 155.00),
-- Telma 40 (Low Stock)
(4, 3, 'TLM-8821', '2024-01-15', DATE_ADD(CURRENT_DATE, INTERVAL 520 DAY), 130.00, 198.00, 185.00),
-- Glycomet GP 1
(5, 2, 'GLY-7731', '2024-02-10', DATE_ADD(CURRENT_DATE, INTERVAL 400 DAY), 85.00, 125.00, 118.00),
-- Ascoril D Plus
(6, 3, 'ASC-5510', '2024-04-01', DATE_ADD(CURRENT_DATE, INTERVAL 300 DAY), 92.00, 138.00, 130.00),
-- Becosules Z
(7, 1, 'BCS-1029', '2024-01-01', DATE_ADD(CURRENT_DATE, INTERVAL 700 DAY), 38.00, 56.00, 52.00);

-- Inventory (1:1 with Batch)
INSERT INTO inventory (medicine_id, batch_id, quantity_on_hand, rack_location) VALUES
(1, 1, 45, 'Rack A-01'),  -- Augmentin
(2, 2, 120, 'Rack B-03'), -- Dolo 650 Batch 1
(2, 3, 18, 'Rack B-04'),  -- Dolo 650 Expiring Batch
(3, 4, 35, 'Rack C-02'),  -- Pantocid 40
(4, 5, 8, 'Rack D-01'),   -- Telma 40 (Below Reorder Level 15)
(5, 6, 60, 'Rack E-05'),  -- Glycomet GP 1
(6, 7, 25, 'Rack F-02'),  -- Ascoril D
(7, 8, 90, 'Rack G-01');  -- Becosules Z

-- Initial Stock Ledger Entries (Initial Stock-In)
INSERT INTO stock_ledger (medicine_id, batch_id, transaction_type, reference_id, in_qty, out_qty, balance_after) VALUES
(1, 1, 'Purchase', 1, 45, 0, 45),
(2, 2, 'Purchase', 2, 120, 0, 120),
(2, 3, 'Purchase', 3, 18, 0, 18),
(3, 4, 'Purchase', 4, 35, 0, 35),
(4, 5, 'Purchase', 5, 8, 0, 8),
(5, 6, 'Purchase', 6, 60, 0, 60),
(6, 7, 'Purchase', 7, 25, 0, 25),
(7, 8, 'Purchase', 8, 90, 0, 90);

-- Sample Prescription
INSERT INTO prescription (customer_id, doctor_id, prescription_date, diagnosis) VALUES
(2, 1, CURRENT_DATE, 'Acute Upper Respiratory Tract Infection with Fever');

INSERT INTO prescription_item (prescription_id, medicine_id, dosage, duration_days, quantity_prescribed) VALUES
(1, 1, '1-0-1 (After Food)', 5, 10),
(1, 2, '1-0-1 (SOS Fever)', 3, 6);
