import React, { useState } from 'react';
import { 
  Pill, 
  Truck, 
  Users, 
  Stethoscope, 
  UserCheck, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  CheckCircle,
  Phone,
  Mail,
  Shield,
  MapPin,
  Hash,
  Percent
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Medicine, Customer, Doctor, Supplier, Employee } from '../types/pharmacy';
import { Modal } from '../components/common/Modal';
import { formatCurrency } from '../utils/formatters';

type MasterTab = 'medicines' | 'suppliers' | 'customers' | 'doctors' | 'employees';

export const Masters: React.FC = () => {
  const { 
    medicines, addMedicine, updateMedicine, deleteMedicine,
    suppliers, addSupplier, updateSupplier,
    customers, addCustomer, updateCustomer, deleteCustomer,
    doctors, addDoctor, updateDoctor, deleteDoctor,
    employees, addEmployee, deleteEmployee,
    isApiConnected
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<MasterTab>('medicines');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals state
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [isAddCustOpen, setIsAddCustOpen] = useState(false);
  const [isAddDocOpen, setIsAddDocOpen] = useState(false);
  const [isAddSupOpen, setIsAddSupOpen] = useState(false);
  const [isAddEmpOpen, setIsAddEmpOpen] = useState(false);

  // New Medicine form state
  const [newMed, setNewMed] = useState({
    name: '',
    genericName: '',
    category: 'Antibiotics' as Medicine['category'],
    hsnCode: '',
    gstRate: 12,
    reorderLevel: 10,
    manufacturer: '',
    unit: '',
    batchNo: '',
    expiryDate: '',
    mrp: 0,
    costPrice: 0,
    currentStock: 0,
    rackLocation: ''
  });

  // New Customer form state
  const [newCust, setNewCust] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    loyaltyPoints: 0
  });

  // New Doctor form state
  const [newDoc, setNewDoc] = useState({
    name: '',
    specialization: '',
    regNo: '',
    clinicHospital: '',
    phone: ''
  });

  // New Supplier form state
  const [newSup, setNewSup] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    gstin: '',
    address: ''
  });

  // New Employee form state
  const [newEmp, setNewEmp] = useState({
    name: '',
    role: 'Pharmacist' as Employee['role'],
    phone: '',
    email: '',
    username: ''
  });

  // Handlers
  const handleCreateMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.name) return;
    const medId = `MED-${Date.now().toString().slice(-4)}`;
    const created: Medicine = {
      id: medId,
      name: newMed.name,
      genericName: newMed.genericName,
      category: newMed.category,
      hsnCode: newMed.hsnCode,
      gstRate: newMed.gstRate,
      reorderLevel: newMed.reorderLevel,
      manufacturer: newMed.manufacturer,
      unit: newMed.unit,
      batches: [
        {
          id: `B-${Date.now()}`,
          batchNo: newMed.batchNo,
          expiryDate: newMed.expiryDate,
          mrp: newMed.mrp,
          costPrice: newMed.costPrice,
          currentStock: newMed.currentStock,
          rackLocation: newMed.rackLocation
        }
      ]
    };
    addMedicine(created);
    setIsAddMedOpen(false);
    setNewMed({
      name: '',
      genericName: '',
      category: 'Antibiotics',
      hsnCode: '',
      gstRate: 12,
      reorderLevel: 10,
      manufacturer: '',
      unit: '',
      batchNo: '',
      expiryDate: '',
      mrp: 0,
      costPrice: 0,
      currentStock: 0,
      rackLocation: ''
    });
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCust.name || !newCust.phone) return;
    setIsSubmitting(true);
    try {
      await addCustomer({
        name: newCust.name,
        phone: newCust.phone,
        email: newCust.email,
        address: newCust.address,
        loyaltyPoints: newCust.loyaltyPoints || 0,
        totalVisits: 1
      });
      setIsAddCustOpen(false);
      setNewCust({ name: '', phone: '', email: '', address: '', loyaltyPoints: 0 });
    } catch (err: any) {
      alert(`Error saving customer: ${err?.message || 'Please check input'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.name || !newDoc.specialization) return;
    setIsSubmitting(true);
    try {
      await addDoctor({
        name: newDoc.name.startsWith('Dr.') ? newDoc.name : `Dr. ${newDoc.name}`,
        specialization: newDoc.specialization,
        regNo: newDoc.regNo,
        clinicHospital: newDoc.clinicHospital,
        phone: newDoc.phone
      });
      setIsAddDocOpen(false);
      setNewDoc({ name: '', specialization: '', regNo: '', clinicHospital: '', phone: '' });
    } catch (err: any) {
      alert(`Error saving doctor: ${err?.message || 'Please check input'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSup.name) return;
    setIsSubmitting(true);
    try {
      await addSupplier({
        name: newSup.name,
        contactPerson: newSup.contactPerson,
        phone: newSup.phone,
        email: newSup.email,
        gstin: newSup.gstin,
        address: newSup.address,
        outstandingBalance: 0
      });
      setIsAddSupOpen(false);
      setNewSup({ name: '', contactPerson: '', phone: '', email: '', gstin: '', address: '' });
    } catch (err: any) {
      alert(`Error saving supplier: ${err?.message || 'Please check input'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.username) return;
    setIsSubmitting(true);
    try {
      await addEmployee({
        name: newEmp.name,
        role: newEmp.role,
        phone: newEmp.phone,
        email: newEmp.email,
        username: newEmp.username,
        active: true
      });
      setIsAddEmpOpen(false);
      setNewEmp({ name: '', role: 'Pharmacist', phone: '', email: '', username: '' });
    } catch (err: any) {
      alert(`Error saving employee: ${err?.message || 'Please check input'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Bar with Navigation Tabs */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-slate-100 rounded-2xl">
          <button
            onClick={() => { setActiveTab('medicines'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'medicines' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pill className="w-3.5 h-3.5 text-primary-600" />
            <span>Medicines ({medicines.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('suppliers'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'suppliers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-primary-600" />
            <span>Suppliers ({suppliers.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('customers'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'customers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-primary-600" />
            <span>Customers ({customers.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('doctors'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'doctors' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 text-primary-600" />
            <span>Doctors ({doctors.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('employees'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'employees' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-primary-600" />
            <span>Staff ({employees.length})</span>
          </button>
        </div>

        {/* Add Button depending on active tab */}
        <div>
          {activeTab === 'medicines' && (
            <button
              onClick={() => setIsAddMedOpen(true)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Medicine Master
            </button>
          )}
          {activeTab === 'suppliers' && (
            <button
              onClick={() => setIsAddSupOpen(true)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Distributor / Supplier
            </button>
          )}
          {activeTab === 'customers' && (
            <button
              onClick={() => setIsAddCustOpen(true)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Customer
            </button>
          )}
          {activeTab === 'doctors' && (
            <button
              onClick={() => setIsAddDocOpen(true)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Doctor
            </button>
          )}
          {activeTab === 'employees' && (
            <button
              onClick={() => setIsAddEmpOpen(true)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Employee / Staff
            </button>
          )}
        </div>
      </div>

      {/* Search Bar for current Master list */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={`Filter ${activeTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>
      </div>

      {/* Master Data Tables */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* TAB 1: MEDICINES */}
        {activeTab === 'medicines' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Medicine & Composition</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">HSN Code</th>
                  <th className="p-4 text-center">GST Rate</th>
                  <th className="p-4 text-center">Reorder Level</th>
                  <th className="p-4">Batches</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {medicines
                  .filter(m => 
                    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    m.hsnCode.includes(searchQuery)
                  )
                  .map(med => (
                    <tr key={med.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{med.name}</div>
                        <div className="text-[11px] text-slate-500 font-normal">{med.genericName}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{med.unit} • {med.manufacturer}</span>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {med.category}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-slate-700">{med.hsnCode}</td>
                      <td className="p-4 text-center font-bold text-slate-800">{med.gstRate}%</td>
                      <td className="p-4 text-center font-bold text-amber-700">{med.reorderLevel} units</td>
                      <td className="p-4 font-mono text-slate-600">{med.batches.length} batch(es)</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Delete ${med.name} from directory?`)) {
                              deleteMedicine(med.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: SUPPLIERS */}
        {activeTab === 'suppliers' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Supplier Name</th>
                  <th className="p-4">Contact Person</th>
                  <th className="p-4">Phone & Email</th>
                  <th className="p-4">GSTIN</th>
                  <th className="p-4">Address</th>
                  <th className="p-4 text-right">Outstanding (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {suppliers
                  .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.gstin.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(sup => (
                    <tr key={sup.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-bold text-slate-900">{sup.name}</td>
                      <td className="p-4 text-slate-700">{sup.contactPerson}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-slate-700 font-medium">
                          <Phone className="w-3 h-3 text-slate-400" /> {sup.phone}
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 text-[11px]">
                          <Mail className="w-3 h-3 text-slate-400" /> {sup.email}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-700">{sup.gstin}</td>
                      <td className="p-4 text-slate-600">{sup.address}</td>
                      <td className="p-4 text-right font-bold text-slate-900">{formatCurrency(sup.outstandingBalance)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Address</th>
                  <th className="p-4 text-center">Loyalty Points</th>
                  <th className="p-4 text-center">Total Visits</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {customers
                  .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.phone.includes(searchQuery))
                  .map(cust => (
                    <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-bold text-slate-900">{cust.name}</td>
                      <td className="p-4 font-mono text-slate-700">{cust.phone}</td>
                      <td className="p-4 text-slate-600">{cust.address || 'N/A'}</td>
                      <td className="p-4 text-center font-bold text-primary-700">
                        <span className="bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                          {cust.loyaltyPoints} pts
                        </span>
                      </td>
                      <td className="p-4 text-center font-bold text-slate-800">{cust.totalVisits} visits</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Delete customer ${cust.name}?`)) {
                              deleteCustomer(cust.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Delete customer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: DOCTORS */}
        {activeTab === 'doctors' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Doctor Name</th>
                  <th className="p-4">Specialization</th>
                  <th className="p-4">Medical Reg No</th>
                  <th className="p-4">Hospital / Clinic</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {doctors
                  .filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.specialization.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(doc => (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-bold text-slate-900">{doc.name}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {doc.specialization}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-semibold text-slate-700">{doc.regNo}</td>
                      <td className="p-4 text-slate-700">{doc.clinicHospital}</td>
                      <td className="p-4 font-mono text-slate-600">{doc.phone}</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Delete doctor ${doc.name}?`)) {
                              deleteDoctor(doc.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Delete doctor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 5: EMPLOYEES */}
        {activeTab === 'employees' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Staff Name</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Phone & Email</th>
                  <th className="p-4">Login Username</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {employees
                  .filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase()) || e.role.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(emp => (
                    <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-bold text-slate-900">{emp.name}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-50 text-primary-700 border border-sky-100">
                          {emp.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-slate-800 font-medium">{emp.phone}</div>
                        <div className="text-[11px] text-slate-400">{emp.email}</div>
                      </td>
                      <td className="p-4 font-mono text-slate-700">@{emp.username}</td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3" /> Active
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Deactivate employee ${emp.name}?`)) {
                              deleteEmployee(emp.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Deactivate employee"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD MEDICINE */}
      <Modal
        isOpen={isAddMedOpen}
        onClose={() => setIsAddMedOpen(false)}
        title="Add Medicine Master"
        subtitle="Register drug master profile with HSN code, GST rate, and initial batch"
        maxWidth="2xl"
      >
        <form onSubmit={handleCreateMedicine} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Name *</label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Augmentin 625 Duo"
                value={newMed.name}
                onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                name="category"
                value={newMed.category}
                onChange={(e) => setNewMed({ ...newMed, category: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                {['Antibiotics', 'Analgesics', 'Syrups', 'Cardiology', 'Antacids', 'Vitamins', 'Diabetes', 'Dermatology'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Generic Name / Composition</label>
            <input
              type="text"
              name="generic_name"
              placeholder="e.g. Amoxicillin (500mg) + Clavulanic Acid (125mg)"
              value={newMed.genericName}
              onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Manufacturer</label>
              <input
                type="text"
                name="manufacturer"
                placeholder="e.g. GlaxoSmithKline"
                value={newMed.manufacturer}
                onChange={(e) => setNewMed({ ...newMed, manufacturer: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit of Measure</label>
              <input
                type="text"
                name="unit"
                placeholder="e.g. Strip of 10 Tabs, Bottle 100ml"
                value={newMed.unit}
                onChange={(e) => setNewMed({ ...newMed, unit: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">HSN Code</label>
              <input
                type="text"
                name="hsn_code"
                placeholder="e.g. 30041010"
                value={newMed.hsnCode}
                onChange={(e) => setNewMed({ ...newMed, hsnCode: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GST Rate (%)</label>
              <input
                type="number"
                name="gst_rate"
                value={newMed.gstRate}
                onChange={(e) => setNewMed({ ...newMed, gstRate: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reorder Level</label>
              <input
                type="number"
                name="reorder_level"
                value={newMed.reorderLevel}
                onChange={(e) => setNewMed({ ...newMed, reorderLevel: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Initial Batch Information</h5>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Batch No</label>
                <input
                  type="text"
                  name="batch_no"
                  placeholder="e.g. AUG2601"
                  value={newMed.batchNo}
                  onChange={(e) => setNewMed({ ...newMed, batchNo: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Expiry Date</label>
                <input
                  type="date"
                  name="expiry_date"
                  value={newMed.expiryDate}
                  onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Stock Qty</label>
                <input
                  type="number"
                  name="current_stock"
                  value={newMed.currentStock}
                  onChange={(e) => setNewMed({ ...newMed, currentStock: parseInt(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Cost Price (₹)</label>
                <input
                  type="number"
                  name="cost_price"
                  step="0.5"
                  value={newMed.costPrice}
                  onChange={(e) => setNewMed({ ...newMed, costPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">MRP (₹)</label>
                <input
                  type="number"
                  name="mrp"
                  step="0.5"
                  value={newMed.mrp}
                  onChange={(e) => setNewMed({ ...newMed, mrp: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Rack Location</label>
                <input
                  type="text"
                  name="rack_location"
                  placeholder="e.g. Rack B-02"
                  value={newMed.rackLocation}
                  onChange={(e) => setNewMed({ ...newMed, rackLocation: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddMedOpen(false)}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-xs"
            >
              Save Medicine Master
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: ADD SUPPLIER */}
      <Modal
        isOpen={isAddSupOpen}
        onClose={() => setIsAddSupOpen(false)}
        title="Add Pharmaceutical Supplier"
        subtitle="Register an authorized distributor or warehouse"
        maxWidth="md"
      >
        <form onSubmit={handleCreateSupplier} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Agency Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Apex Pharma Distributors"
              value={newSup.name}
              onChange={(e) => setNewSup({ ...newSup, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Person</label>
              <input
                type="text"
                name="contact_person"
                placeholder="e.g. Ramesh Kumar"
                value={newSup.contactPerson}
                onChange={(e) => setNewSup({ ...newSup, contactPerson: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="e.g. 9845011223"
                value={newSup.phone}
                onChange={(e) => setNewSup({ ...newSup, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="e.g. orders@apexpharma.com"
                value={newSup.email}
                onChange={(e) => setNewSup({ ...newSup, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GSTIN Number</label>
              <input
                type="text"
                name="gst_no"
                placeholder="e.g. 29AABCA1234F1Z5"
                value={newSup.gstin}
                onChange={(e) => setNewSup({ ...newSup, gstin: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address / Warehouse</label>
            <input
              type="text"
              name="address"
              placeholder="e.g. Plot 45, Peenya Industrial Area, Bengaluru"
              value={newSup.address}
              onChange={(e) => setNewSup({ ...newSup, address: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setIsAddSupOpen(false)} className="px-4 py-2 border rounded-xl text-xs text-slate-600">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs">
              {isSubmitting ? 'Saving...' : 'Save Supplier'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: ADD CUSTOMER */}
      <Modal
        isOpen={isAddCustOpen}
        onClose={() => setIsAddCustOpen(false)}
        title="Add Customer Profile"
        subtitle="Register patient for loyalty points and prescription history"
        maxWidth="md"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Suresh Raina"
              value={newCust.name}
              onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="text"
                name="phone"
                required
                placeholder="e.g. 9876543210"
                value={newCust.phone}
                onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="e.g. suresh.r@gmail.com"
                value={newCust.email}
                onChange={(e) => setNewCust({ ...newCust, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address / Landmark</label>
              <input
                type="text"
                name="address"
                placeholder="e.g. Flat 402, Green Acres Apt, Koramangala"
                value={newCust.address}
                onChange={(e) => setNewCust({ ...newCust, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Loyalty Points</label>
              <input
                type="number"
                name="loyalty_points"
                value={newCust.loyaltyPoints}
                onChange={(e) => setNewCust({ ...newCust, loyaltyPoints: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-primary-700"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setIsAddCustOpen(false)} className="px-4 py-2 border rounded-xl text-xs text-slate-600">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs">
              {isSubmitting ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 4: ADD DOCTOR */}
      <Modal
        isOpen={isAddDocOpen}
        onClose={() => setIsAddDocOpen(false)}
        title="Add Doctor Directory"
        subtitle="Register prescribing physician with medical registration number"
        maxWidth="md"
      >
        <form onSubmit={handleCreateDoctor} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Doctor Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Dr. Arvind Joshi, MD"
              value={newDoc.name}
              onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specialization *</label>
              <input
                type="text"
                name="specialization"
                required
                placeholder="e.g. General Physician"
                value={newDoc.specialization}
                onChange={(e) => setNewDoc({ ...newDoc, specialization: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Medical Reg No</label>
              <input
                type="text"
                name="license_no"
                placeholder="e.g. KMC-45902"
                value={newDoc.regNo}
                onChange={(e) => setNewDoc({ ...newDoc, regNo: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="e.g. 9886012345"
                value={newDoc.phone}
                onChange={(e) => setNewDoc({ ...newDoc, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Clinic / Hospital Name</label>
              <input
                type="text"
                name="clinic_address"
                placeholder="e.g. City Care Clinic, Main Road"
                value={newDoc.clinicHospital}
                onChange={(e) => setNewDoc({ ...newDoc, clinicHospital: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setIsAddDocOpen(false)} className="px-4 py-2 border rounded-xl text-xs text-slate-600">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs">
              {isSubmitting ? 'Saving...' : 'Save Doctor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 5: ADD EMPLOYEE */}
      <Modal
        isOpen={isAddEmpOpen}
        onClose={() => setIsAddEmpOpen(false)}
        title="Add Staff Member"
        subtitle="Create user access for cashiers, pharmacists, and managers"
        maxWidth="md"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Pooja Nair"
              value={newEmp.name}
              onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role *</label>
              <select
                name="role"
                value={newEmp.role}
                onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                {['Pharmacist', 'Cashier', 'Store Manager', 'Admin'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Login Username *</label>
              <input
                type="text"
                name="username"
                required
                placeholder="e.g. pooja"
                value={newEmp.username}
                onChange={(e) => setNewEmp({ ...newEmp, username: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="e.g. 9123456789"
                value={newEmp.phone}
                onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="e.g. pooja@pharmdb.local"
                value={newEmp.email}
                onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setIsAddEmpOpen(false)} className="px-4 py-2 border rounded-xl text-xs text-slate-600">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs">
              {isSubmitting ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
