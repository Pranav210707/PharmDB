-- ====================================================================
-- PharmDB - Database Schema (MySQL 8.0+)
-- ====================================================================

CREATE DATABASE IF NOT EXISTS pharmdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pharmdb;

-- --------------------------------------------------------------------
-- 1. Master Tables
-- --------------------------------------------------------------------

-- Category Master
CREATE TABLE IF NOT EXISTS category (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- Medicine Master
CREATE TABLE IF NOT EXISTS medicine (
    medicine_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    generic_name VARCHAR(200),
    manufacturer VARCHAR(150),
    hsn_code VARCHAR(50),
    gst_rate DECIMAL(5, 2) NOT NULL DEFAULT 12.00,
    schedule_type VARCHAR(50) DEFAULT 'OTC',
    unit VARCHAR(50) DEFAULT 'Strip',
    reorder_level INT NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_medicine_category FOREIGN KEY (category_id) REFERENCES category(category_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Supplier Master
CREATE TABLE IF NOT EXISTS supplier (
    supplier_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    gst_no VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- Doctor Master
CREATE TABLE IF NOT EXISTS doctor (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    specialization VARCHAR(100),
    license_no VARCHAR(100),
    phone VARCHAR(20),
    clinic_address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- Customer Master
CREATE TABLE IF NOT EXISTS customer (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    dob DATE,
    gender VARCHAR(20),
    loyalty_points INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Employee Master
CREATE TABLE IF NOT EXISTS employee (
    employee_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Pharmacist',
    phone VARCHAR(20),
    email VARCHAR(100),
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 2. Inventory & Purchase Tables
-- --------------------------------------------------------------------

-- Batch Table
CREATE TABLE IF NOT EXISTS batch (
    batch_id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT NOT NULL,
    supplier_id INT,
    batch_no VARCHAR(100) NOT NULL,
    mfg_date DATE,
    expiry_date DATE NOT NULL,
    cost_price DECIMAL(10, 2) NOT NULL,
    mrp DECIMAL(10, 2) NOT NULL,
    selling_price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_batch_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON DELETE RESTRICT,
    CONSTRAINT fk_batch_supplier FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id) ON DELETE SET NULL,
    UNIQUE KEY uq_medicine_batch (medicine_id, batch_no)
) ENGINE=InnoDB;

-- Purchase Order (Combined Header & Item Table)
CREATE TABLE IF NOT EXISTS purchase_order (
    purchase_id INT AUTO_INCREMENT PRIMARY KEY,
    po_number VARCHAR(50) NOT NULL,
    supplier_id INT NOT NULL,
    employee_id INT,
    medicine_id INT NOT NULL,
    batch_no VARCHAR(100),
    expiry_date DATE,
    quantity INT NOT NULL,
    cost_price DECIMAL(10, 2) NOT NULL,
    total_cost DECIMAL(10, 2) NOT NULL,
    order_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    CONSTRAINT fk_po_supplier FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id) ON DELETE RESTRICT,
    CONSTRAINT fk_po_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE SET NULL,
    CONSTRAINT fk_po_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Inventory (Current Stock State, 1:1 with Batch)
CREATE TABLE IF NOT EXISTS inventory (
    inventory_id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT NOT NULL,
    batch_id INT NOT NULL UNIQUE,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    rack_location VARCHAR(50),
    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inventory_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON DELETE RESTRICT,
    CONSTRAINT fk_inventory_batch FOREIGN KEY (batch_id) REFERENCES batch(batch_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Stock Ledger (Audit History)
CREATE TABLE IF NOT EXISTS stock_ledger (
    ledger_id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT NOT NULL,
    batch_id INT NOT NULL,
    transaction_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    transaction_type VARCHAR(50) NOT NULL, -- 'Sale', 'Purchase', 'Return', 'Damage', 'Adjustment'
    reference_id INT,                      -- invoice_id or purchase_id
    in_qty INT NOT NULL DEFAULT 0,
    out_qty INT NOT NULL DEFAULT 0,
    balance_after INT NOT NULL,
    CONSTRAINT fk_ledger_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON DELETE RESTRICT,
    CONSTRAINT fk_ledger_batch FOREIGN KEY (batch_id) REFERENCES batch(batch_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 3. Prescription & Sales Tables
-- --------------------------------------------------------------------

-- Prescription Header
CREATE TABLE IF NOT EXISTS prescription (
    prescription_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    doctor_id INT NOT NULL,
    prescription_date DATE NOT NULL,
    diagnosis TEXT,
    CONSTRAINT fk_prescription_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE RESTRICT,
    CONSTRAINT fk_prescription_doctor FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Prescription Item (Details)
CREATE TABLE IF NOT EXISTS prescription_item (
    pres_item_id INT AUTO_INCREMENT PRIMARY KEY,
    prescription_id INT NOT NULL,
    medicine_id INT NOT NULL,
    dosage VARCHAR(50) NOT NULL, -- e.g. '1-0-1'
    duration_days INT NOT NULL,
    quantity_prescribed INT NOT NULL,
    CONSTRAINT fk_pres_item_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(prescription_id) ON DELETE CASCADE,
    CONSTRAINT fk_pres_item_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Sales Invoice Header
CREATE TABLE IF NOT EXISTS sales_invoice (
    invoice_id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id INT NULL, -- Nullable for Walk-in customers
    employee_id INT NULL,
    prescription_id INT NULL,
    invoice_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Paid', -- 'Paid', 'Partial', 'Unpaid'
    CONSTRAINT fk_invoice_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE SET NULL,
    CONSTRAINT fk_invoice_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE SET NULL,
    CONSTRAINT fk_invoice_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(prescription_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Sales Item Details
CREATE TABLE IF NOT EXISTS sales_item (
    sales_item_id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    medicine_id INT NOT NULL,
    batch_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_sales_item_invoice FOREIGN KEY (invoice_id) REFERENCES sales_invoice(invoice_id) ON DELETE CASCADE,
    CONSTRAINT fk_sales_item_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id) ON DELETE RESTRICT,
    CONSTRAINT fk_sales_item_batch FOREIGN KEY (batch_id) REFERENCES batch(batch_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Payment Table
CREATE TABLE IF NOT EXISTS payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    customer_id INT NULL,
    payment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    amount_paid DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- 'Cash', 'UPI', 'Card'
    transaction_ref VARCHAR(100),
    CONSTRAINT fk_payment_invoice FOREIGN KEY (invoice_id) REFERENCES sales_invoice(invoice_id) ON DELETE CASCADE,
    CONSTRAINT fk_payment_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- Indexes for High Performance Search & Lookups
-- --------------------------------------------------------------------
CREATE INDEX idx_medicine_name ON medicine(name);
CREATE INDEX idx_medicine_generic ON medicine(generic_name);
CREATE INDEX idx_batch_expiry ON batch(expiry_date);
CREATE INDEX idx_batch_no ON batch(batch_no);
CREATE INDEX idx_customer_phone ON customer(phone);
CREATE INDEX idx_po_number ON purchase_order(po_number);
CREATE INDEX idx_invoice_date ON sales_invoice(invoice_date);
CREATE INDEX idx_ledger_date ON stock_ledger(transaction_date);
