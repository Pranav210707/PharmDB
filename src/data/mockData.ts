import { Medicine, Customer, Doctor, Supplier, Employee, SaleInvoice, PurchaseOrder, Prescription, StockLedgerEntry, NotificationItem } from '../types/pharmacy';

export const initialMedicines: Medicine[] = [
  {
    id: 'MED-001',
    name: 'Augmentin 625 Duo',
    genericName: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
    category: 'Antibiotics',
    hsnCode: '30041010',
    gstRate: 12,
    reorderLevel: 25,
    manufacturer: 'GlaxoSmithKline',
    unit: 'Strip of 10 Tabs',
    batches: [
      { id: 'B-001A', batchNo: 'AUG2409', expiryDate: '2026-11-04', mrp: 215.50, costPrice: 172.00, currentStock: 8, rackLocation: 'Rack A-01' },
      { id: 'B-001B', batchNo: 'AUG2501', expiryDate: '2027-04-15', mrp: 220.00, costPrice: 175.00, currentStock: 45, rackLocation: 'Rack A-01' }
    ]
  },
  {
    id: 'MED-002',
    name: 'Dolo 650 Tablet',
    genericName: 'Paracetamol (650mg)',
    category: 'Analgesics',
    hsnCode: '30049060',
    gstRate: 12,
    reorderLevel: 50,
    manufacturer: 'Micro Labs Ltd',
    unit: 'Strip of 15 Tabs',
    batches: [
      { id: 'B-002A', batchNo: 'DOL2601', expiryDate: '2027-10-10', mrp: 34.00, costPrice: 22.00, currentStock: 120, rackLocation: 'Rack B-03' },
      { id: 'B-002B', batchNo: 'DOL2410', expiryDate: '2026-11-12', mrp: 32.50, costPrice: 21.00, currentStock: 14, rackLocation: 'Rack B-03' }
    ]
  },
  {
    id: 'MED-003',
    name: 'Pan 40 Tablet',
    genericName: 'Pantoprazole (40mg)',
    category: 'Antacids',
    hsnCode: '30049099',
    gstRate: 12,
    reorderLevel: 30,
    manufacturer: 'Alkem Laboratories',
    unit: 'Strip of 15 Tabs',
    batches: [
      { id: 'B-003A', batchNo: 'PAN2411', expiryDate: '2026-11-02', mrp: 165.00, costPrice: 128.00, currentStock: 6, rackLocation: 'Rack C-02' },
      { id: 'B-003B', batchNo: 'PAN2506', expiryDate: '2027-08-20', mrp: 168.00, costPrice: 130.00, currentStock: 50, rackLocation: 'Rack C-02' }
    ]
  },
  {
    id: 'MED-004',
    name: 'Benadryl Cough Syrup (100ml)',
    genericName: 'Diphenhydramine + Ammonium Chloride + Sodium Citrate',
    category: 'Syrups',
    hsnCode: '30049032',
    gstRate: 12,
    reorderLevel: 20,
    manufacturer: 'Johnson & Johnson',
    unit: 'Bottle 100ml',
    batches: [
      { id: 'B-004A', batchNo: 'BEN2410', expiryDate: '2026-11-18', mrp: 135.00, costPrice: 98.00, currentStock: 5, rackLocation: 'Rack D-04' },
      { id: 'B-004B', batchNo: 'BEN2503', expiryDate: '2027-06-30', mrp: 140.00, costPrice: 102.00, currentStock: 35, rackLocation: 'Rack D-04' }
    ]
  },
  {
    id: 'MED-005',
    name: 'Telma 40 Tablet',
    genericName: 'Telmisartan (40mg)',
    category: 'Cardiology',
    hsnCode: '30049079',
    gstRate: 12,
    reorderLevel: 25,
    manufacturer: 'Glenmark Pharmaceuticals',
    unit: 'Strip of 15 Tabs',
    batches: [
      { id: 'B-005A', batchNo: 'TEL2508', expiryDate: '2027-09-15', mrp: 235.00, costPrice: 180.00, currentStock: 60, rackLocation: 'Rack E-01' }
    ]
  },
  {
    id: 'MED-006',
    name: 'Glycomet 500 SR',
    genericName: 'Metformin Hydrochloride (500mg)',
    category: 'Diabetes',
    hsnCode: '30049081',
    gstRate: 12,
    reorderLevel: 40,
    manufacturer: 'USV Pvt Ltd',
    unit: 'Strip of 20 Tabs',
    batches: [
      { id: 'B-006A', batchNo: 'GLY2411', expiryDate: '2026-11-28', mrp: 48.00, costPrice: 32.00, currentStock: 18, rackLocation: 'Rack E-05' },
      { id: 'B-006B', batchNo: 'GLY2509', expiryDate: '2027-11-10', mrp: 52.00, costPrice: 35.00, currentStock: 95, rackLocation: 'Rack E-05' }
    ]
  },
  {
    id: 'MED-007',
    name: 'Azithral 500 Tablet',
    genericName: 'Azithromycin (500mg)',
    category: 'Antibiotics',
    hsnCode: '30041020',
    gstRate: 12,
    reorderLevel: 20,
    manufacturer: 'Alembic Pharmaceuticals',
    unit: 'Strip of 5 Tabs',
    batches: [
      { id: 'B-007A', batchNo: 'AZI2410', expiryDate: '2026-11-08', mrp: 124.00, costPrice: 92.00, currentStock: 4, rackLocation: 'Rack A-03' },
      { id: 'B-007B', batchNo: 'AZI2504', expiryDate: '2027-05-12', mrp: 128.00, costPrice: 95.00, currentStock: 40, rackLocation: 'Rack A-03' }
    ]
  },
  {
    id: 'MED-008',
    name: 'Calcirol Sachet (60,000 IU)',
    genericName: 'Cholecalciferol (Vitamin D3)',
    category: 'Vitamins',
    hsnCode: '30045010',
    gstRate: 12,
    reorderLevel: 30,
    manufacturer: 'Cadila Pharmaceuticals',
    unit: 'Box of 4 Sachets',
    batches: [
      { id: 'B-008A', batchNo: 'CAL2502', expiryDate: '2027-03-31', mrp: 198.00, costPrice: 145.00, currentStock: 55, rackLocation: 'Rack F-02' }
    ]
  },
  {
    id: 'MED-009',
    name: 'Cetzine 10mg Tablet',
    genericName: 'Cetirizine Hydrochloride (10mg)',
    category: 'Analgesics',
    hsnCode: '30049045',
    gstRate: 12,
    reorderLevel: 25,
    manufacturer: 'Dr. Reddy Laboratories',
    unit: 'Strip of 10 Tabs',
    batches: [
      { id: 'B-009A', batchNo: 'CET2411', expiryDate: '2026-11-20', mrp: 42.00, costPrice: 28.00, currentStock: 7, rackLocation: 'Rack B-01' },
      { id: 'B-009B', batchNo: 'CET2510', expiryDate: '2027-10-05', mrp: 45.00, costPrice: 30.00, currentStock: 80, rackLocation: 'Rack B-01' }
    ]
  },
  {
    id: 'MED-010',
    name: 'Betadine 10% Ointment (20g)',
    genericName: 'Povidone Iodine (10% w/w)',
    category: 'Dermatology',
    hsnCode: '30049090',
    gstRate: 12,
    reorderLevel: 15,
    manufacturer: 'Win-Medicare',
    unit: 'Tube 20g',
    batches: [
      { id: 'B-010A', batchNo: 'BET2504', expiryDate: '2027-04-18', mrp: 85.00, costPrice: 62.00, currentStock: 28, rackLocation: 'Rack G-01' }
    ]
  }
];

