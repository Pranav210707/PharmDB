export interface Batch {
  id: string;
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD
  mrp: number;
  costPrice: number;
  currentStock: number;
  rackLocation: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: 'Antibiotics' | 'Analgesics' | 'Syrups' | 'Cardiology' | 'Antacids' | 'Vitamins' | 'Diabetes' | 'Dermatology';
  hsnCode: string;
  gstRate: number; // e.g. 12 (%)
  reorderLevel: number;
  manufacturer: string;
  unit: string; // e.g. "Strip of 10", "Bottle 100ml", "10 Tablets"
  batches: Batch[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  loyaltyPoints: number;
  totalVisits: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  regNo: string;
  clinicHospital: string;
  phone: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  gstin: string;
  address: string;
  outstandingBalance: number;
}

export interface Employee {
  id: string;
  name: string;
  role: 'Pharmacist' | 'Cashier' | 'Store Manager' | 'Admin';
  phone: string;
  email: string;
  username: string;
  active: boolean;
}

export interface CartItem {
  medicineId: string;
  medicineName: string;
  category: string;
  unit: string;
  batchId: string;
  batchNo: string;
  expiryDate: string;
  mrp: number;
  quantity: number;
  gstRate: number;
  maxStock: number;
}

export interface StoreInfo {
  name: string;
  branch: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  dlNo: string;
}

export interface SaleInvoice {
  id: string;
  invoiceNo: string;
  date: string; // ISO string
  customerId: string;
  customerName: string;
  customerPhone: string;
  doctorId?: string;
  doctorName?: string;
  prescriptionId?: string;
  items: CartItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  discount: number; // in rupees
  grandTotal: number;
  paymentMode: 'Cash' | 'UPI' | 'Card';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  cashierName: string;
  employeeId?: string;
}

export interface StockLedgerEntry {
  id: string;
  medicineId: string;
  medicineName: string;
  batchNo: string;
  timestamp: string;
  type: 'PURCHASE_IN' | 'SALE_OUT' | 'ADJUSTMENT' | 'DAMAGE_RETURN';
  quantityChange: number; // + or -
  balanceAfter: number;
  referenceNo: string;
  notes: string;
}

export interface PurchaseOrderItem {
  medicineId: string;
  medicineName: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  mrp: number;
  rackLocation: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  items: PurchaseOrderItem[];
  totalCost: number;
  status: 'Pending' | 'Received' | 'Cancelled';
  receivedDate?: string;
}

export interface PrescriptionItem {
  medicineName: string;
  dosage: string; // e.g. "1-0-1"
  timing: 'After Food' | 'Before Food' | 'Anytime';
  duration: string; // e.g. "5 Days"
  quantity: number;
}

export interface Prescription {
  id: string;
  prescriptionCode: string;
  date: string;
  patientName: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  patientPhone: string;
  doctorName: string;
  doctorSpecialization: string;
  diagnosis: string;
  items: PrescriptionItem[];
  status: 'New' | 'Dispensed' | 'Partially Dispensed';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'EXPIRY' | 'LOW_STOCK' | 'SYSTEM';
  timestamp: string;
  isRead: boolean;
  medicineId?: string;
}
