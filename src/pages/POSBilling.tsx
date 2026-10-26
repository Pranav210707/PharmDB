import React, { useState, useEffect } from 'react';
import { 
  Scan, 
  Search, 
  Plus, 
  Trash2, 
  User, 
  UserCheck,
  Stethoscope, 
  CreditCard, 
  Banknote, 
  QrCode, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Percent, 
  Printer, 
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Medicine, Batch } from '../types/pharmacy';
import { formatCurrency, formatDate, isExpiringSoon, getDaysToExpiry } from '../utils/formatters';

export const POSBilling: React.FC = () => {
  const { 
    medicines, 
    customers, 
    doctors, 
    employees,
    selectedEmployee,
    setSelectedEmployee,
    cart, 
    addToCart, 
    updateCartQty, 
    removeFromCart, 
    clearCart, 
    completeSale,
    selectedCustomer,
    setSelectedCustomer,
    selectedDoctor,
    setSelectedDoctor,
    prescriptionRefId,
    setPrescriptionRefId,
    discountAmount,
    setDiscountAmount
  } = usePharmacy();

  // Search & Item Entry state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMed, setSelectedMed] = useState<Medicine | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Card'>('Cash');
  const [barcodeNotification, setBarcodeNotification] = useState<string | null>(null);

  // Filter medicines for dropdown
  const searchResults = searchTerm.trim() === ''
    ? []
    : medicines.filter(m => 
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        m.genericName.toLowerCase().includes(searchTerm.toLowerCase())
      );

  // When a medicine is selected, default to the best batch (with stock, earliest expiry)
  const handleSelectMedicine = (med: Medicine) => {
    setSelectedMed(med);
    setSearchTerm(med.name);
    const availableBatches = med.batches.filter(b => b.currentStock > 0);
    if (availableBatches.length > 0) {
      setSelectedBatch(availableBatches[0]);
    } else if (med.batches.length > 0) {
      setSelectedBatch(med.batches[0]);
    } else {
      setSelectedBatch(null);
    }
    setQuantity(1);
  };

  const handleAddItemToBill = () => {
    if (!selectedMed || !selectedBatch) return;
    if (selectedBatch.currentStock <= 0) {
      alert('Selected batch is out of stock!');
      return;
    }
    const success = addToCart(selectedMed, selectedBatch, quantity);
    if (success) {
      // Reset entry form
      setSearchTerm('');
      setSelectedMed(null);
      setSelectedBatch(null);
      setQuantity(1);
    }
  };

  // Barcode Scanner simulation
  const handleSimulateScan = () => {
    const randomMed = medicines[Math.floor(Math.random() * medicines.length)];
    if (randomMed && randomMed.batches.length > 0) {
      const batch = randomMed.batches[0];
      addToCart(randomMed, batch, 1);
      setBarcodeNotification(`Scanned: ${randomMed.name} (Batch: ${batch.batchNo})`);
      setTimeout(() => setBarcodeNotification(null), 3500);
    }
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.mrp * item.quantity), 0);
  const totalGst = cart.reduce((sum, item) => {
    const itemTotal = item.mrp * item.quantity;
    return sum + (itemTotal * (item.gstRate / 100));
  }, 0);
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;
  const grandTotal = Math.max(0, subtotal + totalGst - discountAmount);

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Please add at least one medicine to the bill!');
      return;
    }
    completeSale(paymentMode, selectedEmployee);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Barcode scanner notification toast */}
      {barcodeNotification && (
        <div className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-lg flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-2">
            <Scan className="w-4 h-4" />
            <span>{barcodeNotification}</span>
          </div>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">Added to Bill</span>
        </div>
      )}

      {/* Main Split Layout: 70% Left for Item Entry, 30% Right for Cart & Checkout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LEFT SIDE (70% - lg:col-span-8) ================= */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* Item Search & Scan Banner */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Add Medicines to Bill</h2>
                <p className="text-xs text-slate-500">Scan barcode or search by brand name & active ingredient</p>
              </div>
              <button
                type="button"
                onClick={handleSimulateScan}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all active:scale-95 border border-slate-200"
                title="Simulate barcode scanner hardware event"
              >
                <Scan className="w-4 h-4 text-primary-600" />
                <span>Simulate Scan</span>
              </button>
            </div>

            {/* Large Search Bar */}
            <div className="relative">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Type medicine name (e.g., Augmentin, Dolo, Pan 40)..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    if (selectedMed && e.target.value !== selectedMed.name) {
                      setSelectedMed(null);
                      setSelectedBatch(null);
                    }
                  }}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 hover:border-primary-400 focus:border-primary-500 rounded-2xl text-base font-medium placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all"
                />
              </div>

              {/* Matching Medicines Dropdown */}
              {searchTerm && !selectedMed && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-30 max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {searchResults.map(med => {
                    const totalStock = med.batches.reduce((sum, b) => sum + b.currentStock, 0);
                    const isLow = totalStock <= med.reorderLevel;

                    return (
                      <div
                        key={med.id}
                        onClick={() => handleSelectMedicine(med)}
                        className="p-3.5 hover:bg-sky-50 cursor-pointer transition-colors flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">{med.name}</h4>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                              {med.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{med.genericName}</p>
                          <span className="text-[11px] text-slate-400 font-mono mt-0.5 inline-block">
                            HSN: {med.hsnCode} • GST: {med.gstRate}%
                          </span>
                        </div>

                        <div className="text-right">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            totalStock === 0
                              ? 'bg-rose-100 text-rose-700'
                              : isLow
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            Stock: {totalStock} {med.unit}
                          </span>
                          <p className="text-xs text-slate-400 mt-1">{med.batches.length} batch(es)</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add Item Form (Batch, Expiry, Qty, Price, Add Button) */}
            {selectedMed ? (
              <div className="p-5 bg-gradient-to-br from-sky-50/60 to-slate-50 border border-sky-200 rounded-2xl space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-sky-100 pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{selectedMed.name}</h3>
                    <p className="text-xs text-slate-600">{selectedMed.genericName} • {selectedMed.unit}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedMed(null);
                      setSelectedBatch(null);
                      setSearchTerm('');
                    }}
                    className="text-xs text-slate-400 hover:text-slate-600 underline"
                  >
                    Change Medicine
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  {/* Select Batch */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Select Batch</span>
                      {selectedBatch && isExpiringSoon(selectedBatch.expiryDate, 30) && (
                        <span className="text-[10px] text-rose-600 font-semibold flex items-center gap-0.5">
                          <AlertTriangle className="w-3 h-3" /> Expiring in {getDaysToExpiry(selectedBatch.expiryDate)}d
                        </span>
                      )}
                    </label>
                    <select
                      value={selectedBatch?.id || ''}
                      onChange={(e) => {
                        const batch = selectedMed.batches.find(b => b.id === e.target.value);
                        if (batch) setSelectedBatch(batch);
                      }}
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    >
                      {selectedMed.batches.map(b => (
                        <option key={b.id} value={b.id} disabled={b.currentStock <= 0}>
                          {b.batchNo} | Exp: {formatDate(b.expiryDate)} | Qty: {b.currentStock} {b.currentStock <= 0 ? '(OUT OF STOCK)' : ''} | MRP: ₹{b.mrp.toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Quantity
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-2.5 py-2 bg-white border border-r-0 border-slate-200 rounded-l-xl text-slate-700 hover:bg-slate-100"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={selectedBatch?.currentStock || 1}
                        value={quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          const max = selectedBatch?.currentStock || 999;
                          setQuantity(Math.min(Math.max(1, val), max));
                        }}
                        className="w-full py-2 bg-white border border-slate-200 text-center text-sm font-bold focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const max = selectedBatch?.currentStock || 999;
                          setQuantity(Math.min(quantity + 1, max));
                        }}
                        className="px-2.5 py-2 bg-white border border-l-0 border-slate-200 rounded-r-xl text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Price Auto-Filled & Add Button */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Subtotal
                    </label>
                    <div className="text-base font-extrabold text-slate-900 py-2">
                      {selectedBatch ? formatCurrency(selectedBatch.mrp * quantity) : '₹0.00'}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleAddItemToBill}
                    disabled={!selectedBatch || selectedBatch.currentStock <= 0}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-40 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-primary-500/20 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" /> Add to Bill
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-1">
                <Search className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">Select a medicine to view batch details & pricing</p>
                <p className="text-xs text-slate-400">Search above or scan a barcode from the package</p>
              </div>
            )}
          </div>

          {/* Quick Shortcuts / Frequently Dispensed Medicines */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-500" /> Fast-Moving Medicines (Quick Add)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {medicines.slice(0, 4).map(med => {
                const batch = med.batches.find(b => b.currentStock > 0);
                return (
                  <button
                    key={med.id}
                    onClick={() => {
                      if (batch) {
                        addToCart(med, batch, 1);
                      }
                    }}
                    disabled={!batch}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-primary-400 hover:bg-sky-50/50 text-left transition-all group disabled:opacity-40"
                  >
                    <p className="text-xs font-bold text-slate-900 group-hover:text-primary-700 truncate">
                      {med.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{med.category}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-700">₹{batch?.mrp.toFixed(2)}</span>
                      <span className="text-primary-600 font-semibold group-hover:translate-x-0.5 transition-transform">+ Add</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================= RIGHT SIDE (30% - lg:col-span-5 xl:col-span-4) ================= */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-4 sticky top-20">
            {/* Header: Cart & Reset */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs">
                  {cart.length}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Current Cart</h3>
                  <p className="text-[11px] text-slate-400">{cart.reduce((sum, i) => sum + i.quantity, 0)} items total</p>
                </div>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>

            {/* Billed By Employee (Staff selector) */}
            <div className="space-y-1.5 p-3 bg-gradient-to-r from-sky-50/60 to-slate-50 rounded-2xl border border-sky-100/80 shadow-2xs">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-primary-600" />
                  <span>Billed By (Employee) *</span>
                </label>
                {selectedEmployee && (
                  <span className="text-[10px] font-bold text-primary-700 bg-primary-100/80 px-2 py-0.5 rounded-md">
                    {selectedEmployee.role}
                  </span>
                )}
              </div>

              <select
                value={selectedEmployee?.id || ''}
                onChange={(e) => {
                  const emp = employees.find(emp => emp.id === e.target.value);
                  setSelectedEmployee(emp || null);
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                {employees.length === 0 ? (
                  <option value="">No employees available</option>
                ) : (
                  employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      👨‍⚕️ {emp.name} — {emp.role} {emp.phone ? `(${emp.phone})` : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Customer Details: Search existing or Walk-in */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-primary-600" /> Customer Details
                </span>
                {selectedCustomer && (
                  <button
                    onClick={() => setSelectedCustomer(null)}
                    className="text-[10px] text-slate-400 hover:text-slate-600 underline font-normal"
                  >
                    Set Walk-in
                  </button>
                )}
              </label>

              <select
                value={selectedCustomer?.id || 'walk-in'}
                onChange={(e) => {
                  if (e.target.value === 'walk-in') {
                    setSelectedCustomer(null);
                  } else {
                    const cust = customers.find(c => c.id === e.target.value);
                    if (cust) setSelectedCustomer(cust);
                  }
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="walk-in">🚶 Walk-in Customer (General)</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    👤 {c.name} ({c.phone}) - {c.loyaltyPoints} pts
                  </option>
                ))}
              </select>
            </div>

            {/* Doctor / Prescription (Optional) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-primary-600" /> Doctor & Rx (Optional)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={selectedDoctor?.id || ''}
                  onChange={(e) => {
                    const doc = doctors.find(d => d.id === e.target.value);
                    setSelectedDoctor(doc || null);
                  }}
                  className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="">Select Doctor...</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Rx ID (e.g. RX-9021)"
                  value={prescriptionRefId}
                  onChange={(e) => setPrescriptionRefId(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            {/* Cart Items Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">
                {cart.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    Cart is empty. Add medicines from the left panel.
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.batchId} className="p-3 hover:bg-slate-50 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 truncate">{item.medicineName}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Batch: {item.batchNo} • ₹{item.mrp.toFixed(2)}
                        </p>
                      </div>

                      {/* Qty +/- */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.batchId, item.quantity - 1)}
                          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold text-slate-700"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-bold text-slate-900">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.batchId, item.quantity + 1)}
                          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold text-slate-700"
                        >
                          +
                        </button>
                      </div>

                      {/* Item Total & Delete */}
                      <div className="text-right shrink-0">
                        <p className="font-extrabold text-slate-900">
                          {formatCurrency(item.mrp * item.quantity)}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.batchId)}
                          className="text-slate-300 hover:text-rose-500 text-[10px] mt-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Totals Summary */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (MRP):</span>
                <span className="font-semibold">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>CGST (6%):</span>
                <span>{formatCurrency(cgst)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>SGST (6%):</span>
                <span>{formatCurrency(sgst)}</span>
              </div>

              {/* Discount Input */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                <span className="text-slate-600 font-medium flex items-center gap-1">
                  <Percent className="w-3 h-3 text-emerald-600" /> Discount (₹):
                </span>
                <input
                  type="number"
                  min="0"
                  max={subtotal + totalGst}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-right font-bold text-emerald-700 focus:outline-none"
                />
              </div>

              {/* Grand Total */}
              <div className="flex justify-between items-baseline pt-2 border-t-2 border-slate-300 text-slate-900">
                <span className="text-sm font-extrabold">Grand Total:</span>
                <span className="text-xl font-black text-primary-700">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Select Payment Mode</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('Cash')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${
                    paymentMode === 'Cash'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Cash</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('UPI')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${
                    paymentMode === 'UPI'
                      ? 'bg-sky-50 border-primary-500 text-primary-700 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('Card')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${
                    paymentMode === 'Card'
                      ? 'bg-purple-50 border-purple-500 text-purple-700 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Card</span>
                </button>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              type="button"
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-sky-600 hover:from-primary-700 hover:to-sky-700 disabled:opacity-40 text-white py-3.5 rounded-2xl text-sm font-extrabold shadow-lg shadow-primary-500/25 transition-all active:scale-98"
            >
              <Printer className="w-4 h-4" />
              <span>Complete Sale & Print Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