export const initialCustomers: Customer[] = [
  { id: 'CUST-001', name: 'Rajesh Mehra', phone: '9823412345', email: 'rajesh.m@gmail.com', address: '14/B Green Avenue, Indiranagar', loyaltyPoints: 120, totalVisits: 14 },
  { id: 'CUST-002', name: 'Sunita Sharma', phone: '9845198765', email: 'sunita.s@outlook.com', address: 'Plot 45, Defense Colony', loyaltyPoints: 85, totalVisits: 8 },
  { id: 'CUST-003', name: 'Ananya Rao', phone: '9731234567', email: 'ananya.rao@yahoo.com', address: 'Flat 302, Palm Meadows', loyaltyPoints: 240, totalVisits: 22 },
  { id: 'CUST-004', name: 'Vikram Singh', phone: '9811223344', address: 'Near Bus Depot, Ring Road', loyaltyPoints: 30, totalVisits: 3 },
  { id: 'CUST-005', name: 'Pooja Hegde', phone: '9988776655', address: 'Koramangala 4th Block', loyaltyPoints: 15, totalVisits: 2 }
];

export const initialDoctors: Doctor[] = [
  { id: 'DOC-001', name: 'Dr. Arun Kumar Verma', specialization: 'General Physician', regNo: 'KMC-48291', clinicHospital: 'City Health Clinic', phone: '9820011223' },
  { id: 'DOC-002', name: 'Dr. Priya S. Patel', specialization: 'Pulmonologist & Chest Specialist', regNo: 'MMC-73410', clinicHospital: 'Apollo Medical Center', phone: '9833445566' },
  { id: 'DOC-003', name: 'Dr. Sudhir Deshmukh', specialization: 'Cardiologist', regNo: 'KMC-19283', clinicHospital: 'Fortis Heart Institute', phone: '9819283746' },
  { id: 'DOC-004', name: 'Dr. Neha Kapoor', specialization: 'Pediatrician', regNo: 'DMC-55443', clinicHospital: 'Rainbow Children Hospital', phone: '9876543210' }
];

