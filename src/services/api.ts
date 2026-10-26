import { Customer, Doctor, Employee, Supplier } from '../types/pharmacy';

const API_BASE = '/api';

/**
 * Generic request helper with error handling
 */
async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson.message) errorMsg = errJson.message;
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

/* ====================================================================
   CUSTOMERS API
   ==================================================================== */

export async function fetchCustomers(): Promise<Customer[]> {
  const res = await apiRequest<{ success: boolean; data: any[] }>('/customers');
  if (!res.success || !Array.isArray(res.data)) return [];

  return res.data.map(row => ({
    id: `CUST-${String(row.customer_id).padStart(3, '0')}`,
    name: row.name,
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    loyaltyPoints: Number(row.loyalty_points) || 0,
    totalVisits: Number(row.total_visits) || 1
  }));
}

export async function createCustomerApi(customer: {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  loyaltyPoints?: number;
}): Promise<Customer> {
  const payload = {
    name: customer.name,
    phone: customer.phone,
    email: customer.email || null,
    address: customer.address || null,
    loyalty_points: customer.loyaltyPoints ?? 0
  };

  const res = await apiRequest<{
    success: boolean;
    customer_id: number;
    data: any;
    message: string;
  }>('/customers', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  const row = res.data || { customer_id: res.customer_id, ...payload };
  return {
    id: `CUST-${String(row.customer_id).padStart(3, '0')}`,
    name: row.name,
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    loyaltyPoints: Number(row.loyalty_points) || 0,
    totalVisits: Number(row.total_visits) || 1
  };
}

export async function deleteCustomerApi(id: string): Promise<boolean> {
  const numericId = id.replace(/\D/g, '');
  if (!numericId) return false;
  await apiRequest(`/customers/${numericId}`, { method: 'DELETE' });
  return true;
}

/* ====================================================================
   DOCTORS API
   ==================================================================== */

export async function fetchDoctors(): Promise<Doctor[]> {
  const res = await apiRequest<{ success: boolean; data: any[] }>('/doctors');
  if (!res.success || !Array.isArray(res.data)) return [];

  return res.data.map(row => ({
    id: `DOC-${String(row.doctor_id).padStart(3, '0')}`,
    name: row.name,
    specialization: row.specialization || 'General Physician',
    regNo: row.license_no || row.regNo || `MC-${row.doctor_id}`,
    clinicHospital: row.clinic_address || row.clinicHospital || 'City Care Hospital',
    phone: row.phone || '9800000000'
  }));
}

export async function createDoctorApi(doctor: {
  name: string;
  specialization: string;
  regNo?: string;
  clinicHospital?: string;
  phone?: string;
}): Promise<Doctor> {
  const payload = {
    name: doctor.name,
    specialization: doctor.specialization,
    license_no: doctor.regNo || null,
    clinic_address: doctor.clinicHospital || null,
    phone: doctor.phone || ''
  };

  const res = await apiRequest<{
    success: boolean;
    doctor_id: number;
    data: any;
    message: string;
  }>('/doctors', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  const row = res.data || { doctor_id: res.doctor_id, ...payload };
  return {
    id: `DOC-${String(row.doctor_id).padStart(3, '0')}`,
    name: row.name,
    specialization: row.specialization || 'General Physician',
    regNo: row.license_no || doctor.regNo || `MC-${row.doctor_id}`,
    clinicHospital: row.clinic_address || doctor.clinicHospital || 'City Care Hospital',
    phone: row.phone || doctor.phone || '9800000000'
  };
}

export async function deleteDoctorApi(id: string): Promise<boolean> {
  const numericId = id.replace(/\D/g, '');
  if (!numericId) return false;
  await apiRequest(`/doctors/${numericId}`, { method: 'DELETE' });
  return true;
}

/* ====================================================================
   EMPLOYEES API
   ==================================================================== */

export async function fetchEmployees(): Promise<Employee[]> {
  const res = await apiRequest<{ success: boolean; data: any[] }>('/employees');
  if (!res.success || !Array.isArray(res.data)) return [];

  return res.data.map(row => ({
    id: `EMP-${String(row.employee_id).padStart(3, '0')}`,
    name: row.name,
    role: (row.role || 'Pharmacist') as Employee['role'],
    phone: row.phone || '',
    email: row.email || '',
    username: row.username,
    active: Boolean(row.is_active ?? true)
  }));
}

export async function createEmployeeApi(employee: {
  name: string;
  role: Employee['role'];
  phone?: string;
  email?: string;
  username?: string;
  password?: string;
}): Promise<Employee> {
  const payload = {
    name: employee.name,
    role: employee.role,
    phone: employee.phone || '',
    email: employee.email || '',
    username: employee.username,
    password: employee.password || 'password123'
  };

  const res = await apiRequest<{
    success: boolean;
    employee_id: number;
    data: any;
    message: string;
  }>('/employees', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  const row = res.data || { employee_id: res.employee_id, ...payload };
  return {
    id: `EMP-${String(row.employee_id).padStart(3, '0')}`,
    name: row.name,
    role: (row.role || 'Pharmacist') as Employee['role'],
    phone: row.phone || '',
    email: row.email || '',
    username: row.username,
    active: Boolean(row.is_active ?? true)
  };
}

export async function deleteEmployeeApi(id: string): Promise<boolean> {
  const numericId = id.replace(/\D/g, '');
  if (!numericId) return false;
  await apiRequest(`/employees/${numericId}`, { method: 'DELETE' });
  return true;
}

/* ====================================================================
   SUPPLIERS API
   ==================================================================== */

export async function fetchSuppliers(): Promise<Supplier[]> {
  const res = await apiRequest<{ success: boolean; data: any[] }>('/suppliers');
  if (!res.success || !Array.isArray(res.data)) return [];

  return res.data.map(row => ({
    id: `SUP-${String(row.supplier_id).padStart(3, '0')}`,
    name: row.name,
    contactPerson: row.contact_person || '',
    phone: row.phone || '',
    email: row.email || '',
    gstin: row.gst_no || '',
    address: row.address || '',
    outstandingBalance: 0
  }));
}

export async function createSupplierApi(supplier: {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  gstin?: string;
  address?: string;
}): Promise<Supplier> {
  const payload = {
    name: supplier.name,
    contact_person: supplier.contactPerson || null,
    phone: supplier.phone || '',
    email: supplier.email || '',
    gst_no: supplier.gstin || null,
    address: supplier.address || ''
  };

  const res = await apiRequest<{
    success: boolean;
    supplier_id: number;
    data: any;
    message: string;
  }>('/suppliers', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  const row = res.data || { supplier_id: res.supplier_id, ...payload };
  return {
    id: `SUP-${String(row.supplier_id).padStart(3, '0')}`,
    name: row.name,
    contactPerson: row.contact_person || '',
    phone: row.phone || '',
    email: row.email || '',
    gstin: row.gst_no || '',
    address: row.address || '',
    outstandingBalance: 0
  };
}

/* ====================================================================
   HEALTH CHECK
   ==================================================================== */

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
