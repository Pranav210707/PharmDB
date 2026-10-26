import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { 
  Medicine, Batch, Customer, Doctor, Supplier, Employee, 
  SaleInvoice, PurchaseOrder, Prescription, StockLedgerEntry, 
  NotificationItem, CartItem, PurchaseOrderItem, StoreInfo 
} from '../types/pharmacy';
import { 
  initialMedicines, initialCustomers, initialDoctors, 
  initialSuppliers, initialEmployees, initialSalesInvoices, 
  initialPurchaseOrders, initialPrescriptions, initialStockLedger, 
  initialNotifications 
} from '../data/mockData';
import { isExpiringSoon } from '../utils/formatters';
import {
  fetchCustomers,
  createCustomerApi,
  deleteCustomerApi,
  fetchDoctors,
  createDoctorApi,
  deleteDoctorApi,
  fetchEmployees,
  createEmployeeApi,
  deleteEmployeeApi,
  fetchSuppliers,
  createSupplierApi,
  checkApiHealth
} from '../services/api';

export type NavigationPage = 'dashboard' | 'pos' | 'inventory' | 'purchases' | 'prescriptions' | 'masters' | 'reports';

interface PharmacyContextType {
  activePage: NavigationPage;
  setActivePage: (page: NavigationPage) => void;
  inventoryTab: 'current' | 'low' | 'expiring';
  setInventoryTab: (tab: 'current' | 'low' | 'expiring') => void;
  
  // Data
  medicines: Medicine[];
  customers: Customer[];
  doctors: Doctor[];
  suppliers: Supplier[];
  employees: Employee[];
  salesInvoices: SaleInvoice[];
  purchaseOrders: PurchaseOrder[];
  prescriptions: Prescription[];
  stockLedger: StockLedgerEntry[];
  notifications: NotificationItem[];
  isApiConnected: boolean | null;
  
  // POS Cart
  cart: CartItem[];
  selectedCustomer: Customer | null;
  setSelectedCustomer: (cust: Customer | null) => void;
  selectedDoctor: Doctor | null;
  setSelectedDoctor: (doc: Doctor | null) => void;
  selectedEmployee: Employee | null;
  setSelectedEmployee: (emp: Employee | null) => void;
  prescriptionRefId: string;
  setPrescriptionRefId: (id: string) => void;
  discountAmount: number;
  setDiscountAmount: (discount: number) => void;
  addToCart: (med: Medicine, batch: Batch, quantity?: number) => boolean;
  updateCartQty: (batchId: string, quantity: number) => void;
  removeFromCart: (batchId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMode: 'Cash' | 'UPI' | 'Card', employeeToUse?: Employee | null) => SaleInvoice | null;
  
  // Store Information
  storeInfo: StoreInfo;
  setStoreInfo: React.Dispatch<React.SetStateAction<StoreInfo>>;
  
  // Stock & Inventory Actions
  adjustStock: (medicineId: string, batchNo: string, delta: number, reason: string) => void;
  activeLedgerMedicineId: string | null;
  setActiveLedgerMedicineId: (id: string | null) => void;
  
  // Purchase Actions
  createPurchaseOrder: (supplierId: string, items: PurchaseOrderItem[]) => void;
  receivePurchaseOrder: (poId: string) => void;
  
  // Prescription Actions
  loadPrescriptionToPOS: (prescription: Prescription) => void;
  