export const initialSuppliers: Supplier[] = [
  { id: 'SUP-001', name: 'Apollo Meditech Distributors', contactPerson: 'Suresh Patil', phone: '9822334455', email: 'orders@apollomeditech.in', gstin: '29ABCDE1234F1Z5', address: 'Warehouse #4, Electronic City Phase 1', outstandingBalance: 42500 },
  { id: 'SUP-002', name: 'Cipla LifeSciences Logistics', contactPerson: 'Ramesh Nair', phone: '9833112244', email: 'logistics@ciplalife.com', gstin: '29XYZAB5678C2Z1', address: 'Industrial Area, Peenya 2nd Stage', outstandingBalance: 18200 },
  { id: 'SUP-003', name: 'Sun Pharma Regional Wholesalers', contactPerson: 'Vikas Bansal', phone: '9844556677', email: 'supply@sunpharmaagency.com', gstin: '29QWERT9876P3Z4', address: 'Sector 3, HSR Layout Main Road', outstandingBalance: 65400 }
];

export const initialEmployees: Employee[] = [
  { id: 'EMP-001', name: 'Vikram Joshi (You)', role: 'Store Manager', phone: '9811223300', email: 'vikram.mgr@pharmdb.io', username: 'vikram_mgr', active: true },
  { id: 'EMP-002', name: 'Sneha Kulkarni', role: 'Pharmacist', phone: '9822446688', email: 'sneha.rx@pharmdb.io', username: 'sneha_rx', active: true },
  { id: 'EMP-003', name: 'Karthik Raja', role: 'Cashier', phone: '9833557799', email: 'karthik.pos@pharmdb.io', username: 'karthik_pos', active: true },
  { id: 'EMP-004', name: 'Deepak Rao', role: 'Admin', phone: '9844668800', email: 'deepak.admin@pharmdb.io', username: 'deepak_admin', active: true }
];

