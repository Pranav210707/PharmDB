# 💊 PharmDB - MySQL Workbench Database Documentation

Welcome to the **MySQL Workbench** database architecture for **PharmDB** (Medical Store & Pharmacy Management ERP). This schema and procedural backend is specifically designed for regulatory compliance, real-time stock control, FEFO (First Expiring First Out) dispensing, and GST reporting.

---

## 📂 File Structure

```text
database/
├── pharmdb_mysql_workbench.sql     # ⚡ Single consolidated script ready for MySQL Workbench
└── README.md                       # Comprehensive schema documentation & execution guide
```

---

## ⚡ MySQL Workbench Quick Start Guide

### How to Run:
1. Open **MySQL Workbench** and connect to your MySQL Server instance (e.g. `Local instance 3306`).
2. Go to **File ➔ Open SQL Script...** (or press <kbd>Cmd</kbd> + <kbd>O</kbd> on Mac / <kbd>Ctrl</kbd> + <kbd>O</kbd> on Windows).
3. Select [`pharmdb_mysql_workbench.sql`](file:///Users/pranavpatel/Documents/PharmDB/database/pharmdb_mysql_workbench.sql).
4. Click the **Execute (Lightning Bolt ⚡)** button to run the entire script.
5. In the left **Schemas Navigator**, right-click and click **Refresh All**. You will see the new `pharmdb` schema with:
   * **15 Tables** with all Foreign Keys, Cascades, and Constraints
   * **7 Views** (`vw_current_stock`, `vw_low_stock_alerts`, `vw_expiring_medicines`, `vw_daily_sales_summary`, `vw_gstr1_tax_register`, `vw_profit_and_loss`, `vw_prescription_status`)
   * **Stored Procedures** (`sp_receive_purchase_order`, `sp_adjust_inventory_stock`, `sp_create_sales_invoice`, `sp_add_sales_item`, `sp_record_payment`, `sp_dispense_prescription_fefo`)
   * **Stored Functions** (`fn_get_batch_stock`, `fn_is_batch_saleable`, `fn_today_sales_revenue`, `fn_low_stock_count`, `fn_expiring_soon_count`)
   * **8 Triggers** for automated line-item calculations, drug expiry safety, real-time inventory deductions, and customer loyalty rewards!

---

## 🔗 Entity Relationship (ER) Model & Cardinality

The schema enforces strict referential integrity based on the following relationship map:

| Relationship | Cardinality | Enforcing Constraint |
|---|---|---|
| **Category ➔ Medicine** | 1 : N | `fk_medicine_category` |
| **Supplier ➔ Batch** | 1 : N | `fk_batch_supplier` |
| **Supplier ➔ Purchase Order** | 1 : N | `fk_po_supplier` |
| **Medicine ➔ Batch** | 1 : N | `fk_batch_medicine` |
| **Medicine ➔ Purchase Order** | 1 : N | `fk_po_medicine` |
| **Medicine ➔ Inventory** | 1 : N | `fk_inventory_medicine` |
| **Medicine ➔ Stock Ledger** | 1 : N | `fk_ledger_medicine` |
| **Medicine ➔ Prescription Item** | 1 : N | `fk_pres_item_medicine` |
| **Medicine ➔ Sales Item** | 1 : N | `fk_sales_item_medicine` |
| **Batch ➔ Inventory** | **1 : 1** | `uq_inventory_batch` (Unique on `batch_id`) |
| **Batch ➔ Sales Item** | 1 : N | `fk_sales_item_batch` |
| **Batch ➔ Stock Ledger** | 1 : N | `fk_ledger_batch` |
| **Customer ➔ Prescription** | 1 : N | `fk_prescription_customer` |
| **Customer ➔ Sales Invoice** | 1 : N | `fk_invoice_customer` (Nullable for Walk-ins) |
| **Customer ➔ Payment** | 1 : N | `fk_payment_customer` (Nullable for Walk-ins) |
| **Doctor ➔ Prescription** | 1 : N | `fk_prescription_doctor` |
| **Employee ➔ Sales Invoice** | 1 : N | `fk_invoice_employee` |
| **Employee ➔ Purchase Order** | 1 : N | `fk_po_employee` |
| **Prescription ➔ Prescription Item** | 1 : N | `fk_pres_item_prescription` (`ON DELETE CASCADE`) |
| **Sales Invoice ➔ Sales Item** | 1 : N | `fk_sales_item_invoice` (`ON DELETE CASCADE`) |
| **Sales Invoice ➔ Payment** | 1 : N | `fk_payment_invoice` (`ON DELETE CASCADE`) |
| **Sales Invoice ➔ Prescription** | **1 : 0..1** | `fk_invoice_prescription` (Optional prescription attachment) |

---

## 🗄️ Detailed Data Dictionary

### 1. Master Tables

#### `category`
* `category_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `name`: `VARCHAR(100) NOT NULL UNIQUE` - Therapeutic class name (e.g., Antibiotics, Analgesics).
* `description`: `TEXT` - Category details.
* `is_active`: `BOOLEAN NOT NULL DEFAULT TRUE` - Active state.

#### `medicine`
* `medicine_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `category_id`: `INT NOT NULL` - FK -> `category`.
* `name`: `VARCHAR(150) NOT NULL` - Brand/Trade name (e.g., Augmentin 625 Duo, Dolo 650).
* `generic_name`: `VARCHAR(255) NOT NULL` - Active pharmaceutical composition.
* `manufacturer`: `VARCHAR(150) NOT NULL` - Manufacturing pharmaceutical company.
* `hsn_code`: `VARCHAR(20)` - HSN code for GST tax filing.
* `gst_rate`: `DECIMAL(5, 2) NOT NULL DEFAULT 12.00` - Applicable GST percentage.
* `schedule_type`: `VARCHAR(20) NOT NULL DEFAULT 'OTC'` - Drug schedule (`'OTC'`, `'H'`, `'H1'`, `'G'`, `'X'`).
* `unit`: `VARCHAR(50) NOT NULL` - Package presentation (e.g., 'Strip of 10 Tabs', 'Bottle 100ml').
* `reorder_level`: `INT NOT NULL DEFAULT 20` - Stock threshold triggering replenishment alert.
* `is_active`: `BOOLEAN NOT NULL DEFAULT TRUE`

#### `supplier`
* `supplier_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `name`: `VARCHAR(150) NOT NULL` - Distributor / Wholesaler company name.
* `contact_person`: `VARCHAR(100)` - Representative name.
* `phone`: `VARCHAR(25) NOT NULL` - Contact number.
* `email`: `VARCHAR(100)` - Email address.
* `address`: `TEXT` - Warehouse/Office location.
* `gst_no`: `VARCHAR(25) UNIQUE` - Unique GSTIN identifier.
* `is_active`: `BOOLEAN NOT NULL DEFAULT TRUE`

#### `doctor`
* `doctor_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `name`: `VARCHAR(150) NOT NULL` - Registered physician name.
* `specialization`: `VARCHAR(100)` - Medical specialty.
* `license_no`: `VARCHAR(50) UNIQUE` - State medical council registration number.
* `phone`: `VARCHAR(25)` - Clinic contact.
* `clinic_address`: `TEXT` - Hospital or clinic address.
* `is_active`: `BOOLEAN NOT NULL DEFAULT TRUE`

#### `customer`
* `customer_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `name`: `VARCHAR(150) NOT NULL` - Patient or walk-in customer name.
* `phone`: `VARCHAR(25) NOT NULL UNIQUE` - Customer phone number.
* `email`: `VARCHAR(100)` - Customer email.
* `address`: `TEXT` - Residential address.
* `dob`: `DATE` - Date of birth.
* `gender`: `VARCHAR(20)` - `'Male'`, `'Female'`, `'Other'`.
* `loyalty_points`: `INT NOT NULL DEFAULT 0` - Accrued reward points (1 pt per ₹100 spent).
* `created_at`: `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`

#### `employee`
* `employee_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `name`: `VARCHAR(150) NOT NULL` - Staff member name.
* `role`: `VARCHAR(50) NOT NULL` - Role (`'Admin'`, `'Pharmacist'`, `'Cashier'`, `'Store Manager'`).
* `phone`: `VARCHAR(25)` - Contact phone.
* `email`: `VARCHAR(100)` - Email address.
* `username`: `VARCHAR(50) NOT NULL UNIQUE` - Login username.
* `password_hash`: `VARCHAR(255) NOT NULL` - Password hash.
* `is_active`: `BOOLEAN NOT NULL DEFAULT TRUE`

---

### 2. Inventory & Purchase Tables

#### `batch`
* `batch_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `medicine_id`: `INT NOT NULL` - FK -> `medicine`.
* `supplier_id`: `INT` - FK -> `supplier` (Nullable).
* `batch_no`: `VARCHAR(50) NOT NULL` - Manufacturer batch number (e.g., `AUG2501`).
* `mfg_date`: `DATE` - Manufacturing date.
* `expiry_date`: `DATE NOT NULL` - Expiration date.
* `cost_price`: `DECIMAL(12, 2) NOT NULL` - Purchase cost price.
* `mrp`: `DECIMAL(12, 2) NOT NULL` - Maximum Retail Price.
* `selling_price`: `DECIMAL(12, 2) NOT NULL` - Store selling price.

#### `purchase_order` (Combined Header & Item Table)
* `purchase_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `po_number`: `VARCHAR(50) NOT NULL` - PO code grouping multiple rows into one order (e.g., `PO-2026-001`).
* `supplier_id`: `INT NOT NULL` - FK -> `supplier`.
* `employee_id`: `INT NOT NULL` - FK -> `employee`.
* `medicine_id`: `INT NOT NULL` - FK -> `medicine`.
* `batch_no`: `VARCHAR(50)` - Batch code.
* `expiry_date`: `DATE` - Stated batch expiry date.
* `quantity`: `INT NOT NULL` - Units ordered.
* `cost_price`: `DECIMAL(12, 2) NOT NULL` - Purchase cost per unit.
* `total_cost`: `DECIMAL(14, 2) NOT NULL` - `quantity * cost_price` (Managed by trigger).
* `order_date`: `DATE NOT NULL DEFAULT (CURRENT_DATE)`
* `status`: `VARCHAR(20) NOT NULL DEFAULT 'Pending'` - `'Pending'`, `'Received'`, `'Cancelled'`.

#### `inventory` (Current Stock State)
* `inventory_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `medicine_id`: `INT NOT NULL` - FK -> `medicine`.
* `batch_id`: `INT NOT NULL UNIQUE` - FK -> `batch` (**UNIQUE**, enforces 1:1 Batch-to-Stock).
* `quantity_on_hand`: `INT NOT NULL DEFAULT 0` - Available saleable units (`>= 0`).
* `rack_location`: `VARCHAR(50)` - Shelf bin (e.g., `Rack A-01`).
* `last_updated`: `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`

#### `stock_ledger` (Audit History)
* `ledger_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `medicine_id`: `INT NOT NULL` - FK -> `medicine`.
* `batch_id`: `INT NOT NULL` - FK -> `batch`.
* `transaction_date`: `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`
* `transaction_type`: `VARCHAR(20) NOT NULL` - `'Sale'`, `'Purchase'`, `'Return'`, `'Damage'`, `'Adjustment'`.
* `reference_id`: `INT` - Associated `invoice_id` or `purchase_id`.
* `in_qty`: `INT NOT NULL DEFAULT 0`
* `out_qty`: `INT NOT NULL DEFAULT 0`
* `balance_after`: `INT NOT NULL` - Running balance after this transaction.

---

### 3. Prescription & Sales Tables

#### `prescription` (Header)
* `prescription_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `customer_id`: `INT NOT NULL` - FK -> `customer`.
* `doctor_id`: `INT NOT NULL` - FK -> `doctor`.
* `prescription_date`: `DATE NOT NULL DEFAULT (CURRENT_DATE)`
* `diagnosis`: `TEXT` - Clinical diagnosis.

#### `prescription_item` (Details)
* `pres_item_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `prescription_id`: `INT NOT NULL` - FK -> `prescription` (`ON DELETE CASCADE`).
* `medicine_id`: `INT NOT NULL` - FK -> `medicine`.
* `dosage`: `VARCHAR(50) NOT NULL` - Frequency (e.g., `1-0-1`, `10ml TDS`).
* `duration_days`: `INT NOT NULL DEFAULT 5`
* `quantity_prescribed`: `INT NOT NULL`

#### `sales_invoice` (Header)
* `invoice_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `customer_id`: `INT` - FK -> `customer` (Nullable for Walk-in).
* `employee_id`: `INT NOT NULL` - FK -> `employee` (Cashier).
* `prescription_id`: `INT` - FK -> `prescription` (Nullable 1:0..1).
* `invoice_date`: `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`
* `subtotal`: `DECIMAL(12, 2) NOT NULL DEFAULT 0.00`
* `discount_amount`: `DECIMAL(12, 2) NOT NULL DEFAULT 0.00`
* `tax_amount`: `DECIMAL(12, 2) NOT NULL DEFAULT 0.00`
* `grand_total`: `DECIMAL(12, 2) NOT NULL DEFAULT 0.00`
* `payment_status`: `VARCHAR(20) NOT NULL DEFAULT 'Paid'` - `'Paid'`, `'Partial'`, `'Unpaid'`.

#### `sales_item` (Details)
* `sales_item_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `invoice_id`: `INT NOT NULL` - FK -> `sales_invoice` (`ON DELETE CASCADE`).
* `medicine_id`: `INT NOT NULL` - FK -> `medicine`.
* `batch_id`: `INT NOT NULL` - FK -> `batch` (**CRITICAL**: exact batch dispensed).
* `quantity`: `INT NOT NULL` - Units sold.
* `unit_price`: `DECIMAL(12, 2) NOT NULL` - Selling price per unit.
* `line_total`: `DECIMAL(12, 2) NOT NULL` - `quantity * unit_price`.

#### `payment`
* `payment_id`: `INT AUTO_INCREMENT PRIMARY KEY`
* `invoice_id`: `INT NOT NULL` - FK -> `sales_invoice` (`ON DELETE CASCADE`).
* `customer_id`: `INT` - FK -> `customer` (Nullable for Walk-in).
* `payment_date`: `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`
* `amount_paid`: `DECIMAL(12, 2) NOT NULL`
* `payment_method`: `VARCHAR(20) NOT NULL` - `'Cash'`, `'UPI'`, `'Card'`, `'Net Banking'`.
* `transaction_ref`: `VARCHAR(100)` - Reference ID.

---

## ⚡ MySQL Triggers Architecture

1. **`trg_po_line_calc_insert` & `update`** (`BEFORE INSERT/UPDATE ON purchase_order`):
   * Auto-computes `total_cost = quantity * cost_price`.
2. **`trg_sales_item_line_calc_insert` & `update`** (`BEFORE INSERT/UPDATE ON sales_item`):
   * Auto-computes `line_total = quantity * unit_price`.
3. **`trg_prevent_expired_batch_sale`** (`BEFORE INSERT ON sales_item`):
   * Validates `batch.expiry_date >= CURDATE()`. If expired, terminates the transaction with:
     `SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'DRUG COMPLIANCE VIOLATION: Batch has expired.'`
4. **`trg_sales_item_stock_deduct`** (`AFTER INSERT ON sales_item`):
   * Verifies stock availability; signals error if insufficient.
   * Decrements `inventory.quantity_on_hand`.
   * Automatically writes a double-entry audit row into `stock_ledger` with the running balance.
5. **`trg_customer_loyalty_insert` & `update`** (`AFTER INSERT/UPDATE ON sales_invoice`):
   * When an invoice for a registered customer is marked `'Paid'`, awards 1 loyalty point per ₹100 spent.

---

## 🛠️ Stored Procedures & Functions

* **`sp_receive_purchase_order(p_po_number, p_rack_location)`**:
  Receives approved purchase order items, auto-registers batches, credits `inventory`, and logs `stock_ledger`.
* **`sp_adjust_inventory_stock(p_batch_id, p_adjustment_qty, p_adjustment_type, p_reference_id)`**:
  Handles physical inventory write-downs (damaged stock, expired goods, audit corrections) or returns.
* **`sp_create_sales_invoice`**, **`sp_add_sales_item`**, **`sp_record_payment`**:
  Modular POS billing procedures.
* **`sp_dispense_prescription_fefo`**:
  Automated prescription dispensing allocating the earliest expiring valid batch with sufficient stock (**FEFO**).
* **Stored Functions**:
  * `fn_get_batch_stock(p_batch_id)`
  * `fn_is_batch_saleable(p_batch_id)`
  * `fn_today_sales_revenue()`
  * `fn_low_stock_count()`
  * `fn_expiring_soon_count(p_days)`

---

## 📊 Analytical & Compliance Views

| View Name | Purpose |
|---|---|
| **`vw_current_stock`** | Real-time stock status, days-to-expiry countdown, cost valuation, and alert tags (`LOW_STOCK`, `CRITICAL_30_DAYS`, `EXPIRED`). |
| **`vw_low_stock_alerts`** | Fast filter for procurement identifying medicines below configured reorder levels with stock deficit. |
| **`vw_expiring_medicines`** | Critical compliance view showing batches expiring in ≤ 90 days with financial loss exposure and supplier contacts. |
| **`vw_daily_sales_summary`** | Aggregated daily turnover, discounts, GST, and tender breakdown (Cash vs UPI vs Card). |
| **`vw_gstr1_tax_register`** | Statutory GSTR-1 outward supply register with HSN codes, taxable base, CGST, and SGST amounts. |
| **`vw_profit_and_loss`** | Cost of Goods Sold (COGS) vs selling price margin and gross profit analysis per batch and per sale. |
| **`vw_prescription_status`** | Clinical tracking linking doctor prescriptions with dispensing fulfillment status. |

---

## 🧪 Sample Verification Queries in MySQL Workbench

```sql
-- 1. View Medicines Below Reorder Level
SELECT medicine_name, unit, reorder_level, total_stock_on_hand, reorder_deficit, primary_rack
FROM vw_low_stock_alerts;

-- 2. View Batches Expiring in Next 30 Days
SELECT medicine_name, batch_no, expiry_date, days_remaining, quantity_on_hand, alert_severity
FROM vw_expiring_medicines
WHERE days_remaining <= 30;

-- 3. Check GSTR-1 Tax Register
SELECT invoice_id, customer_name, medicine_name, hsn_code, line_total, gst_rate_pct, cgst_amount, sgst_amount
FROM vw_gstr1_tax_register;

-- 4. Check Store KPI Metrics
SELECT 
    fn_today_sales_revenue()   AS today_revenue,
    fn_low_stock_count()       AS low_stock_medicines,
    fn_expiring_soon_count(30) AS batches_expiring_30_days;
```