  // Masters CRUD
  addMedicine: (medicine: Medicine) => void;
  updateMedicine: (id: string, medicine: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  addCustomer: (customer: Customer | Omit<Customer, 'id'>) => Promise<Customer>;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => Promise<void>;
  addDoctor: (doctor: Doctor | Omit<Doctor, 'id'>) => Promise<Doctor>;
  updateDoctor: (id: string, doctor: Partial<Doctor>) => void;
  deleteDoctor: (id: string) => Promise<void>;
  addSupplier: (supplier: Supplier | Omit<Supplier, 'id'>) => Promise<Supplier>;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  addEmployee: (employee: Employee | Omit<Employee, 'id'>) => Promise<Employee>;
  deleteEmployee: (id: string) => Promise<void>;
  
  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Sidebar state
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;

  // Modals
  activeInvoiceModal: SaleInvoice | null;
  setActiveInvoiceModal: (inv: SaleInvoice | null) => void;
  isQuickBillModalOpen: boolean;
  setIsQuickBillModalOpen: (open: boolean) => void;
  
  // KPI Metrics
  kpis: {
    todaySales: number;
    totalOrdersToday: number;
    lowStockCount: number;
    expiring30DaysCount: number;
  };
}

const PharmacyContext = createContext<PharmacyContextType | undefined>(undefined);

export const defaultStoreInfo: StoreInfo = {
  name: 'PharmDB Medico & General Store',
  branch: 'Main Branch (Counter #1)',
  address: 'Shop #12, Health Avenue, Medical Square, Bangalore - 560038',
  phone: '+91 98765 43210',
  email: 'contact@pharmdbmedico.com',
  gstin: '29ABCDE1234F1Z5',
  dlNo: 'KA-BLR-2024-9812'
};

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavigationPage>('dashboard');
  const [inventoryTab, setInventoryTab] = useState<'current' | 'low' | 'expiring'>('current');
  