export const initialSalesInvoices: SaleInvoice[] = [
  {
    id: 'INV-2026-0891',
    invoiceNo: 'INV-0891',
    date: '2026-10-19T13:42:00',
    customerId: 'CUST-001',
    customerName: 'Rajesh Mehra',
    customerPhone: '9823412345',
    doctorId: 'DOC-001',
    doctorName: 'Dr. Arun Kumar Verma',
    prescriptionId: 'RX-9021',
    items: [
      { medicineId: 'MED-001', medicineName: 'Augmentin 625 Duo', category: 'Antibiotics', unit: 'Strip of 10 Tabs', batchId: 'B-001B', batchNo: 'AUG2501', expiryDate: '2027-04-15', mrp: 220.00, quantity: 2, gstRate: 12, maxStock: 45 },
      { medicineId: 'MED-003', medicineName: 'Pan 40 Tablet', category: 'Antacids', unit: 'Strip of 15 Tabs', batchId: 'B-003B', batchNo: 'PAN2506', expiryDate: '2027-08-20', mrp: 168.00, quantity: 1, gstRate: 12, maxStock: 50 }
    ],
    subtotal: 608.00,
    cgst: 36.48,
    sgst: 36.48,
    discount: 25.00,
    grandTotal: 655.96,
    paymentMode: 'UPI',
    paymentStatus: 'Paid',
    cashierName: 'Karthik Raja'
  },
  {
    id: 'INV-2026-0890',
    invoiceNo: 'INV-0890',
    date: '2026-10-19T12:15:00',
    customerId: 'CUST-002',
    customerName: 'Sunita Sharma',
    customerPhone: '9845198765',
    doctorId: 'DOC-002',
    doctorName: 'Dr. Priya S. Patel',
    prescriptionId: 'RX-9018',
    items: [
      { medicineId: 'MED-004', medicineName: 'Benadryl Cough Syrup (100ml)', category: 'Syrups', unit: 'Bottle 100ml', batchId: 'B-004B', batchNo: 'BEN2503', expiryDate: '2027-06-30', mrp: 140.00, quantity: 1, gstRate: 12, maxStock: 35 },
      { medicineId: 'MED-002', medicineName: 'Dolo 650 Tablet', category: 'Analgesics', unit: 'Strip of 15 Tabs', batchId: 'B-002A', batchNo: 'DOL2601', expiryDate: '2027-10-10', mrp: 34.00, quantity: 2, gstRate: 12, maxStock: 120 }
    ],
    subtotal: 208.00,
    cgst: 12.48,
    sgst: 12.48,
    discount: 10.00,
    grandTotal: 222.96,
    paymentMode: 'Cash',
    paymentStatus: 'Paid',
    cashierName: 'Vikram Joshi'
  },
  {
    id: 'INV-2026-0889',
    invoiceNo: 'INV-0889',
    date: '2026-10-19T11:05:00',
    customerId: 'walk-in',
    customerName: 'Walk-in Customer',
    customerPhone: 'N/A',
    items: [
      { medicineId: 'MED-008', medicineName: 'Calcirol Sachet (60,000 IU)', category: 'Vitamins', unit: 'Box of 4 Sachets', batchId: 'B-008A', batchNo: 'CAL2502', expiryDate: '2027-03-31', mrp: 198.00, quantity: 1, gstRate: 12, maxStock: 55 }
    ],
    subtotal: 198.00,
    cgst: 11.88,
    sgst: 11.88,
    discount: 0.00,
    grandTotal: 221.76,
    paymentMode: 'Card',
    paymentStatus: 'Paid',
    cashierName: 'Sneha Kulkarni'
  },
  {
    id: 'INV-2026-0888',
    invoiceNo: 'INV-0888',
    date: '2026-10-19T09:40:00',
    customerId: 'CUST-003',
    customerName: 'Ananya Rao',
    customerPhone: '9731234567',
    doctorId: 'DOC-003',
    doctorName: 'Dr. Sudhir Deshmukh',
    items: [
      { medicineId: 'MED-005', medicineName: 'Telma 40 Tablet', category: 'Cardiology', unit: 'Strip of 15 Tabs', batchId: 'B-005A', batchNo: 'TEL2508', expiryDate: '2027-09-15', mrp: 235.00, quantity: 2, gstRate: 12, maxStock: 60 },
      { medicineId: 'MED-006', medicineName: 'Glycomet 500 SR', category: 'Diabetes', unit: 'Strip of 20 Tabs', batchId: 'B-006B', batchNo: 'GLY2509', expiryDate: '2027-11-10', mrp: 52.00, quantity: 2, gstRate: 12, maxStock: 95 }
    ],
    subtotal: 574.00,
    cgst: 34.44,
    sgst: 34.44,
    discount: 30.00,
    grandTotal: 612.88,
    paymentMode: 'UPI',
    paymentStatus: 'Paid',
    cashierName: 'Karthik Raja'
  }
];

