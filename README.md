# 💊 PharmDB - Medical Store & Pharmacy Management ERP

PharmDB is a modern, high-performance Pharmacy Management Dashboard and Point-of-Sale (POS) ERP built with **React**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Lucide React**. Designed specifically for retail pharmacies, clinical dispensaries, and wholesale pharmaceutical distributors.

---

## 🎨 Global Design System & Layout
* **Theme:** Clean, modern medical UI. Primary color: Medical Teal/Cyan (`#0ea5e9`), Background: Light Gray (`#f8fafc`).
* **Sidebar Navigation (Left):** Fixed, collapsible sidebar with live alert badges for Low Stock and Expiring medicines.
* **Top Header:** Global instant search across medicines and salts, live notification bell (low stock & critical expiry alerts), user profile dropdown, and a **Quick Bill** trigger (`F2` shortcut).
* **UI Components:** Clean Shadcn-inspired cards, tables, modals with modern web scroll containment, badges, and side-drawers.

---

## 📄 Implemented Pages & Features

### 1. 📊 Dashboard (Home)
* **Top KPI Cards:**
  * Today's Sales Amount (with day-over-day growth rate)
  * Total Orders Today (with average ticket size)
  * Low Stock Items (Interactive, redirects directly to Inventory Low Stock tab)
  * Expiring in 30 Days (Interactive, redirects directly to Inventory Expiring Soon tab)
* **Interactive Charts:**
  * **Sales Trend (Last 7 Days):** Smooth line chart built with Recharts showing daily billing revenue.
  * **Sales by Category:** Donut chart showing therapy class distribution (Antibiotics, Analgesics, Cardiology, Syrups, etc.).
* **Live Operational Tables:**
  * **Recent Sales Invoices:** Real-time billing transactions with instant thermal receipt generator.
  * **Critical Expiry Alerts:** Batches expiring within 30 days with days-left countdown.

### 2. 🧾 Billing / Point of Sale (POS) Screen
* **70% Left Panel (Item Entry & Fast Search):**
  * Real-time search bar for medicines and salts.
  * Hardware barcode scanner simulation.
  * Add Item Form: Batch selector with expiry date warning indicators, quantity increment/decrement, auto-filled pricing and subtotal preview.
  * Fast-moving medicines quick-add shortcuts.
* **30% Right Panel (Cart & Checkout):**
  * **Customer Selector:** One-click toggle between "Walk-in" and registered customers with loyalty points.
  * **Doctor / Prescription:** Optional dropdown to attach prescribing doctor and prescription ID.
  * **Interactive Cart:** Real-time quantity adjustments, unit price, and item removal.
  * **Tax & Totals:** Automatic CGST (6%), SGST (6%), and discount calculations.
  * **Payment Modes:** Instant buttons for **Cash**, **UPI / QR**, and **Card**.
  * **Thermal Invoice Generator:** "Complete Sale & Print Invoice" modal with store details, GSTIN, Drug License numbers, customer details, and thermal receipt layout (`window.print()` ready).

### 3. 📦 Inventory / Stock Management
* **Top Bar Tabs:**
  * **Current Stock:** All active batches and inventory units.
  * **Low Stock:** Items at or below configured reorder levels.
  * **Expiring Soon:** Batches expiring within 30 days (highlighted with red alert badge).
* **Search & Category Filters:** Fast search by brand, batch, composition, or rack location.
* **Stock Ledger Side Drawer:** Click **"View Ledger"** on any row to slide out a complete audit history (`PURCHASE_IN`, `SALE_OUT`, `ADJUSTMENT`, `DAMAGE_RETURN`) with balance progression.
* **Stock Adjustment Modal:** Perform manual audit adjustments (+ / -) with reason tracking.

### 4. 🚚 Purchases (Incoming Stock)
* **Combined PO Table:** PO Number, Supplier, Order Date, Medicine, Batch No, Qty, Cost, and Status (`Pending` / `Received`).
* **Filters:** Filter by supplier and status.
* **Create PO Modal:** Dynamic multi-row form to select supplier, add multiple medicines with batch, expiry date, quantity, cost price, and auto-calculated total cost.
* **Receive Stock Action:** Click **"Receive Stock"** to automatically credit items into current inventory and log a `PURCHASE_IN` ledger entry.

### 5. 🩺 Prescriptions (Rx)
* **Search:** Instant search by Patient Name, Doctor Name, or Rx ID.
* **Prescriptions Table:** Rx Code, Date, Patient, Doctor, Diagnosis, and Status.
* **View Modal:** Header information (Patient, Age, Doctor, Specialization, Clinical Diagnosis) and detailed table of Prescription Items (Medicine, Dosage e.g., `1-0-1`, Timing, Duration).
* **Load into POS:** One-click transfer of all prescribed medicines, patient, and doctor directly into POS billing screen!

### 6. 🗄️ Masters (Directory Data)
Tabbed CRUD interface for:
* **Medicines Master:** Brand Name, Generic Composition, Category, HSN Code, GST Rate, Reorder Level, and initial batch info.
* **Suppliers Master:** Company Name, Contact Person, Phone, Email, GSTIN, Address, Outstanding balance.
* **Customers Master:** Name, Phone, Address, Loyalty Points, Total Visits.
* **Doctors Master:** Name, Specialization, Medical Council Registration Number, Hospital/Clinic, Phone.
* **Employees / Staff Master:** Name, Role (Pharmacist, Cashier, Manager, Admin), Phone, Email, Login username.

### 7. 📈 Reports (Financial & Compliance)
* **Date Range Selector:** Today, This Week, This Month, Custom.
* **Report Modules:**
  * **Sales & Cashier Report:** Gross sales, taxable turnover, discount totals, payment mode breakdown (Cash vs UPI vs Card), and cashier filter.
  * **GST / Tax Filing Register:** GSTR-1 compliant outward supply register with Taxable Turnover, CGST (6%), SGST (6%), Total GST, and Grand Total.
  * **Profit & Loss Analysis:** Revenue vs Cost of Goods Sold (COGS), Gross Profit, Margin %, and itemized markup margin analysis.
* **Export Actions:**
  * **Export CSV:** Functional browser download of CSV data.
  * **Print / PDF:** Formatted print view.

---

## 🗄️ Database Architecture (MySQL Workbench)

The complete enterprise relational schema, procedural stored programs, automated triggers, analytical views, and seed data are available in the [`database/`](file:///Users/pranavpatel/Documents/PharmDB/database) directory:

* ⚡ **For MySQL Workbench:** Open and execute [`pharmdb_mysql_workbench.sql`](file:///Users/pranavpatel/Documents/PharmDB/database/pharmdb_mysql_workbench.sql) (One-click creation of 15 tables, 7 views, 8 triggers, stored procedures, functions, and comprehensive seed data).
* See the [Database Documentation](file:///Users/pranavpatel/Documents/PharmDB/database/README.md) for full ER diagrams, data dictionary, triggers, procedures, and sample queries.

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* npm (v9+)

### Installation
```bash
# Clone the repository
git clone <repo-url>
cd PharmDB

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```
