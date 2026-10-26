# 💊 PharmDB - Backend REST API Server

Node.js + Express.js backend REST API server connecting **PharmDB** to **MySQL 8.0+**.

---

## 🏗️ Features & Architecture 

* **Framework:** Node.js (ES Modules) & Express.js
* **Database Driver:** `mysql2/promise` with Connection Pooling (ACID transaction-safe)
* **Cross-Origin Resource Sharing (CORS):** Enabled for Vite Frontend (`http://localhost:5173`)
* **Tables Implemented:** Full relational implementation of all 15 tables from the DBMS blueprint.

---

## 🚀 Quick Setup Guide

### 1. Configure MySQL Credentials
Open `server/.env` and update your MySQL password:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=pharmdb
```

### 2. Initialize Database & Tables (One-click)
Run the automated schema & seed initializer:
```bash
npm run db:init
```
This will:
1. Connect to MySQL.
2. Create the `pharmdb` database if not present.
3. Execute `db/schema.sql` (creating all 15 tables, indexes, and foreign keys).
4. Populate `db/seed.sql` with initial medicines, categories, suppliers, doctors, batches, and inventory.

### 3. Start Development Server
```bash
npm run dev
```
The server will boot on `http://localhost:5000`.

---

## 📡 API Endpoints Overview

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **System** | `GET` | `/api/health` | Service health status |
| **Dashboard** | `GET` | `/api/dashboard/stats` | KPI metrics, 7-day sales trend, category split, expiry alerts |
| **Medicines** | `GET` | `/api/medicines` | All medicines with category names & aggregated stock |
| | `POST` | `/api/medicines` | Add a new medicine |
| | `PUT` | `/api/medicines/:id` | Update medicine details |
| | `DELETE` | `/api/medicines/:id` | Soft delete / deactivate medicine |
| **Batches** | `GET` | `/api/batches` | List batches with inventory and days to expiry |
| | `POST` | `/api/batches` | Create batch + initialize 1:1 inventory record |
| **Inventory** | `GET` | `/api/inventory` | Filter by `?status=all`, `low`, or `expiring` |
| | `POST` | `/api/inventory/adjust` | Atomic stock adjustment with `stock_ledger` audit |
| | `GET` | `/api/inventory/ledger/:medicineId` | Full audit trail for a medicine |
| **POS Sales** | `POST` | `/api/sales/checkout` | **ACID Transaction**: validates stock, creates invoice, deducts inventory, writes ledger, records payment |
| | `GET` | `/api/sales` | List recent invoices |
| | `GET` | `/api/sales/:id` | Full invoice receipt breakdown with items for printing |
| **Purchases** | `GET` | `/api/purchases` | List purchase orders |
| | `POST` | `/api/purchases` | Create purchase orders |
| | `POST` | `/api/purchases/:id/receive` | Receive stock, create/update batch, update inventory & ledger |
| **Prescriptions**| `GET` | `/api/prescriptions` | List prescriptions with patient & doctor |
| | `GET` | `/api/prescriptions/:id` | Prescription header + prescription items |
| | `POST` | `/api/prescriptions` | Create prescription |
| **Categories** | `GET` / `POST` | `/api/categories` | Master categories CRUD |
| **Suppliers** | `GET` / `POST` | `/api/suppliers` | Master suppliers CRUD |
| **Doctors** | `GET` / `POST` | `/api/doctors` | Master doctors CRUD |
| **Customers** | `GET` / `POST` | `/api/customers` | Master customers CRUD (with phone lookup) |
| **Employees** | `GET` / `POST` | `/api/employees` | Master employees & login (`/api/employees/login`) |
| **Reports** | `GET` | `/api/reports/sales` | Turnover and payment method breakdown |
| | `GET` | `/api/reports/gst` | GSTR-1 compliant tax filing register |
| | `GET` | `/api/reports/profit-loss` | Revenue vs COGS margin analysis |