export const initialPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'PO-2026-104',
    poNumber: 'PO-104',
    supplierId: 'SUP-001',
    supplierName: 'Apollo Meditech Distributors',
    orderDate: '2026-10-18',
    status: 'Pending',
    totalCost: 18450.00,
    items: [
      { medicineId: 'MED-001', medicineName: 'Augmentin 625 Duo', batchNo: 'AUG2509', expiryDate: '2028-02-15', quantity: 50, costPrice: 175.00, mrp: 220.00, rackLocation: 'Rack A-01' },
      { medicineId: 'MED-007', medicineName: 'Azithral 500 Tablet', batchNo: 'AZI2510', expiryDate: '2028-01-20', quantity: 50, costPrice: 95.00, mrp: 128.00, rackLocation: 'Rack A-03' },
      { medicineId: 'MED-004', medicineName: 'Benadryl Cough Syrup (100ml)', batchNo: 'BEN2508', expiryDate: '2027-12-15', quantity: 45, costPrice: 102.00, mrp: 140.00, rackLocation: 'Rack D-04' }
    ]
  },
  {
    id: 'PO-2026-103',
    poNumber: 'PO-103',
    supplierId: 'SUP-002',
    supplierName: 'Cipla LifeSciences Logistics',
    orderDate: '2026-10-15',
    status: 'Received',
    receivedDate: '2026-10-17',
    totalCost: 14200.00,
    items: [
      { medicineId: 'MED-002', medicineName: 'Dolo 650 Tablet', batchNo: 'DOL2601', expiryDate: '2027-10-10', quantity: 200, costPrice: 22.00, mrp: 34.00, rackLocation: 'Rack B-03' },
      { medicineId: 'MED-003', medicineName: 'Pan 40 Tablet', batchNo: 'PAN2506', expiryDate: '2027-08-20', quantity: 75, costPrice: 130.00, mrp: 168.00, rackLocation: 'Rack C-02' }
    ]
  },
  {
    id: 'PO-2026-102',
    poNumber: 'PO-102',
    supplierId: 'SUP-003',
    supplierName: 'Sun Pharma Regional Wholesalers',
    orderDate: '2026-10-10',
    status: 'Received',
    receivedDate: '2026-10-12',
    totalCost: 22600.00,
    items: [
      { medicineId: 'MED-005', medicineName: 'Telma 40 Tablet', batchNo: 'TEL2508', expiryDate: '2027-09-15', quantity: 80, costPrice: 180.00, mrp: 235.00, rackLocation: 'Rack E-01' },
      { medicineId: 'MED-006', medicineName: 'Glycomet 500 SR', batchNo: 'GLY2509', expiryDate: '2027-11-10', quantity: 150, costPrice: 35.00, mrp: 52.00, rackLocation: 'Rack E-05' }
    ]
  }
];