  // Store info state (persisted in localStorage)
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() => {
    try {
      const cached = localStorage.getItem('pharmdb_store_info');
      if (cached) return JSON.parse(cached);
    } catch {}
    return defaultStoreInfo;
  });

  useEffect(() => {
    try {
      localStorage.setItem('pharmdb_store_info', JSON.stringify(storeInfo));
    } catch {}
  }, [storeInfo]);
  
  const [medicines, setMedicines] = useState<Medicine[]>(initialMedicines);
  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const cached = localStorage.getItem('pharmdb_customers');
      if (cached) return JSON.parse(cached);
    } catch {}
    return initialCustomers;
  });
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    try {
      const cached = localStorage.getItem('pharmdb_doctors');
      if (cached) return JSON.parse(cached);
    } catch {}
    return initialDoctors;
  });
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    try {
      const cached = localStorage.getItem('pharmdb_suppliers');
      if (cached) return JSON.parse(cached);
    } catch {}
    return initialSuppliers;
  });
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const cached = localStorage.getItem('pharmdb_employees');
      if (cached) return JSON.parse(cached);
    } catch {}
    return initialEmployees;
  });
  const [salesInvoices, setSalesInvoices] = useState<SaleInvoice[]>(initialSalesInvoices);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(initialPurchaseOrders);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(initialPrescriptions);
  const [stockLedger, setStockLedger] = useState<StockLedgerEntry[]>(initialStockLedger);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [isApiConnected, setIsApiConnected] = useState<boolean | null>(null);

  // Synchronize master directories with backend REST API and MySQL
  useEffect(() => {
    let isMounted = true;
    const syncFromDatabase = async () => {
      try {
        const isHealthy = await checkApiHealth();
        if (!isMounted) return;
        setIsApiConnected(isHealthy);

        if (isHealthy) {
          const [custList, docList, empList, supList] = await Promise.allSettled([
            fetchCustomers(),
            fetchDoctors(),
            fetchEmployees(),
            fetchSuppliers()
          ]);

          if (!isMounted) return;

          if (custList.status === 'fulfilled' && custList.value.length > 0) {
            setCustomers(custList.value);
            localStorage.setItem('pharmdb_customers', JSON.stringify(custList.value));
          }
          if (docList.status === 'fulfilled' && docList.value.length > 0) {
            setDoctors(docList.value);
            localStorage.setItem('pharmdb_doctors', JSON.stringify(docList.value));
          }
          if (empList.status === 'fulfilled' && empList.value.length > 0) {
            setEmployees(empList.value);
            localStorage.setItem('pharmdb_employees', JSON.stringify(empList.value));
          }
          if (supList.status === 'fulfilled' && supList.value.length > 0) {
            setSuppliers(supList.value);
            localStorage.setItem('pharmdb_suppliers', JSON.stringify(supList.value));
          }
        }
      } catch (err) {
        console.warn('API sync warning:', err);
      }
    };

    syncFromDatabase();
    return () => { isMounted = false; };
  }, []);
  
  // Sidebar state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // Cart & POS state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedEmployee, setSelectedEmployeeState] = useState<Employee | null>(null);

  const setSelectedEmployee = (emp: Employee | null) => {
    setSelectedEmployeeState(emp);
    if (emp) {
      try {
        localStorage.setItem('pharmdb_selected_cashier_id', emp.id);
      } catch {}
    }
  };

  // Sync selected employee with loaded employees
  useEffect(() => {
    if (employees.length > 0 && !selectedEmployee) {
      try {
        const cachedId = localStorage.getItem('pharmdb_selected_cashier_id');
        const match = cachedId ? employees.find(e => e.id === cachedId) : null;
        setSelectedEmployeeState(match || employees[0]);
      } catch {
        setSelectedEmployeeState(employees[0]);
      }
    }
  }, [employees, selectedEmployee]);

  const [prescriptionRefId, setPrescriptionRefId] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  
  // Modals & Drawers
  const [activeInvoiceModal, setActiveInvoiceModal] = useState<SaleInvoice | null>(null);
  const [activeLedgerMedicineId, setActiveLedgerMedicineId] = useState<string | null>(null);
  const [isQuickBillModalOpen, setIsQuickBillModalOpen] = useState<boolean>(false);

  // Cart operations
  const addToCart = (med: Medicine, batch: Batch, quantity = 1): boolean => {
    if (batch.currentStock <= 0) {
      alert(`Cannot add ${med.name} (Batch: ${batch.batchNo}): Out of stock!`);
      return false;
    }

    setCart(prev => {
      const existing = prev.find(item => item.batchId === batch.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > batch.currentStock) {
          alert(`Cannot add more than available stock (${batch.currentStock})!`);
          return prev;
        }
        return prev.map(item => item.batchId === batch.id ? { ...item, quantity: newQty } : item);
      } else {
        const newItem: CartItem = {
          medicineId: med.id,
          medicineName: med.name,
          category: med.category,
          unit: med.unit,
          batchId: batch.id,
          batchNo: batch.batchNo,
          expiryDate: batch.expiryDate,
          mrp: batch.mrp,
          quantity: Math.min(quantity, batch.currentStock),
          gstRate: med.gstRate,
          maxStock: batch.currentStock
        };
        return [...prev, newItem];
      }
    });
    return true;
  };

  const updateCartQty = (batchId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(batchId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.batchId === batchId) {
        if (quantity > item.maxStock) {
          alert(`Maximum available stock is ${item.maxStock}`);
          return { ...item, quantity: item.maxStock };
        }
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const removeFromCart = (batchId: string) => {
    setCart(prev => prev.filter(item => item.batchId !== batchId));
  };

  const clearCart = () => {
    setCart([]);
    setSelectedCustomer(null);
    setSelectedDoctor(null);
    setPrescriptionRefId('');
    setDiscountAmount(0);
  };

  // Complete Sale
  const completeSale = (paymentMode: 'Cash' | 'UPI' | 'Card', employeeToUse?: Employee | null): SaleInvoice | null => {
    if (cart.length === 0) return null;

    const subtotal = cart.reduce((sum, item) => sum + (item.mrp * item.quantity), 0);
    const totalGst = cart.reduce((sum, item) => {
      const itemTotal = item.mrp * item.quantity;
      return sum + (itemTotal * (item.gstRate / 100));
    }, 0);
    const cgst = totalGst / 2;
    const sgst = totalGst / 2;
    const grandTotal = Math.max(0, subtotal + totalGst - discountAmount);

    const activeCashier = employeeToUse || selectedEmployee || employees[0];
    const cashierName = activeCashier?.name || 'Staff Member';

    const invoiceNumber = `INV-${Math.floor(1000 + Math.random() * 9000)}`;
    const newInvoice: SaleInvoice = {
      id: `INV-2026-${invoiceNumber.split('-')[1]}`,
      invoiceNo: invoiceNumber,
      date: new Date().toISOString(),
      customerId: selectedCustomer?.id || 'walk-in',
      customerName: selectedCustomer?.name || 'Walk-in Customer',
      customerPhone: selectedCustomer?.phone || 'N/A',
      doctorId: selectedDoctor?.id,
      doctorName: selectedDoctor?.name,
      prescriptionId: prescriptionRefId || undefined,
      items: [...cart],
      subtotal,
      cgst,
      sgst,
      discount: discountAmount,
      grandTotal,
      paymentMode,
      paymentStatus: 'Paid',
      cashierName,
      employeeId: activeCashier?.id
    };

    // Deduct stock and record in stock ledger
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const ledgerAdditions: StockLedgerEntry[] = [];

    setMedicines(prevMeds => {
      return prevMeds.map(med => {
        const cartItemsForMed = cart.filter(ci => ci.medicineId === med.id);
        if (cartItemsForMed.length === 0) return med;

        const updatedBatches = med.batches.map(batch => {
          const matchCartItem = cartItemsForMed.find(ci => ci.batchId === batch.id);
          if (matchCartItem) {
            const newStock = Math.max(0, batch.currentStock - matchCartItem.quantity);
            ledgerAdditions.push({
              id: `LED-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              medicineId: med.id,
              medicineName: med.name,
              batchNo: batch.batchNo,
              timestamp: nowStr,
              type: 'SALE_OUT',
              quantityChange: -matchCartItem.quantity,
              balanceAfter: newStock,
              referenceNo: invoiceNumber,
              notes: `Sold to ${newInvoice.customerName}`
            });
            return { ...batch, currentStock: newStock };
          }
          return batch;
        });

        return { ...med, batches: updatedBatches };
      });
    });

    setStockLedger(prev => [...ledgerAdditions, ...prev]);
    setSalesInvoices(prev => [newInvoice, ...prev]);

    // Update customer loyalty if registered
    if (selectedCustomer) {
      setCustomers(prev => prev.map(c => {
        if (c.id === selectedCustomer.id) {
          return {
            ...c,
            loyaltyPoints: c.loyaltyPoints + Math.floor(grandTotal / 100),
            totalVisits: c.totalVisits + 1
          };
        }
        return c;
      }));
    }

    // Mark prescription as dispensed if attached
    if (prescriptionRefId) {
      setPrescriptions(prev => prev.map(p => {
        if (p.prescriptionCode === prescriptionRefId || p.id === prescriptionRefId) {
          return { ...p, status: 'Dispensed' };
        }
        return p;
      }));
    }

    clearCart();
    setActiveInvoiceModal(newInvoice);
    return newInvoice;
  };

  // Adjust Stock
  const adjustStock = (medicineId: string, batchNo: string, delta: number, reason: string) => {
    let medName = '';
    let newBal = 0;

    setMedicines(prev => prev.map(med => {
      if (med.id === medicineId) {
        medName = med.name;
        const updatedBatches = med.batches.map(b => {
          if (b.batchNo === batchNo) {
            newBal = Math.max(0, b.currentStock + delta);
            return { ...b, currentStock: newBal };
          }
          return b;
        });
        return { ...med, batches: updatedBatches };
      }
      return med;
    }));

    const newLedger: StockLedgerEntry = {
      id: `LED-${Date.now()}`,
      medicineId,
      medicineName: medName,
      batchNo,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      type: delta >= 0 ? 'ADJUSTMENT' : 'DAMAGE_RETURN',
      quantityChange: delta,
      balanceAfter: newBal,
      referenceNo: `ADJ-${Math.floor(100 + Math.random() * 900)}`,
      notes: reason
    };

    setStockLedger(prev => [newLedger, ...prev]);
  };

  // Create Purchase Order
  const createPurchaseOrder = (supplierId: string, items: PurchaseOrderItem[]) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    const totalCost = items.reduce((sum, item) => sum + (item.costPrice * item.quantity), 0);
    const newPO: PurchaseOrder = {
      id: `PO-2026-${Math.floor(105 + Math.random() * 890)}`,
      poNumber: `PO-${Math.floor(105 + Math.random() * 890)}`,
      supplierId,
      supplierName: supplier?.name || 'Authorized Supplier',
      orderDate: new Date().toISOString().split('T')[0],
      items,
      totalCost,
      status: 'Pending'
    };
    setPurchaseOrders(prev => [newPO, ...prev]);
  };

  // Receive Purchase Order
  const receivePurchaseOrder = (poId: string) => {
    const po = purchaseOrders.find(p => p.id === poId);
    if (!po || po.status === 'Received') return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const ledgerAdditions: StockLedgerEntry[] = [];

    setMedicines(prevMeds => {
      let updated = [...prevMeds];
      po.items.forEach(poItem => {
        const medIndex = updated.findIndex(m => m.id === poItem.medicineId || m.name.toLowerCase() === poItem.medicineName.toLowerCase());
        if (medIndex >= 0) {
          const med = updated[medIndex];
          const batchIndex = med.batches.findIndex(b => b.batchNo === poItem.batchNo);
          let newBatches = [...med.batches];
          let balance = 0;

          if (batchIndex >= 0) {
            const existingBatch = newBatches[batchIndex];
            balance = existingBatch.currentStock + poItem.quantity;
            newBatches[batchIndex] = {
              ...existingBatch,
              currentStock: balance,
              costPrice: poItem.costPrice,
              mrp: poItem.mrp
            };
          } else {
            balance = poItem.quantity;
            newBatches.push({
              id: `B-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
              batchNo: poItem.batchNo,
              expiryDate: poItem.expiryDate,
              mrp: poItem.mrp,
              costPrice: poItem.costPrice,
              currentStock: poItem.quantity,
              rackLocation: poItem.rackLocation || 'Rack A-01'
            });
          }

          updated[medIndex] = { ...med, batches: newBatches };

          ledgerAdditions.push({
            id: `LED-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
            medicineId: med.id,
            medicineName: med.name,
            batchNo: poItem.batchNo,
            timestamp: nowStr,
            type: 'PURCHASE_IN',
            quantityChange: poItem.quantity,
            balanceAfter: balance,
            referenceNo: po.poNumber,
            notes: `Received PO from ${po.supplierName}`
          });
        }
      });
      return updated;
    });

    setPurchaseOrders(prev => prev.map(p => {
      if (p.id === poId) {
        return { ...p, status: 'Received', receivedDate: new Date().toISOString().split('T')[0] };
      }
      return p;
    }));

    setStockLedger(prev => [...ledgerAdditions, ...prev]);
  };

  // Load prescription items into POS cart
  const loadPrescriptionToPOS = (prescription: Prescription) => {
    // Find matching customer or default
    const matchedCust = customers.find(c => c.name.toLowerCase() === prescription.patientName.toLowerCase() || c.phone === prescription.patientPhone);
    if (matchedCust) setSelectedCustomer(matchedCust);

    // Find matching doctor
    const matchedDoc = doctors.find(d => d.name.toLowerCase().includes(prescription.doctorName.toLowerCase()));
    if (matchedDoc) setSelectedDoctor(matchedDoc);

    setPrescriptionRefId(prescription.prescriptionCode);

    // Add prescription items to cart
    prescription.items.forEach(pItem => {
      // Find medicine
      const med = medicines.find(m => m.name.toLowerCase().includes(pItem.medicineName.toLowerCase()) || pItem.medicineName.toLowerCase().includes(m.name.toLowerCase()));
      if (med && med.batches.length > 0) {
        // Find best batch (with stock, earliest expiry)
        const validBatches = [...med.batches].filter(b => b.currentStock > 0).sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
        if (validBatches.length > 0) {
          addToCart(med, validBatches[0], pItem.quantity || 1);
        }
      }
    });

    setActivePage('pos');
  };

  // Masters CRUD
  const addMedicine = (medicine: Medicine) => setMedicines(prev => [medicine, ...prev]);
  const updateMedicine = (id: string, updated: Partial<Medicine>) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, ...updated } : m));
  };
  const deleteMedicine = (id: string) => setMedicines(prev => prev.filter(m => m.id !== id));

  const addCustomer = async (customer: Customer | Omit<Customer, 'id'>): Promise<Customer> => {
    try {
      const created = await createCustomerApi(customer);
      setCustomers(prev => {
        const updated = [created, ...prev.filter(c => c.id !== created.id)];
        localStorage.setItem('pharmdb_customers', JSON.stringify(updated));
        return updated;
      });
      return created;
    } catch (err) {
      console.warn('Database save failed, saving to local cache:', err);
      const fallback: Customer = {
        id: ('id' in customer && customer.id) ? customer.id : `CUST-${Math.floor(100 + Math.random() * 900)}`,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        loyaltyPoints: customer.loyaltyPoints || 0,
        totalVisits: ('totalVisits' in customer ? customer.totalVisits : 1) || 1
      };
      setCustomers(prev => {
        const updated = [fallback, ...prev.filter(c => c.id !== fallback.id)];
        localStorage.setItem('pharmdb_customers', JSON.stringify(updated));
        return updated;
      });
      return fallback;
    }
  };

  const updateCustomer = (id: string, updated: Partial<Customer>) => {
    setCustomers(prev => {
      const res = prev.map(c => c.id === id ? { ...c, ...updated } : c);
      localStorage.setItem('pharmdb_customers', JSON.stringify(res));
      return res;
    });
  };

  const deleteCustomer = async (id: string) => {
    try {
      await deleteCustomerApi(id);
    } catch (err) {
      console.warn('Database delete failed, deleting locally:', err);
    }
    setCustomers(prev => {
      const res = prev.filter(c => c.id !== id);
      localStorage.setItem('pharmdb_customers', JSON.stringify(res));
      return res;
    });
  };

  const addDoctor = async (doctor: Doctor | Omit<Doctor, 'id'>): Promise<Doctor> => {
    try {
      const created = await createDoctorApi(doctor);
      setDoctors(prev => {
        const updated = [created, ...prev.filter(d => d.id !== created.id)];
        localStorage.setItem('pharmdb_doctors', JSON.stringify(updated));
        return updated;
      });
      return created;
    } catch (err) {
      console.warn('Database save failed, saving to local cache:', err);
      const fallback: Doctor = {
        id: ('id' in doctor && doctor.id) ? doctor.id : `DOC-${Date.now().toString().slice(-4)}`,
        name: doctor.name.startsWith('Dr.') ? doctor.name : `Dr. ${doctor.name}`,
        specialization: doctor.specialization,
        regNo: doctor.regNo || '',
        clinicHospital: doctor.clinicHospital || '',
        phone: doctor.phone || ''
      };
      setDoctors(prev => {
        const updated = [fallback, ...prev.filter(d => d.id !== fallback.id)];
        localStorage.setItem('pharmdb_doctors', JSON.stringify(updated));
        return updated;
      });
      return fallback;
    }
  };

  const updateDoctor = (id: string, updated: Partial<Doctor>) => {
    setDoctors(prev => {
      const res = prev.map(d => d.id === id ? { ...d, ...updated } : d);
      localStorage.setItem('pharmdb_doctors', JSON.stringify(res));
      return res;
    });
  };

  const deleteDoctor = async (id: string) => {
    try {
      await deleteDoctorApi(id);
    } catch (err) {
      console.warn('Database delete failed, deleting locally:', err);
    }
    setDoctors(prev => {
      const res = prev.filter(d => d.id !== id);
      localStorage.setItem('pharmdb_doctors', JSON.stringify(res));
      return res;
    });
  };

  const addSupplier = async (supplier: Supplier | Omit<Supplier, 'id'>): Promise<Supplier> => {
    try {
      const created = await createSupplierApi(supplier);
      setSuppliers(prev => {
        const updated = [created, ...prev.filter(s => s.id !== created.id)];
        localStorage.setItem('pharmdb_suppliers', JSON.stringify(updated));
        return updated;
      });
      return created;
    } catch (err) {
      console.warn('Database save failed, saving to local cache:', err);
      const fallback: Supplier = {
        id: ('id' in supplier && supplier.id) ? supplier.id : `SUP-${Date.now().toString().slice(-4)}`,
        name: supplier.name,
        contactPerson: supplier.contactPerson || '',
        phone: supplier.phone || '',
        email: supplier.email || '',
        gstin: supplier.gstin || '',
        address: supplier.address || '',
        outstandingBalance: supplier.outstandingBalance || 0
      };
      setSuppliers(prev => {
        const updated = [fallback, ...prev.filter(s => s.id !== fallback.id)];
        localStorage.setItem('pharmdb_suppliers', JSON.stringify(updated));
        return updated;
      });
      return fallback;
    }
  };

  const updateSupplier = (id: string, updated: Partial<Supplier>) => {
    setSuppliers(prev => {
      const res = prev.map(s => s.id === id ? { ...s, ...updated } : s);
      localStorage.setItem('pharmdb_suppliers', JSON.stringify(res));
      return res;
    });
  };

  const addEmployee = async (employee: Employee | Omit<Employee, 'id'>): Promise<Employee> => {
    try {
      const created = await createEmployeeApi(employee);
      setEmployees(prev => {
        const updated = [created, ...prev.filter(e => e.id !== created.id)];
        localStorage.setItem('pharmdb_employees', JSON.stringify(updated));
        return updated;
      });
      return created;
    } catch (err) {
      console.warn('Database save failed, saving to local cache:', err);
      const fallback: Employee = {
        id: ('id' in employee && employee.id) ? employee.id : `EMP-${Date.now().toString().slice(-4)}`,
        name: employee.name,
        role: employee.role,
        phone: employee.phone || '',
        email: employee.email || '',
        username: employee.username || '',
        active: employee.active ?? true
      };
      setEmployees(prev => {
        const updated = [fallback, ...prev.filter(e => e.id !== fallback.id)];
        localStorage.setItem('pharmdb_employees', JSON.stringify(updated));
        return updated;
      });
      return fallback;
    }
  };

  const deleteEmployee = async (id: string) => {
    try {
      await deleteEmployeeApi(id);
    } catch (err) {
      console.warn('Database delete failed, deleting locally:', err);
    }
    setEmployees(prev => {
      const res = prev.filter(e => e.id !== id);
      localStorage.setItem('pharmdb_employees', JSON.stringify(res));
      return res;
    });
  };

  // Notifications
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // Calculated KPIs
  const kpis = useMemo(() => {
    const todaySales = salesInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const totalOrdersToday = salesInvoices.length;

    let lowStockCount = 0;
    let expiring30DaysCount = 0;

    medicines.forEach(m => {
      const totalStock = m.batches.reduce((sum, b) => sum + b.currentStock, 0);
      if (totalStock <= m.reorderLevel) {
        lowStockCount++;
      }
      m.batches.forEach(b => {
        if (b.currentStock > 0 && isExpiringSoon(b.expiryDate, 30)) {
          expiring30DaysCount++;
        }
      });
    });

    return {
      todaySales,
      totalOrdersToday,
      lowStockCount,
      expiring30DaysCount
    };
  }, [salesInvoices, medicines]);

  return (
    <PharmacyContext.Provider
      value={{
        activePage,
        setActivePage,
        inventoryTab,
        setInventoryTab,
        medicines,
        customers,
        doctors,
        suppliers,
        employees,
        salesInvoices,
        purchaseOrders,
        prescriptions,
        stockLedger,
        notifications,
        cart,
        selectedCustomer,
        setSelectedCustomer,
        selectedDoctor,
        setSelectedDoctor,
        selectedEmployee,
        setSelectedEmployee,
        prescriptionRefId,
        setPrescriptionRefId,
        discountAmount,
        setDiscountAmount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        completeSale,
        storeInfo,
        setStoreInfo,
        adjustStock,
        activeLedgerMedicineId,
        setActiveLedgerMedicineId,
        createPurchaseOrder,
        receivePurchaseOrder,
        loadPrescriptionToPOS,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addDoctor,
        updateDoctor,
        deleteDoctor,
        addSupplier,
        updateSupplier,
        addEmployee,
        deleteEmployee,
        isApiConnected,
        markNotificationAsRead,
        markAllNotificationsRead,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        activeInvoiceModal,
        setActiveInvoiceModal,
        isQuickBillModalOpen,
        setIsQuickBillModalOpen,
        kpis
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacy = () => {
  const context = useContext(PharmacyContext);
  if (!context) {
    throw new Error('usePharmacy must be used within a PharmacyProvider');
  }
  return context;
};
