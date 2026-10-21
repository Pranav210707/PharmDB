-- ============================================================================
-- PharmDB - Medical Store & Pharmacy Management ERP
-- Dialect: MySQL 8.0+ (100% Compatible with MySQL Workbench)
-- Description: Complete Relational Schema, Triggers, Stored Procedures,
--              Stored Functions, Views & Baseline Seed Data.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- STEP 1: DATABASE INITIALIZATION
-- ----------------------------------------------------------------------------
DROP DATABASE IF EXISTS pharmdb;
CREATE DATABASE pharmdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pharmdb;

-- Disable foreign key checks temporarily for clean setup
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- STEP 2: TABLE DEFINITIONS & CONSTRAINTS
-- ----------------------------------------------------------------------------

-- 1. Category Table
CREATE TABLE category (
    category_id     INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_category_name UNIQUE (name)
) ENGINE = InnoDB COMMENT = 'Therapeutic and drug classification categories';

-- 2. Medicine Table
CREATE TABLE medicine (
    medicine_id     INT AUTO_INCREMENT PRIMARY KEY,
    category_id     INT NOT NULL,
    name            VARCHAR(150) NOT NULL,
    generic_name    VARCHAR(255) NOT NULL,
    manufacturer    VARCHAR(150) NOT NULL,
    hsn_code        VARCHAR(20),
    gst_rate        DECIMAL(5, 2) NOT NULL DEFAULT 12.00,
    schedule_type   VARCHAR(20) NOT NULL DEFAULT 'OTC',
    unit            VARCHAR(50) NOT NULL,
    reorder_level   INT NOT NULL DEFAULT 20,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_medicine_category FOREIGN KEY (category_id) REFERENCES category(category_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_medicine_gst_rate CHECK (gst_rate >= 0),
    CONSTRAINT chk_medicine_schedule CHECK (schedule_type IN ('OTC', 'H', 'H1', 'G', 'X', 'General')),
    CONSTRAINT chk_medicine_reorder CHECK (reorder_level >= 0)
) ENGINE = InnoDB COMMENT = 'Core pharmaceutical catalog and master configurations';

-- 3. Supplier Table
CREATE TABLE supplier (
    supplier_id     INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    contact_person  VARCHAR(100),
    phone           VARCHAR(25) NOT NULL,
    email           VARCHAR(100),
    address         TEXT,
    gst_no          VARCHAR(25),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_supplier_gst UNIQUE (gst_no)
) ENGINE = InnoDB COMMENT = 'Pharmaceutical manufacturers, distributors, and wholesale vendors';

-- 4. Doctor Table
CREATE TABLE doctor (
    doctor_id       INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    specialization  VARCHAR(100),
    license_no      VARCHAR(50),
    phone           VARCHAR(25),
    clinic_address  TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_doctor_license UNIQUE (license_no)
) ENGINE = InnoDB COMMENT = 'Registered medical practitioners issuing prescriptions';

-- 5. Customer Table
CREATE TABLE customer (
    customer_id     INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    phone           VARCHAR(25) NOT NULL,
    email           VARCHAR(100),
    address         TEXT,
    dob             DATE,
    gender          VARCHAR(20),
    loyalty_points  INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_customer_phone UNIQUE (phone),
    CONSTRAINT chk_customer_gender CHECK (gender IN ('Male', 'Female', 'Other', 'Unspecified')),
    CONSTRAINT chk_customer_points CHECK (loyalty_points >= 0)
) ENGINE = InnoDB COMMENT = 'Registered patients and retail store customers';

-- 6. Employee Table
CREATE TABLE employee (
    employee_id     INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    role            VARCHAR(50) NOT NULL,
    phone           VARCHAR(25),
    email           VARCHAR(100),
    username        VARCHAR(50) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_employee_username UNIQUE (username),
    CONSTRAINT chk_employee_role CHECK (role IN ('Admin', 'Pharmacist', 'Cashier', 'Store Manager', 'Manager'))
) ENGINE = InnoDB COMMENT = 'Pharmacy staff, pharmacists, billing cashiers, and administrators';

-- 7. Batch Table
CREATE TABLE batch (
    batch_id        INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id     INT NOT NULL,
    supplier_id     INT,
    batch_no        VARCHAR(50) NOT NULL,
    mfg_date        DATE,
    expiry_date     DATE NOT NULL,
    cost_price      DECIMAL(12, 2) NOT NULL,
    mrp             DECIMAL(12, 2) NOT NULL,
    selling_price   DECIMAL(12, 2) NOT NULL,
    CONSTRAINT fk_batch_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_batch_supplier FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT uq_batch_med_no UNIQUE (medicine_id, batch_no),
    CONSTRAINT chk_batch_prices CHECK (cost_price >= 0 AND mrp >= 0 AND selling_price >= 0),
    CONSTRAINT chk_batch_dates CHECK (mfg_date IS NULL OR expiry_date >= mfg_date)
) ENGINE = InnoDB COMMENT = 'Individual manufactured batches of medicine with expiry dates and pricing';

-- 8. Purchase Order (Combined Header & Item Table)
CREATE TABLE purchase_order (
    purchase_id     INT AUTO_INCREMENT PRIMARY KEY,
    po_number       VARCHAR(50) NOT NULL,
    supplier_id     INT NOT NULL,
    employee_id     INT NOT NULL,
    medicine_id     INT NOT NULL,
    batch_no        VARCHAR(50),
    expiry_date     DATE,
    quantity        INT NOT NULL,
    cost_price      DECIMAL(12, 2) NOT NULL,
    total_cost      DECIMAL(14, 2) NOT NULL,
    order_date      DATE NOT NULL DEFAULT (CURRENT_DATE),
    status          VARCHAR(20) NOT NULL DEFAULT 'Pending',
    CONSTRAINT fk_po_supplier FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_po_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_po_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_po_quantity CHECK (quantity > 0),
    CONSTRAINT chk_po_cost CHECK (cost_price >= 0 AND total_cost >= 0),
    CONSTRAINT chk_po_status CHECK (status IN ('Pending', 'Received', 'Cancelled'))
) ENGINE = InnoDB COMMENT = 'Combined PO header and line-item table for procuring stock from suppliers';

-- 9. Inventory Table (Current Stock State - 1:1 with Batch)
CREATE TABLE inventory (
    inventory_id        INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id         INT NOT NULL,
    batch_id            INT NOT NULL,
    quantity_on_hand    INT NOT NULL DEFAULT 0,
    rack_location       VARCHAR(50),
    last_updated        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inventory_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_inventory_batch FOREIGN KEY (batch_id) REFERENCES batch(batch_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_inventory_batch UNIQUE (batch_id), -- Enforces 1:1 Batch to Inventory relationship
    CONSTRAINT chk_inventory_qty CHECK (quantity_on_hand >= 0)
) ENGINE = InnoDB COMMENT = 'Current real-time stock levels per batch and physical rack locations';

-- 10. Stock Ledger Table (Audit History)
CREATE TABLE stock_ledger (
    ledger_id           INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id         INT NOT NULL,
    batch_id            INT NOT NULL,
    transaction_date    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    transaction_type    VARCHAR(20) NOT NULL,
    reference_id        INT,
    in_qty              INT NOT NULL DEFAULT 0,
    out_qty             INT NOT NULL DEFAULT 0,
    balance_after       INT NOT NULL,
    CONSTRAINT fk_ledger_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_ledger_batch FOREIGN KEY (batch_id) REFERENCES batch(batch_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_ledger_type CHECK (transaction_type IN ('Sale', 'Purchase', 'Return', 'Damage', 'Adjustment')),
    CONSTRAINT chk_ledger_quantities CHECK (in_qty >= 0 AND out_qty >= 0 AND balance_after >= 0)
) ENGINE = InnoDB COMMENT = 'Double-entry stock audit trail recording every inventory movement and progression';

-- 11. Prescription Header
CREATE TABLE prescription (
    prescription_id     INT AUTO_INCREMENT PRIMARY KEY,
    customer_id         INT NOT NULL,
    doctor_id           INT NOT NULL,
    prescription_date   DATE NOT NULL DEFAULT (CURRENT_DATE),
    diagnosis           TEXT,
    CONSTRAINT fk_prescription_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_prescription_doctor FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE = InnoDB COMMENT = 'Doctor prescriptions issued to registered patients';

-- 12. Prescription Item Details
CREATE TABLE prescription_item (
    pres_item_id        INT AUTO_INCREMENT PRIMARY KEY,
    prescription_id     INT NOT NULL,
    medicine_id         INT NOT NULL,
    dosage              VARCHAR(50) NOT NULL,
    duration_days       INT NOT NULL DEFAULT 5,
    quantity_prescribed INT NOT NULL,
    CONSTRAINT fk_pres_item_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(prescription_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_pres_item_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_pres_item_days CHECK (duration_days > 0),
    CONSTRAINT chk_pres_item_qty CHECK (quantity_prescribed > 0)
) ENGINE = InnoDB COMMENT = 'Prescribed line items with dosage frequency and duration';

-- 13. Sales Invoice Header
CREATE TABLE sales_invoice (
    invoice_id          INT AUTO_INCREMENT PRIMARY KEY,
    invoice_number      VARCHAR(50) NOT NULL UNIQUE,
    customer_id         INT, -- Nullable for Walk-in retail customers
    employee_id         INT NOT NULL,
    prescription_id     INT, -- Nullable (1:0..1 Relationship with Prescription)
    invoice_date        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    subtotal            DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    discount_amount     DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    tax_amount          DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    grand_total         DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    payment_status      VARCHAR(20) NOT NULL DEFAULT 'Paid',
    CONSTRAINT fk_invoice_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_invoice_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_invoice_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(prescription_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_invoice_amounts CHECK (subtotal >= 0 AND discount_amount >= 0 AND tax_amount >= 0 AND grand_total >= 0),
    CONSTRAINT chk_invoice_pay_status CHECK (payment_status IN ('Paid', 'Partial', 'Unpaid'))
) ENGINE = InnoDB COMMENT = 'Point-of-sale customer billing transactions';

-- 14. Sales Item Details
CREATE TABLE sales_item (
    sales_item_id   INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id      INT NOT NULL,
    medicine_id     INT NOT NULL,
    batch_id        INT NOT NULL, -- CRITICAL: identifies exact batch dispensed
    quantity        INT NOT NULL,
    unit_price      DECIMAL(12, 2) NOT NULL,
    line_total      DECIMAL(12, 2) NOT NULL,
    CONSTRAINT fk_sales_item_invoice FOREIGN KEY (invoice_id) REFERENCES sales_invoice(invoice_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_sales_item_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_sales_item_batch FOREIGN KEY (batch_id) REFERENCES batch(batch_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_sales_item_qty CHECK (quantity > 0),
    CONSTRAINT chk_sales_item_price CHECK (unit_price >= 0 AND line_total >= 0)
) ENGINE = InnoDB COMMENT = 'Billed items with exact batch attribution and pricing';

-- 15. Payment Table
CREATE TABLE payment (
    payment_id      INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id      INT NOT NULL,
    customer_id     INT, -- Nullable for Walk-in customer
    payment_date    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    amount_paid     DECIMAL(12, 2) NOT NULL,
    payment_method  VARCHAR(20) NOT NULL,
    transaction_ref VARCHAR(100),
    CONSTRAINT fk_payment_invoice FOREIGN KEY (invoice_id) REFERENCES sales_invoice(invoice_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_payment_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_payment_amount CHECK (amount_paid >= 0),
    CONSTRAINT chk_payment_method CHECK (payment_method IN ('Cash', 'UPI', 'Card', 'Net Banking', 'Cheque'))
) ENGINE = InnoDB COMMENT = 'Payment receipts linked to invoices and customer transactions';

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Performance Indexes
CREATE INDEX idx_med_category ON medicine(category_id);
CREATE INDEX idx_med_generic ON medicine(generic_name);
CREATE INDEX idx_batch_medicine ON batch(medicine_id);
CREATE INDEX idx_batch_expiry ON batch(expiry_date);
CREATE INDEX idx_inv_medicine ON inventory(medicine_id);
CREATE INDEX idx_inv_qty ON inventory(quantity_on_hand);
CREATE INDEX idx_po_number ON purchase_order(po_number);
CREATE INDEX idx_ledger_med_batch ON stock_ledger(medicine_id, batch_id);
CREATE INDEX idx_invoice_cust ON sales_invoice(customer_id);
CREATE INDEX idx_sales_item_inv ON sales_item(invoice_id);
CREATE INDEX idx_sales_item_batch ON sales_item(batch_id);

-- ----------------------------------------------------------------------------
-- STEP 3: ANALYTICAL & COMPLIANCE VIEWS
-- ----------------------------------------------------------------------------

-- 1. View: vw_current_stock
CREATE OR REPLACE VIEW vw_current_stock AS
SELECT 
    m.medicine_id,
    m.name AS medicine_name,
    m.generic_name,
    c.name AS category_name,
    m.unit,
    m.reorder_level,
    b.batch_id,
    b.batch_no,
    b.mfg_date,
    b.expiry_date,
    DATEDIFF(b.expiry_date, CURDATE()) AS days_to_expiry,
    CASE 
        WHEN b.expiry_date < CURDATE() THEN 'EXPIRED'
        WHEN b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'CRITICAL_30_DAYS'
        WHEN b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY) THEN 'WARNING_90_DAYS'
        ELSE 'OPTIMAL'
    END AS expiry_status,
    b.cost_price,
    b.mrp,
    b.selling_price,
    i.inventory_id,
    i.quantity_on_hand,
    i.rack_location,
    i.last_updated,
    CASE 
        WHEN i.quantity_on_hand = 0 THEN 'OUT_OF_STOCK'
        WHEN i.quantity_on_hand <= m.reorder_level THEN 'LOW_STOCK'
        ELSE 'ADEQUATE'
    END AS stock_status,
    ROUND(i.quantity_on_hand * b.cost_price, 2) AS total_inventory_cost,
    ROUND(i.quantity_on_hand * b.selling_price, 2) AS total_inventory_value
FROM medicine m
JOIN category c ON m.category_id = c.category_id
JOIN batch b ON m.medicine_id = b.medicine_id
JOIN inventory i ON b.batch_id = i.batch_id
WHERE m.is_active = TRUE;

-- 2. View: vw_low_stock_alerts
CREATE OR REPLACE VIEW vw_low_stock_alerts AS
SELECT 
    m.medicine_id,
    m.name AS medicine_name,
    m.generic_name,
    c.name AS category_name,
    m.unit,
    m.reorder_level,
    IFNULL(SUM(i.quantity_on_hand), 0) AS total_stock_on_hand,
    (m.reorder_level - IFNULL(SUM(i.quantity_on_hand), 0)) AS reorder_deficit,
    m.schedule_type,
    IFNULL(MAX(i.rack_location), 'Not Assigned') AS primary_rack
FROM medicine m
JOIN category c ON m.category_id = c.category_id
LEFT JOIN batch b ON m.medicine_id = b.medicine_id
LEFT JOIN inventory i ON b.batch_id = i.batch_id
WHERE m.is_active = TRUE
GROUP BY 
    m.medicine_id, 
    m.name, 
    m.generic_name, 
    c.name, 
    m.unit, 
    m.reorder_level, 
    m.schedule_type
HAVING total_stock_on_hand <= m.reorder_level;

-- 3. View: vw_expiring_medicines
CREATE OR REPLACE VIEW vw_expiring_medicines AS
SELECT 
    b.batch_id,
    m.medicine_id,
    m.name AS medicine_name,
    c.name AS category_name,
    b.batch_no,
    b.expiry_date,
    DATEDIFF(b.expiry_date, CURDATE()) AS days_remaining,
    i.quantity_on_hand,
    b.cost_price,
    ROUND(i.quantity_on_hand * b.cost_price, 2) AS potential_financial_loss,
    i.rack_location,
    s.name AS supplier_name,
    s.phone AS supplier_phone,
    CASE 
        WHEN b.expiry_date < CURDATE() THEN 'QUARANTINE_EXPIRED'
        WHEN b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 15 DAY) THEN 'CRITICAL_15_DAYS'
        WHEN b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'EXPIRING_30_DAYS'
        ELSE 'EXPIRING_90_DAYS'
    END AS alert_severity
FROM batch b
JOIN medicine m ON b.medicine_id = m.medicine_id
JOIN category c ON m.category_id = c.category_id
JOIN inventory i ON b.batch_id = i.batch_id
LEFT JOIN supplier s ON b.supplier_id = s.supplier_id
WHERE b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY)
  AND i.quantity_on_hand > 0;

-- 4. View: vw_daily_sales_summary
CREATE OR REPLACE VIEW vw_daily_sales_summary AS
SELECT 
    DATE(si.invoice_date) AS sale_date,
    COUNT(DISTINCT si.invoice_id) AS total_invoices,
    SUM(si.subtotal) AS gross_subtotal,
    SUM(si.discount_amount) AS total_discounts,
    SUM(si.tax_amount) AS total_taxes,
    SUM(si.grand_total) AS net_revenue,
    IFNULL(SUM(CASE WHEN p.payment_method = 'Cash' THEN p.amount_paid ELSE 0 END), 0) AS total_cash_received,
    IFNULL(SUM(CASE WHEN p.payment_method = 'UPI' THEN p.amount_paid ELSE 0 END), 0) AS total_upi_received,
    IFNULL(SUM(CASE WHEN p.payment_method = 'Card' THEN p.amount_paid ELSE 0 END), 0) AS total_card_received
FROM sales_invoice si
LEFT JOIN payment p ON si.invoice_id = p.invoice_id
GROUP BY DATE(si.invoice_date);

-- 5. View: vw_gstr1_tax_register
CREATE OR REPLACE VIEW vw_gstr1_tax_register AS
SELECT 
    si.invoice_id,
    DATE_FORMAT(si.invoice_date, '%Y-%m-%d %H:%i:%s') AS invoice_timestamp,
    IFNULL(c.name, 'Walk-in Customer') AS customer_name,
    c.phone AS customer_phone,
    m.name AS medicine_name,
    m.hsn_code,
    si_item.quantity,
    si_item.unit_price,
    si_item.line_total,
    m.gst_rate AS gst_rate_pct,
    ROUND(si_item.line_total / (1 + (m.gst_rate / 100)), 2) AS taxable_base_value,
    ROUND((si_item.line_total / (1 + (m.gst_rate / 100))) * (m.gst_rate / 200), 2) AS cgst_amount,
    ROUND((si_item.line_total / (1 + (m.gst_rate / 100))) * (m.gst_rate / 200), 2) AS sgst_amount,
    ROUND(si_item.line_total - (si_item.line_total / (1 + (m.gst_rate / 100))), 2) AS total_gst_amount
FROM sales_item si_item
JOIN sales_invoice si ON si_item.invoice_id = si.invoice_id
JOIN medicine m ON si_item.medicine_id = m.medicine_id
LEFT JOIN customer c ON si.customer_id = c.customer_id;

-- 6. View: vw_profit_and_loss
CREATE OR REPLACE VIEW vw_profit_and_loss AS
SELECT 
    si_item.invoice_id,
    si.invoice_date,
    m.name AS medicine_name,
    b.batch_no,
    si_item.quantity,
    b.cost_price AS unit_cost,
    si_item.unit_price AS unit_selling_price,
    ROUND(si_item.quantity * b.cost_price, 2) AS total_cogs,
    si_item.line_total AS total_sales_revenue,
    ROUND(si_item.line_total - (si_item.quantity * b.cost_price), 2) AS gross_profit,
    CASE 
        WHEN si_item.line_total > 0 THEN 
            ROUND(((si_item.line_total - (si_item.quantity * b.cost_price)) / si_item.line_total) * 100, 2)
        ELSE 0
    END AS margin_percentage
FROM sales_item si_item
JOIN sales_invoice si ON si_item.invoice_id = si.invoice_id
JOIN batch b ON si_item.batch_id = b.batch_id
JOIN medicine m ON si_item.medicine_id = m.medicine_id;

-- 7. View: vw_prescription_status
CREATE OR REPLACE VIEW vw_prescription_status AS
SELECT 
    p.prescription_id,
    p.prescription_date,
    c.customer_id,
    c.name AS patient_name,
    c.phone AS patient_phone,
    d.doctor_id,
    d.name AS doctor_name,
    d.specialization,
    d.license_no,
    p.diagnosis,
    COUNT(pi.pres_item_id) AS total_prescribed_items,
    CASE 
        WHEN EXISTS (SELECT 1 FROM sales_invoice si WHERE si.prescription_id = p.prescription_id) THEN 'DISPENSED'
        ELSE 'PENDING_DISPENSE'
    END AS fulfillment_status
FROM prescription p
JOIN customer c ON p.customer_id = c.customer_id
JOIN doctor d ON p.doctor_id = d.doctor_id
LEFT JOIN prescription_item pi ON p.prescription_id = pi.prescription_id
GROUP BY 
    p.prescription_id, 
    p.prescription_date, 
    c.customer_id, 
    c.name, 
    c.phone, 
    d.doctor_id, 
    d.name, 
    d.specialization, 
    d.license_no, 
    p.diagnosis;

-- ----------------------------------------------------------------------------
-- STEP 4: TRIGGERS (BUSINESS RULES & REAL-TIME AUDIT)
-- ----------------------------------------------------------------------------
DELIMITER $$

-- Trigger 1: Auto calculate total_cost on purchase order INSERT
CREATE TRIGGER trg_po_line_calc_insert
BEFORE INSERT ON purchase_order
FOR EACH ROW
BEGIN
    SET NEW.total_cost = ROUND(NEW.quantity * NEW.cost_price, 2);
END$$

-- Trigger 2: Auto calculate total_cost on purchase order UPDATE
CREATE TRIGGER trg_po_line_calc_update
BEFORE UPDATE ON purchase_order
FOR EACH ROW
BEGIN
    SET NEW.total_cost = ROUND(NEW.quantity * NEW.cost_price, 2);
END$$

-- Trigger 3: Auto calculate line_total on sales item INSERT
CREATE TRIGGER trg_sales_item_line_calc_insert
BEFORE INSERT ON sales_item
FOR EACH ROW
BEGIN
    SET NEW.line_total = ROUND(NEW.quantity * NEW.unit_price, 2);
END$$

-- Trigger 4: Auto calculate line_total on sales item UPDATE
CREATE TRIGGER trg_sales_item_line_calc_update
BEFORE UPDATE ON sales_item
FOR EACH ROW
BEGIN
    SET NEW.line_total = ROUND(NEW.quantity * NEW.unit_price, 2);
END$$

-- Trigger 5: Strictly prevent dispensing of expired batches
CREATE TRIGGER trg_prevent_expired_batch_sale
BEFORE INSERT ON sales_item
FOR EACH ROW
BEGIN
    DECLARE v_expiry_date DATE;
    DECLARE v_batch_no VARCHAR(50);

    SELECT expiry_date, batch_no 
    INTO v_expiry_date, v_batch_no
    FROM batch 
    WHERE batch_id = NEW.batch_id;

    IF v_expiry_date < CURDATE() THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'DRUG COMPLIANCE VIOLATION: Batch has expired. Dispensing is strictly prohibited!';
    END IF;
END$$

-- Trigger 6: Deduct stock from inventory and record Stock Ledger audit entry
CREATE TRIGGER trg_sales_item_stock_deduct
AFTER INSERT ON sales_item
FOR EACH ROW
BEGIN
    DECLARE v_current_stock INT;
    DECLARE v_new_balance   INT;

    -- Fetch current stock
    SELECT quantity_on_hand 
    INTO v_current_stock
    FROM inventory
    WHERE batch_id = NEW.batch_id;

    -- Validate stock availability
    IF v_current_stock < NEW.quantity THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'INSUFFICIENT STOCK: Requested quantity exceeds current stock on hand!';
    END IF;

    SET v_new_balance = v_current_stock - NEW.quantity;

    -- Update real-time inventory
    UPDATE inventory
    SET quantity_on_hand = v_new_balance
    WHERE batch_id = NEW.batch_id;

    -- Insert into immutable double-entry Stock Ledger
    INSERT INTO stock_ledger (
        medicine_id,
        batch_id,
        transaction_date,
        transaction_type,
        reference_id,
        in_qty,
        out_qty,
        balance_after
    ) VALUES (
        NEW.medicine_id,
        NEW.batch_id,
        CURRENT_TIMESTAMP,
        'Sale',
        NEW.invoice_id,
        0,
        NEW.quantity,
        v_new_balance
    );
END$$

-- Trigger 7: Accrue customer loyalty points on invoice creation
CREATE TRIGGER trg_customer_loyalty_insert
AFTER INSERT ON sales_invoice
FOR EACH ROW
BEGIN
    IF NEW.customer_id IS NOT NULL AND NEW.payment_status = 'Paid' THEN
        IF FLOOR(NEW.grand_total / 100) > 0 THEN
            UPDATE customer
            SET loyalty_points = loyalty_points + FLOOR(NEW.grand_total / 100)
            WHERE customer_id = NEW.customer_id;
        END IF;
    END IF;
END$$

-- Trigger 8: Accrue customer loyalty points on invoice update
CREATE TRIGGER trg_customer_loyalty_update
AFTER UPDATE ON sales_invoice
FOR EACH ROW
BEGIN
    IF NEW.customer_id IS NOT NULL AND NEW.payment_status = 'Paid' AND OLD.payment_status <> 'Paid' THEN
        IF FLOOR(NEW.grand_total / 100) > 0 THEN
            UPDATE customer
            SET loyalty_points = loyalty_points + FLOOR(NEW.grand_total / 100)
            WHERE customer_id = NEW.customer_id;
        END IF;
    END IF;
END$$

DELIMITER ;

-- ----------------------------------------------------------------------------
-- STEP 5: STORED PROCEDURES & FUNCTIONS
-- ----------------------------------------------------------------------------
DELIMITER $$

-- Procedure: Receive Purchase Order
CREATE PROCEDURE sp_receive_purchase_order(
    IN p_po_number      VARCHAR(50),
    IN p_rack_location  VARCHAR(50)
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_purchase_id INT;
    DECLARE v_supplier_id INT;
    DECLARE v_medicine_id INT;
    DECLARE v_batch_no VARCHAR(50);
    DECLARE v_expiry_date DATE;
    DECLARE v_quantity INT;
    DECLARE v_cost_price DECIMAL(12, 2);
    DECLARE v_order_date DATE;
    
    DECLARE v_batch_id INT;
    DECLARE v_current_stock INT;
    DECLARE v_new_balance INT;
    DECLARE v_mrp DECIMAL(12, 2);

    -- Cursor to iterate over all line items of the PO
    DECLARE cur_po CURSOR FOR 
        SELECT purchase_id, supplier_id, medicine_id, batch_no, expiry_date, quantity, cost_price, order_date
        FROM purchase_order
        WHERE po_number = p_po_number AND status = 'Pending';

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    START TRANSACTION;

    OPEN cur_po;

    read_loop: LOOP
        FETCH cur_po INTO v_purchase_id, v_supplier_id, v_medicine_id, v_batch_no, v_expiry_date, v_quantity, v_cost_price, v_order_date;
        IF done THEN
            LEAVE read_loop;
        END IF;

        SET v_mrp = ROUND(v_cost_price * 1.25, 2);
        SET v_batch_id = NULL;

        -- 1. Find or create batch
        SELECT batch_id INTO v_batch_id
        FROM batch
        WHERE medicine_id = v_medicine_id AND batch_no = IFNULL(v_batch_no, CONCAT('PO-BATCH-', v_purchase_id))
        LIMIT 1;

        IF v_batch_id IS NULL THEN
            INSERT INTO batch (
                medicine_id, supplier_id, batch_no, mfg_date, expiry_date, cost_price, mrp, selling_price
            ) VALUES (
                v_medicine_id,
                v_supplier_id,
                IFNULL(v_batch_no, CONCAT('PO-BATCH-', v_purchase_id)),
                IFNULL(v_order_date, CURDATE()),
                IFNULL(v_expiry_date, DATE_ADD(CURDATE(), INTERVAL 24 MONTH)),
                v_cost_price,
                v_mrp,
                v_mrp
            );
            SET v_batch_id = LAST_INSERT_ID();
        END IF;

        -- 2. Update or insert inventory
        SET v_current_stock = NULL;
        SELECT quantity_on_hand INTO v_current_stock
        FROM inventory
        WHERE batch_id = v_batch_id;

        IF v_current_stock IS NOT NULL THEN
            SET v_new_balance = v_current_stock + v_quantity;
            UPDATE inventory
            SET quantity_on_hand = v_new_balance,
                rack_location = IFNULL(p_rack_location, rack_location)
            WHERE batch_id = v_batch_id;
        ELSE
            SET v_new_balance = v_quantity;
            INSERT INTO inventory (
                medicine_id, batch_id, quantity_on_hand, rack_location
            ) VALUES (
                v_medicine_id, v_batch_id, v_quantity, IFNULL(p_rack_location, 'Main Rack')
            );
        END IF;

        -- 3. Double-entry Stock Ledger entry
        INSERT INTO stock_ledger (
            medicine_id, batch_id, transaction_date, transaction_type, reference_id, in_qty, out_qty, balance_after
        ) VALUES (
            v_medicine_id, v_batch_id, CURRENT_TIMESTAMP, 'Purchase', v_purchase_id, v_quantity, 0, v_new_balance
        );

        -- 4. Mark PO line item as Received
        UPDATE purchase_order
        SET status = 'Received'
        WHERE purchase_id = v_purchase_id;

    END LOOP;

    CLOSE cur_po;

    COMMIT;
END$$

-- Procedure: Manual Stock Adjustment (Damaged goods, returns, audit count)
CREATE PROCEDURE sp_adjust_inventory_stock(
    IN p_batch_id         INT,
    IN p_adjustment_qty   INT,
    IN p_adjustment_type  VARCHAR(20),
    IN p_reference_id     INT
)
BEGIN
    DECLARE v_current_stock INT;
    DECLARE v_new_balance   INT;
    DECLARE v_medicine_id   INT;
    DECLARE v_in_qty        INT DEFAULT 0;
    DECLARE v_out_qty       INT DEFAULT 0;

    IF p_adjustment_qty = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Adjustment quantity cannot be zero.';
    END IF;

    IF p_adjustment_type NOT IN ('Damage', 'Return', 'Adjustment') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid adjustment type: must be Damage, Return, or Adjustment.';
    END IF;

    START TRANSACTION;

    SELECT medicine_id, quantity_on_hand 
    INTO v_medicine_id, v_current_stock
    FROM inventory
    WHERE batch_id = p_batch_id;

    IF v_current_stock IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Batch inventory record not found.';
    END IF;

    IF p_adjustment_qty < 0 THEN
        IF v_current_stock < ABS(p_adjustment_qty) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot adjust: Stock on hand is less than requested deduction.';
        END IF;
        SET v_out_qty = ABS(p_adjustment_qty);
    ELSE
        SET v_in_qty = p_adjustment_qty;
    END IF;

    SET v_new_balance = v_current_stock + p_adjustment_qty;

    UPDATE inventory
    SET quantity_on_hand = v_new_balance
    WHERE batch_id = p_batch_id;

    INSERT INTO stock_ledger (
        medicine_id, batch_id, transaction_date, transaction_type, reference_id, in_qty, out_qty, balance_after
    ) VALUES (
        v_medicine_id, p_batch_id, CURRENT_TIMESTAMP, p_adjustment_type, p_reference_id, v_in_qty, v_out_qty, v_new_balance
    );

    COMMIT;
END$$

-- Procedure: Create Sales Invoice Header
CREATE PROCEDURE sp_create_sales_invoice(
    IN  p_customer_id       INT,
    IN  p_employee_id       INT,
    IN  p_prescription_id   INT,
    IN  p_discount_amount   DECIMAL(12, 2),
    OUT o_invoice_id        INT
)
BEGIN
    DECLARE v_inv_number VARCHAR(50);
    SET v_inv_number = CONCAT('INV-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', FLOOR(1000 + (RAND() * 9000)));

    INSERT INTO sales_invoice (
        invoice_number,
        customer_id,
        employee_id,
        prescription_id,
        invoice_date,
        subtotal,
        discount_amount,
        tax_amount,
        grand_total,
        payment_status
    ) VALUES (
        v_inv_number,
        p_customer_id,
        p_employee_id,
        p_prescription_id,
        CURRENT_TIMESTAMP,
        0.00,
        IFNULL(p_discount_amount, 0.00),
        0.00,
        0.00,
        'Paid'
    );
    SET o_invoice_id = LAST_INSERT_ID();
END$$

-- Procedure: Add Sales Item & Update Header Totals
CREATE PROCEDURE sp_add_sales_item(
    IN p_invoice_id INT,
    IN p_medicine_id INT,
    IN p_batch_id INT,
    IN p_quantity INT,
    IN p_unit_price DECIMAL(12, 2)
)
BEGIN
    DECLARE v_line_total DECIMAL(12, 2);
    DECLARE v_gst_rate DECIMAL(5, 2);
    DECLARE v_item_tax DECIMAL(12, 2);

    SET v_line_total = ROUND(p_quantity * p_unit_price, 2);

    SELECT gst_rate INTO v_gst_rate FROM medicine WHERE medicine_id = p_medicine_id;
    SET v_item_tax = ROUND(v_line_total * (v_gst_rate / 100), 2);

    -- Insert line item (Trigger trg_sales_item_stock_deduct will deduct stock and log ledger automatically)
    INSERT INTO sales_item (
        invoice_id, medicine_id, batch_id, quantity, unit_price, line_total
    ) VALUES (
        p_invoice_id, p_medicine_id, p_batch_id, p_quantity, p_unit_price, v_line_total
    );

    -- Increment totals in sales_invoice header
    UPDATE sales_invoice
    SET subtotal = subtotal + v_line_total,
        tax_amount = tax_amount + v_item_tax,
        grand_total = ROUND((subtotal + v_line_total - discount_amount) + (tax_amount + v_item_tax), 2)
    WHERE invoice_id = p_invoice_id;
END$$

-- Procedure: Settle Payment for Invoice
CREATE PROCEDURE sp_record_payment(
    IN p_invoice_id INT,
    IN p_payment_method VARCHAR(20),
    IN p_transaction_ref VARCHAR(100)
)
BEGIN
    DECLARE v_grand_total DECIMAL(12, 2);
    DECLARE v_customer_id INT;

    SELECT grand_total, customer_id 
    INTO v_grand_total, v_customer_id
    FROM sales_invoice 
    WHERE invoice_id = p_invoice_id;

    INSERT INTO payment (
        invoice_id, customer_id, payment_date, amount_paid, payment_method, transaction_ref
    ) VALUES (
        p_invoice_id, v_customer_id, CURRENT_TIMESTAMP, v_grand_total, p_payment_method, p_transaction_ref
    );
END$$

-- Procedure: Automated FEFO Dispense from Prescription
CREATE PROCEDURE sp_dispense_prescription_fefo(
    IN  p_prescription_id INT,
    IN  p_employee_id     INT,
    IN  p_payment_method  VARCHAR(20),
    OUT o_invoice_id      INT,
    OUT o_grand_total     DECIMAL(12, 2)
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_customer_id INT;
    DECLARE v_med_id INT;
    DECLARE v_pres_qty INT;
    DECLARE v_best_batch_id INT;
    DECLARE v_unit_price DECIMAL(12, 2);

    DECLARE cur_pres_items CURSOR FOR
        SELECT medicine_id, quantity_prescribed
        FROM prescription_item
        WHERE prescription_id = p_prescription_id;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    START TRANSACTION;

    SELECT customer_id INTO v_customer_id
    FROM prescription
    WHERE prescription_id = p_prescription_id;

    -- Create invoice header
    CALL sp_create_sales_invoice(v_customer_id, p_employee_id, p_prescription_id, 0.00, o_invoice_id);

    OPEN cur_pres_items;

    item_loop: LOOP
        FETCH cur_pres_items INTO v_med_id, v_pres_qty;
        IF done THEN
            LEAVE item_loop;
        END IF;

        SET v_best_batch_id = NULL;

        -- Select earliest expiring valid batch with sufficient stock (FEFO)
        SELECT b.batch_id, b.selling_price
        INTO v_best_batch_id, v_unit_price
        FROM batch b
        JOIN inventory i ON b.batch_id = i.batch_id
        WHERE b.medicine_id = v_med_id
          AND b.expiry_date >= CURDATE()
          AND i.quantity_on_hand >= v_pres_qty
        ORDER BY b.expiry_date ASC
        LIMIT 1;

        IF v_best_batch_id IS NULL THEN
            SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = 'FEFO Dispense Failed: Insufficient or unexpired stock available for prescribed medicine.';
        END IF;

        CALL sp_add_sales_item(o_invoice_id, v_med_id, v_best_batch_id, v_pres_qty, v_unit_price);
    END LOOP;

    CLOSE cur_pres_items;

    -- Settle payment
    CALL sp_record_payment(o_invoice_id, p_payment_method, CONCAT('RX-DISPENSE-', p_prescription_id));

    SELECT grand_total INTO o_grand_total FROM sales_invoice WHERE invoice_id = o_invoice_id;

    COMMIT;
END$$

-- Function: Get current stock for a batch
CREATE FUNCTION fn_get_batch_stock(p_batch_id INT) 
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_stock INT DEFAULT 0;
    SELECT IFNULL(quantity_on_hand, 0) INTO v_stock
    FROM inventory
    WHERE batch_id = p_batch_id;
    RETURN v_stock;
END$$

-- Function: Check if batch is legally saleable
CREATE FUNCTION fn_is_batch_saleable(p_batch_id INT) 
RETURNS VARCHAR(20)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_expiry DATE;
    DECLARE v_stock INT DEFAULT 0;

    SELECT b.expiry_date, IFNULL(i.quantity_on_hand, 0)
    INTO v_expiry, v_stock
    FROM batch b
    LEFT JOIN inventory i ON b.batch_id = i.batch_id
    WHERE b.batch_id = p_batch_id;

    IF v_expiry IS NULL THEN
        RETURN 'NOT_FOUND';
    ELSEIF v_expiry < CURDATE() THEN
        RETURN 'EXPIRED';
    ELSEIF v_stock <= 0 THEN
        RETURN 'OUT_OF_STOCK';
    ELSE
        RETURN 'SALEABLE';
    END IF;
END$$

-- Function: Today's sales revenue
CREATE FUNCTION fn_today_sales_revenue() 
RETURNS DECIMAL(12, 2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_total DECIMAL(12, 2) DEFAULT 0.00;
    SELECT IFNULL(SUM(grand_total), 0.00) INTO v_total
    FROM sales_invoice
    WHERE DATE(invoice_date) = CURDATE();
    RETURN v_total;
END$$

-- Function: Low stock items count
CREATE FUNCTION fn_low_stock_count() 
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_count INT DEFAULT 0;
    SELECT COUNT(*) INTO v_count FROM vw_low_stock_alerts;
    RETURN v_count;
END$$

-- Function: Expiring batches count within threshold days
CREATE FUNCTION fn_expiring_soon_count(p_days INT) 
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_count INT DEFAULT 0;
    SELECT COUNT(*) INTO v_count
    FROM batch b
    JOIN inventory i ON b.batch_id = i.batch_id
    WHERE b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL p_days DAY)
      AND i.quantity_on_hand > 0;
    RETURN v_count;
END$$

DELIMITER ;

-- ----------------------------------------------------------------------------
-- STEP 6: POPULATE SEED DATA
-- ----------------------------------------------------------------------------

-- 1. Category
INSERT INTO category (category_id, name, description, is_active) VALUES 
(1, 'Antibiotics', 'Antibacterial and broad-spectrum antimicrobial medications', TRUE),
(2, 'Analgesics', 'Pain relief, antipyretics, and non-steroidal anti-inflammatory drugs', TRUE),
(3, 'Syrups', 'Pediatric and adult oral liquid suspensions and antitussives', TRUE),
(4, 'Cardiology', 'Cardiovascular, antihypertensive, and lipid-lowering agents', TRUE),
(5, 'Antacids', 'Gastrointestinal, proton pump inhibitors, and H2 blockers', TRUE),
(6, 'Vitamins', 'Nutritional supplements, multi-vitamins, and mineral formulations', TRUE),
(7, 'Diabetes', 'Oral hypoglycemic agents and blood glucose regulators', TRUE),
(8, 'Dermatology', 'Topical antiseptics, antifungal ointments, and skin protectants', TRUE);

-- 2. Supplier
INSERT INTO supplier (supplier_id, name, contact_person, phone, email, address, gst_no, is_active) VALUES 
(1, 'Apollo Meditech Distributors', 'Suresh Patil', '9822334455', 'orders@apollomeditech.in', 'Warehouse #4, Electronic City Phase 1, Bangalore', '29ABCDE1234F1Z5', TRUE),
(2, 'Cipla LifeSciences Logistics', 'Ramesh Nair', '9833112244', 'logistics@ciplalife.com', 'Industrial Area, Peenya 2nd Stage, Bangalore', '29XYZAB5678C2Z1', TRUE),
(3, 'Sun Pharma Regional Wholesalers', 'Vikas Bansal', '9844556677', 'supply@sunpharmaagency.com', 'Sector 3, HSR Layout Main Road, Bangalore', '29QWERT9876P3Z4', TRUE);

-- 3. Doctor
INSERT INTO doctor (doctor_id, name, specialization, license_no, phone, clinic_address, is_active) VALUES 
(1, 'Dr. Arun Kumar Verma', 'General Physician', 'KMC-48291', '9820011223', 'City Health Clinic, Indiranagar, Bangalore', TRUE),
(2, 'Dr. Priya S. Patel', 'Pulmonologist & Chest Specialist', 'MMC-73410', '9833445566', 'Apollo Medical Center, Koramangala, Bangalore', TRUE),
(3, 'Dr. Sudhir Deshmukh', 'Cardiologist', 'KMC-19283', '9819283746', 'Fortis Heart Institute, Bannerghatta Road, Bangalore', TRUE),
(4, 'Dr. Neha Kapoor', 'Pediatrician', 'DMC-55443', '9876543210', 'Rainbow Children Hospital, Marathahalli, Bangalore', TRUE);

-- 4. Customer
INSERT INTO customer (customer_id, name, phone, email, address, dob, gender, loyalty_points, created_at) VALUES 
(1, 'Rajesh Mehra', '9823412345', 'rajesh.m@gmail.com', '14/B Green Avenue, Indiranagar', '1985-06-15', 'Male', 120, '2026-01-10 10:00:00'),
(2, 'Sunita Sharma', '9845198765', 'sunita.s@outlook.com', 'Plot 45, Defense Colony, HAL', '1979-11-20', 'Female', 85, '2026-02-14 11:30:00'),
(3, 'Ananya Rao', '9731234567', 'ananya.rao@yahoo.com', 'Flat 302, Palm Meadows, Whitefield', '1992-03-08', 'Female', 240, '2026-03-01 14:15:00'),
(4, 'Vikram Singh', '9811223344', NULL, 'Near Bus Depot, Ring Road, Hebbal', '1988-12-10', 'Male', 30, '2026-05-20 16:45:00'),
(5, 'Pooja Hegde', '9988776655', NULL, 'Koramangala 4th Block, Bangalore', '1995-07-25', 'Female', 15, '2026-08-11 09:20:00');

-- 5. Employee
INSERT INTO employee (employee_id, name, role, phone, email, username, password_hash, is_active) VALUES 
(1, 'Vikram Joshi', 'Store Manager', '9811223300', 'vikram.mgr@pharmdb.io', 'vikram_mgr', '$2a$12$e8YkC8H9lY7J9z1pQ5q7..91XjXzOqEwK.j1j9f4N01fghijKlMnOp', TRUE),
(2, 'Sneha Kulkarni', 'Pharmacist', '9822446688', 'sneha.rx@pharmdb.io', 'sneha_rx', '$2a$12$e8YkC8H9lY7J9z1pQ5q7..91XjXzOqEwK.j1j9f4N02fghijKlMnOp', TRUE),
(3, 'Karthik Raja', 'Cashier', '9833557799', 'karthik.pos@pharmdb.io', 'karthik_pos', '$2a$12$e8YkC8H9lY7J9z1pQ5q7..91XjXzOqEwK.j1j9f4N03fghijKlMnOp', TRUE),
(4, 'Deepak Rao', 'Admin', '9844668800', 'deepak.admin@pharmdb.io', 'deepak_admin', '$2a$12$e8YkC8H9lY7J9z1pQ5q7..91XjXzOqEwK.j1j9f4N04fghijKlMnOp', TRUE);

-- 6. Medicine
INSERT INTO medicine (medicine_id, category_id, name, generic_name, manufacturer, hsn_code, gst_rate, schedule_type, unit, reorder_level, is_active) VALUES 
(1, 1, 'Augmentin 625 Duo', 'Amoxicillin (500mg) + Clavulanic Acid (125mg)', 'GlaxoSmithKline', '30041010', 12.00, 'H1', 'Strip of 10 Tabs', 25, TRUE),
(2, 2, 'Dolo 650 Tablet', 'Paracetamol (650mg)', 'Micro Labs Ltd', '30049060', 12.00, 'OTC', 'Strip of 15 Tabs', 50, TRUE),
(3, 5, 'Pan 40 Tablet', 'Pantoprazole (40mg)', 'Alkem Laboratories', '30049099', 12.00, 'H', 'Strip of 15 Tabs', 30, TRUE),
(4, 3, 'Benadryl Cough Syrup (100ml)', 'Diphenhydramine + Ammonium Chloride + Sodium Citrate', 'Johnson & Johnson', '30049032', 12.00, 'OTC', 'Bottle 100ml', 20, TRUE),
(5, 4, 'Telma 40 Tablet', 'Telmisartan (40mg)', 'Glenmark Pharmaceuticals', '30049079', 12.00, 'H', 'Strip of 15 Tabs', 25, TRUE),
(6, 7, 'Glycomet 500 SR', 'Metformin Hydrochloride (500mg)', 'USV Pvt Ltd', '30049081', 12.00, 'H', 'Strip of 20 Tabs', 40, TRUE),
(7, 1, 'Azithral 500 Tablet', 'Azithromycin (500mg)', 'Alembic Pharmaceuticals', '30041020', 12.00, 'H1', 'Strip of 5 Tabs', 20, TRUE),
(8, 6, 'Calcirol Sachet (60,000 IU)', 'Cholecalciferol (Vitamin D3)', 'Cadila Pharmaceuticals', '30045010', 12.00, 'OTC', 'Box of 4 Sachets', 30, TRUE),
(9, 2, 'Cetzine 10mg Tablet', 'Cetirizine Hydrochloride (10mg)', 'Dr. Reddy Laboratories', '30049045', 12.00, 'H', 'Strip of 10 Tabs', 25, TRUE),
(10, 8, 'Betadine 10% Ointment (20g)', 'Povidone Iodine (10% w/w)', 'Win-Medicare', '30049090', 12.00, 'OTC', 'Tube 20g', 15, TRUE);

-- 7. Batch
INSERT INTO batch (batch_id, medicine_id, supplier_id, batch_no, mfg_date, expiry_date, cost_price, mrp, selling_price) VALUES 
(1, 1, 1, 'AUG2409', '2024-09-01', DATE_ADD(CURDATE(), INTERVAL 14 DAY), 172.00, 215.50, 215.50),
(2, 1, 1, 'AUG2501', '2025-01-15', DATE_ADD(CURDATE(), INTERVAL 12 MONTH), 175.00, 220.00, 220.00),
(3, 2, 2, 'DOL2601', '2025-02-01', DATE_ADD(CURDATE(), INTERVAL 18 MONTH), 22.00, 34.00, 34.00),
(4, 2, 2, 'DOL2410', '2024-10-01', DATE_ADD(CURDATE(), INTERVAL 22 DAY), 21.00, 32.50, 32.50),
(5, 3, 3, 'PAN2411', '2024-11-01', DATE_ADD(CURDATE(), INTERVAL 12 DAY), 128.00, 165.00, 165.00),
(6, 3, 3, 'PAN2506', '2025-06-15', DATE_ADD(CURDATE(), INTERVAL 14 MONTH), 130.00, 168.00, 168.00),
(7, 4, 1, 'BEN2410', '2024-10-15', DATE_ADD(CURDATE(), INTERVAL 28 DAY), 98.00, 135.00, 135.00),
(8, 4, 1, 'BEN2503', '2025-03-01', DATE_ADD(CURDATE(), INTERVAL 10 MONTH), 102.00, 140.00, 140.00),
(9, 5, 3, 'TEL2508', '2025-08-01', DATE_ADD(CURDATE(), INTERVAL 16 MONTH), 180.00, 235.00, 235.00),
(10, 6, 2, 'GLY2411', '2024-11-10', DATE_ADD(CURDATE(), INTERVAL 38 DAY), 32.00, 48.00, 48.00),
(11, 6, 2, 'GLY2509', '2025-09-01', DATE_ADD(CURDATE(), INTERVAL 15 MONTH), 35.00, 52.00, 52.00),
(12, 7, 2, 'AZI2410', '2024-10-01', DATE_ADD(CURDATE(), INTERVAL 18 DAY), 92.00, 124.00, 124.00),
(13, 7, 2, 'AZI2504', '2025-04-01', DATE_ADD(CURDATE(), INTERVAL 9 MONTH), 95.00, 128.00, 128.00),
(14, 8, 1, 'CAL2502', '2025-02-01', DATE_ADD(CURDATE(), INTERVAL 8 MONTH), 145.00, 198.00, 198.00),
(15, 9, 2, 'CET2411', '2024-11-01', DATE_ADD(CURDATE(), INTERVAL 30 DAY), 28.00, 42.00, 42.00),
(16, 10, 1, 'BET2504', '2025-04-18', DATE_ADD(CURDATE(), INTERVAL 11 MONTH), 62.00, 85.00, 85.00);

-- 8. Inventory (1:1 with Batch)
INSERT INTO inventory (inventory_id, medicine_id, batch_id, quantity_on_hand, rack_location) VALUES 
(1, 1, 1, 8, 'Rack A-01'),
(2, 1, 2, 45, 'Rack A-01'),
(3, 2, 3, 120, 'Rack B-03'),
(4, 2, 4, 14, 'Rack B-03'),
(5, 3, 5, 6, 'Rack C-02'),
(6, 3, 6, 50, 'Rack C-02'),
(7, 4, 7, 5, 'Rack D-04'),
(8, 4, 8, 35, 'Rack D-04'),
(9, 5, 9, 60, 'Rack E-01'),
(10, 6, 10, 18, 'Rack E-05'),
(11, 6, 11, 95, 'Rack E-05'),
(12, 7, 12, 4, 'Rack A-03'),
(13, 7, 13, 40, 'Rack A-03'),
(14, 8, 14, 55, 'Rack F-02'),
(15, 9, 15, 7, 'Rack B-01'),
(16, 10, 16, 28, 'Rack G-01');

-- 9. Purchase Orders
INSERT INTO purchase_order (purchase_id, po_number, supplier_id, employee_id, medicine_id, batch_no, expiry_date, quantity, cost_price, total_cost, order_date, status) VALUES 
(1, 'PO-2026-001', 1, 1, 1, 'AUG2501', DATE_ADD(CURDATE(), INTERVAL 12 MONTH), 50, 175.00, 8750.00, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'Received'),
(2, 'PO-2026-001', 1, 1, 4, 'BEN2503', DATE_ADD(CURDATE(), INTERVAL 10 MONTH), 40, 102.00, 4080.00, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'Received'),
(3, 'PO-2026-002', 2, 1, 2, 'DOL2601', DATE_ADD(CURDATE(), INTERVAL 18 MONTH), 150, 22.00, 3300.00, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'Received'),
(4, 'PO-2026-003', 3, 1, 5, 'TEL2508', DATE_ADD(CURDATE(), INTERVAL 16 MONTH), 80, 180.00, 14400.00, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Pending'),
(5, 'PO-2026-003', 3, 1, 3, 'PAN2506', DATE_ADD(CURDATE(), INTERVAL 14 MONTH), 60, 130.00, 7800.00, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Pending');

-- 10. Stock Ledger Baseline
INSERT INTO stock_ledger (ledger_id, medicine_id, batch_id, transaction_date, transaction_type, reference_id, in_qty, out_qty, balance_after) VALUES 
(1, 1, 2, DATE_SUB(NOW(), INTERVAL 12 DAY), 'Purchase', 1, 50, 0, 50),
(2, 4, 8, DATE_SUB(NOW(), INTERVAL 12 DAY), 'Purchase', 2, 40, 0, 40),
(3, 2, 3, DATE_SUB(NOW(), INTERVAL 8 DAY), 'Purchase', 3, 150, 0, 150);

-- 11. Prescriptions
INSERT INTO prescription (prescription_id, customer_id, doctor_id, prescription_date, diagnosis) VALUES 
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Acute bacterial sinusitis with recurrent high-grade fever'),
(2, 2, 2, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Allergic bronchospasm, dry irritant cough, and mild tension headache'),
(3, 3, 3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Essential Stage 1 Hypertension with nocturnal acid reflux');

-- 12. Prescription Items
INSERT INTO prescription_item (pres_item_id, prescription_id, medicine_id, dosage, duration_days, quantity_prescribed) VALUES 
(1, 1, 1, '1-0-1', 5, 2),
(2, 1, 3, '1-0-0', 5, 1),
(3, 2, 4, '10ml TDS', 3, 1),
(4, 2, 2, '1-0-1', 3, 2),
(5, 3, 5, '1-0-0', 30, 2),
(6, 3, 3, '1-0-0', 15, 1);

-- 13. Baseline Sales Invoices (Disable sales trigger momentarily to keep historical balance intact)
DROP TRIGGER IF EXISTS trg_sales_item_stock_deduct;

-- Invoice 1: Customer 1 (Rx 1)
INSERT INTO sales_invoice (invoice_id, invoice_number, customer_id, employee_id, prescription_id, invoice_date, subtotal, discount_amount, tax_amount, grand_total, payment_status) VALUES 
(1, 'INV-2026-0891', 1, 3, 1, DATE_SUB(NOW(), INTERVAL 2 DAY), 608.00, 25.00, 72.96, 655.96, 'Paid');

INSERT INTO sales_item (sales_item_id, invoice_id, medicine_id, batch_id, quantity, unit_price, line_total) VALUES 
(1, 1, 1, 2, 2, 220.00, 440.00),
(2, 1, 3, 6, 1, 168.00, 168.00);

INSERT INTO payment (payment_id, invoice_id, customer_id, payment_date, amount_paid, payment_method, transaction_ref) VALUES 
(1, 1, 1, DATE_SUB(NOW(), INTERVAL 2 DAY), 655.96, 'UPI', 'UPI-TXN-9021884');

INSERT INTO stock_ledger (ledger_id, medicine_id, batch_id, transaction_date, transaction_type, reference_id, in_qty, out_qty, balance_after) VALUES 
(4, 1, 2, DATE_SUB(NOW(), INTERVAL 2 DAY), 'Sale', 1, 0, 2, 45),
(5, 3, 6, DATE_SUB(NOW(), INTERVAL 2 DAY), 'Sale', 1, 0, 1, 50);

-- Invoice 2: Customer 2 (Rx 2)
INSERT INTO sales_invoice (invoice_id, invoice_number, customer_id, employee_id, prescription_id, invoice_date, subtotal, discount_amount, tax_amount, grand_total, payment_status) VALUES 
(2, 'INV-2026-0890', 2, 1, 2, DATE_SUB(NOW(), INTERVAL 2 DAY), 208.00, 10.00, 24.96, 222.96, 'Paid');

INSERT INTO sales_item (sales_item_id, invoice_id, medicine_id, batch_id, quantity, unit_price, line_total) VALUES 
(3, 2, 4, 8, 1, 140.00, 140.00),
(4, 2, 2, 3, 2, 34.00, 68.00);

INSERT INTO payment (payment_id, invoice_id, customer_id, payment_date, amount_paid, payment_method, transaction_ref) VALUES 
(2, 2, 2, DATE_SUB(NOW(), INTERVAL 2 DAY), 222.96, 'Cash', 'CASH-REC-0890');

INSERT INTO stock_ledger (ledger_id, medicine_id, batch_id, transaction_date, transaction_type, reference_id, in_qty, out_qty, balance_after) VALUES 
(6, 4, 8, DATE_SUB(NOW(), INTERVAL 2 DAY), 'Sale', 2, 0, 1, 35),
(7, 2, 3, DATE_SUB(NOW(), INTERVAL 2 DAY), 'Sale', 2, 0, 2, 120);

-- Invoice 3: Walk-in Retail Customer (No customer account, no prescription)
INSERT INTO sales_invoice (invoice_id, invoice_number, customer_id, employee_id, prescription_id, invoice_date, subtotal, discount_amount, tax_amount, grand_total, payment_status) VALUES 
(3, 'INV-2026-0889', NULL, 2, NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), 198.00, 0.00, 23.76, 221.76, 'Paid');

INSERT INTO sales_item (sales_item_id, invoice_id, medicine_id, batch_id, quantity, unit_price, line_total) VALUES 
(5, 3, 8, 14, 1, 198.00, 198.00);

INSERT INTO payment (payment_id, invoice_id, customer_id, payment_date, amount_paid, payment_method, transaction_ref) VALUES 
(3, 3, NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), 221.76, 'Card', 'POS-VISA-5491');

INSERT INTO stock_ledger (ledger_id, medicine_id, batch_id, transaction_date, transaction_type, reference_id, in_qty, out_qty, balance_after) VALUES 
(8, 8, 14, DATE_SUB(NOW(), INTERVAL 1 DAY), 'Sale', 3, 0, 1, 55);

-- Re-create the sales item stock deduction trigger for live operational safety
DELIMITER $$
CREATE TRIGGER trg_sales_item_stock_deduct
AFTER INSERT ON sales_item
FOR EACH ROW
BEGIN
    DECLARE v_current_stock INT;
    DECLARE v_new_balance   INT;

    SELECT quantity_on_hand 
    INTO v_current_stock
    FROM inventory
    WHERE batch_id = NEW.batch_id;

    IF v_current_stock < NEW.quantity THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'INSUFFICIENT STOCK: Requested quantity exceeds current stock on hand!';
    END IF;

    SET v_new_balance = v_current_stock - NEW.quantity;

    UPDATE inventory
    SET quantity_on_hand = v_new_balance
    WHERE batch_id = NEW.batch_id;

    INSERT INTO stock_ledger (
        medicine_id,
        batch_id,
        transaction_date,
        transaction_type,
        reference_id,
        in_qty,
        out_qty,
        balance_after
    ) VALUES (
        NEW.medicine_id,
        NEW.batch_id,
        CURRENT_TIMESTAMP,
        'Sale',
        NEW.invoice_id,
        0,
        NEW.quantity,
        v_new_balance
    );
END$$
DELIMITER ;

-- ============================================================================
-- VERIFICATION QUERIES (RUN IN MYSQL WORKBENCH TO TEST)
-- ============================================================================

-- Check Current Inventory & Expiry status
SELECT * FROM vw_current_stock LIMIT 10;

-- Check Low Stock Items below reorder level
SELECT * FROM vw_low_stock_alerts;

-- Check Batches Expiring in <= 30 Days
SELECT * FROM vw_expiring_medicines;

-- Check GSTR-1 Tax Register
SELECT * FROM vw_gstr1_tax_register;

-- Check KPI Stored Functions
SELECT 
    fn_today_sales_revenue() AS today_revenue,
    fn_low_stock_count()     AS low_stock_medicines,
    fn_expiring_soon_count(30) AS batches_expiring_30_days;