export const initialPrescriptions: Prescription[] = [
  {
    id: 'RX-9021',
    prescriptionCode: 'RX-9021',
    date: '2026-10-19',
    patientName: 'Rajesh Mehra',
    patientAge: 48,
    patientGender: 'Male',
    patientPhone: '9823412345',
    doctorName: 'Dr. Arun Kumar Verma',
    doctorSpecialization: 'General Physician',
    diagnosis: 'Acute Bronchitis & Pharyngitis',
    status: 'Dispensed',
    items: [
      { medicineName: 'Augmentin 625 Duo', dosage: '1-0-1', timing: 'After Food', duration: '5 Days', quantity: 10 },
      { medicineName: 'Pan 40 Tablet', dosage: '1-0-0', timing: 'Before Food', duration: '5 Days', quantity: 5 },
      { medicineName: 'Dolo 650 Tablet', dosage: '1-0-1 (SOS)', timing: 'After Food', duration: '3 Days', quantity: 6 }
    ]
  },
  {
    id: 'RX-9022',
    prescriptionCode: 'RX-9022',
    date: '2026-10-19',
    patientName: 'Sunita Sharma',
    patientAge: 39,
    patientGender: 'Female',
    patientPhone: '9845198765',
    doctorName: 'Dr. Priya S. Patel',
    doctorSpecialization: 'Pulmonologist & Chest Specialist',
    diagnosis: 'Seasonal Allergic Cough & Rhinitis',
    status: 'New',
    items: [
      { medicineName: 'Benadryl Cough Syrup (100ml)', dosage: '10ml - 10ml - 10ml', timing: 'After Food', duration: '7 Days', quantity: 1 },
      { medicineName: 'Cetzine 10mg Tablet', dosage: '0-0-1', timing: 'After Food', duration: '5 Days', quantity: 5 }
    ]
  },
  {
    id: 'RX-9023',
    prescriptionCode: 'RX-9023',
    date: '2026-10-18',
    patientName: 'Vikram Singh',
    patientAge: 54,
    patientGender: 'Male',
    patientPhone: '9811223344',
    doctorName: 'Dr. Sudhir Deshmukh',
    doctorSpecialization: 'Cardiologist',
    diagnosis: 'Essential Hypertension Grade 1 & Borderline Glycemia',
    status: 'New',
    items: [
      { medicineName: 'Telma 40 Tablet', dosage: '1-0-0', timing: 'Before Food', duration: '30 Days', quantity: 30 },
      { medicineName: 'Glycomet 500 SR', dosage: '0-0-1', timing: 'After Food', duration: '30 Days', quantity: 30 }
    ]
  },
  {
    id: 'RX-9024',
    prescriptionCode: 'RX-9024',
    date: '2026-10-17',
    patientName: 'Ananya Rao',
    patientAge: 29,
    patientGender: 'Female',
    patientPhone: '9731234567',
    doctorName: 'Dr. Neha Kapoor',
    doctorSpecialization: 'Pediatrician / Family Med',
    diagnosis: 'Vitamin D Deficiency & Chronic Fatigue',
    status: 'Dispensed',
    items: [
      { medicineName: 'Calcirol Sachet (60,000 IU)', dosage: '1 sachet weekly in milk', timing: 'After Food', duration: '4 Weeks', quantity: 4 }
    ]
  }
];

export const initialStockLedger: StockLedgerEntry[] = [
  { id: 'LED-001', medicineId: 'MED-001', medicineName: 'Augmentin 625 Duo', batchNo: 'AUG2501', timestamp: '2026-10-19 13:42', type: 'SALE_OUT', quantityChange: -2, balanceAfter: 45, referenceNo: 'INV-0891', notes: 'Sold to Rajesh Mehra' },
  { id: 'LED-002', medicineId: 'MED-003', medicineName: 'Pan 40 Tablet', batchNo: 'PAN2506', timestamp: '2026-10-19 13:42', type: 'SALE_OUT', quantityChange: -1, balanceAfter: 50, referenceNo: 'INV-0891', notes: 'Sold to Rajesh Mehra' },
  { id: 'LED-003', medicineId: 'MED-004', medicineName: 'Benadryl Cough Syrup (100ml)', batchNo: 'BEN2503', timestamp: '2026-10-19 12:15', type: 'SALE_OUT', quantityChange: -1, balanceAfter: 35, referenceNo: 'INV-0890', notes: 'Sold to Sunita Sharma' },
  { id: 'LED-004', medicineId: 'MED-002', medicineName: 'Dolo 650 Tablet', batchNo: 'DOL2601', timestamp: '2026-10-19 12:15', type: 'SALE_OUT', quantityChange: -2, balanceAfter: 120, referenceNo: 'INV-0890', notes: 'Sold to Sunita Sharma' },
  { id: 'LED-005', medicineId: 'MED-002', medicineName: 'Dolo 650 Tablet', batchNo: 'DOL2601', timestamp: '2026-10-17 11:30', type: 'PURCHASE_IN', quantityChange: +200, balanceAfter: 122, referenceNo: 'PO-103', notes: 'Received from Cipla LifeSciences' },
  { id: 'LED-006', medicineId: 'MED-003', medicineName: 'Pan 40 Tablet', batchNo: 'PAN2506', timestamp: '2026-10-17 11:30', type: 'PURCHASE_IN', quantityChange: +75, balanceAfter: 51, referenceNo: 'PO-103', notes: 'Received from Cipla LifeSciences' },
  { id: 'LED-007', medicineId: 'MED-001', medicineName: 'Augmentin 625 Duo', batchNo: 'AUG2409', timestamp: '2026-10-16 16:00', type: 'ADJUSTMENT', quantityChange: -2, balanceAfter: 8, referenceNo: 'ADJ-0041', notes: 'Physical audit correction' }
];

export const initialNotifications: NotificationItem[] = [
  { id: 'NOTIF-1', title: 'Critical Expiry Alert', message: 'Pan 40 (Batch PAN2411) expires in 14 days (2 Nov 2026). 6 units remaining.', type: 'EXPIRY', timestamp: '10 mins ago', isRead: false, medicineId: 'MED-003' },
  { id: 'NOTIF-2', title: 'Low Stock Alert', message: 'Azithral 500 Tablet is below reorder level (4 units left in Batch AZI2410).', type: 'LOW_STOCK', timestamp: '25 mins ago', isRead: false, medicineId: 'MED-007' },
  { id: 'NOTIF-3', title: 'Expiring Soon Warning', message: 'Augmentin 625 (Batch AUG2409) expires in 16 days (4 Nov 2026).', type: 'EXPIRY', timestamp: '1 hour ago', isRead: false, medicineId: 'MED-001' },
  { id: 'NOTIF-4', title: 'Low Stock Alert', message: 'Benadryl Cough Syrup (Batch BEN2410) has only 5 units left.', type: 'LOW_STOCK', timestamp: '2 hours ago', isRead: true, medicineId: 'MED-004' }
];

export const salesTrend7Days = [
  { day: 'Mon (13th)', sales: 24200, orders: 48, profit: 5800 },
  { day: 'Tue (14th)', sales: 29800, orders: 56, profit: 7150 },
  { day: 'Wed (15th)', sales: 26500, orders: 51, profit: 6360 },
  { day: 'Thu (16th)', sales: 34100, orders: 67, profit: 8180 },
  { day: 'Fri (17th)', sales: 38900, orders: 74, profit: 9340 },
  { day: 'Sat (18th)', sales: 46200, orders: 88, profit: 11090 },
  { day: 'Sun (19th)', sales: 31750, orders: 62, profit: 7620 }
];

export const salesByCategory = [
  { name: 'Antibiotics', value: 38400, color: '#0ea5e9' },
  { name: 'Analgesics', value: 24800, color: '#10b981' },
  { name: 'Antacids', value: 18200, color: '#f59e0b' },
  { name: 'Cardiology', value: 26900, color: '#6366f1' },
  { name: 'Syrups', value: 14500, color: '#ec4899' },
  { name: 'Diabetes & Others', value: 22100, color: '#8b5cf6' }
];
