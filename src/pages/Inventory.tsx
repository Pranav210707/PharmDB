import React, { useState } from 'react';
import { 
  Package, 
  AlertTriangle, 
  Clock, 
  SlidersHorizontal, 
  Search, 
  History, 
  Plus, 
  Filter,
  CheckCircle2,
  MapPin,
  Calendar
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate, isExpiringSoon, isExpired, getDaysToExpiry } from '../utils/formatters';
import { AdjustStockModal } from '../components/inventory/AdjustStockModal';

export const Inventory: React.FC = () => {
  const { 
    medicines, 
    inventoryTab, 
    setInventoryTab, 
    setActiveLedgerMedicineId 
  } = usePharmacy();

  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustDefaultMedId, setAdjustDefaultMedId] = useState<string | undefined>();

  // Extract all batches flattened with their parent medicine
  interface FlatStockRow {
    medicineId: string;
    medicineName: string;
    genericName: string;
    category: string;
    unit: string;
    reorderLevel: number;
    batchId: string;
    batchNo: string;
    expiryDate: string;
    rackLocation: string;
    currentStock: number;
    mrp: number;
    costPrice: number;
    isLowStock: boolean;
    isExpiring: boolean;
    isPastExpiry: boolean;
    daysToExpiry: number;
  }

  const flattenedRows: FlatStockRow[] = [];

  medicines.forEach(med => {
    const totalStock = med.batches.reduce((sum, b) => sum + b.currentStock, 0);
    const isLowStock = totalStock <= med.reorderLevel;

    med.batches.forEach(b => {
      const expiring = isExpiringSoon(b.expiryDate, 30);
      const expired = isExpired(b.expiryDate);
      const daysLeft = getDaysToExpiry(b.expiryDate);

      flattenedRows.push({
        medicineId: med.id,
        medicineName: med.name,
        genericName: med.genericName,
        category: med.category,
        unit: med.unit,
        reorderLevel: med.reorderLevel,
        batchId: b.id,
        batchNo: b.batchNo,
        expiryDate: b.expiryDate,
        rackLocation: b.rackLocation,
        currentStock: b.currentStock,
        mrp: b.mrp,
        costPrice: b.costPrice,
        isLowStock,
        isExpiring: expiring,
        isPastExpiry: expired,
        daysToExpiry: daysLeft
      });
    });
  });

  // Filter based on active tab
  let tabFiltered = flattenedRows;
  if (inventoryTab === 'low') {
    tabFiltered = flattenedRows.filter(r => r.isLowStock || r.currentStock <= 10);
  } else if (inventoryTab === 'expiring') {
    tabFiltered = flattenedRows.filter(r => r.isExpiring || r.isPastExpiry);
  }

  // Filter based on search & category
  const finalFiltered = tabFiltered.filter(row => {
    const matchesSearch = searchFilter.trim() === '' || 
      row.medicineName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      row.genericName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      row.batchNo.toLowerCase().includes(searchFilter.toLowerCase()) ||
      row.rackLocation.toLowerCase().includes(searchFilter.toLowerCase());

    const matchesCat = categoryFilter === 'All' || row.category === categoryFilter;

    return matchesSearch && matchesCat;
  });

  const categories = ['All', 'Antibiotics', 'Analgesics', 'Syrups', 'Cardiology', 'Antacids', 'Vitamins', 'Diabetes', 'Dermatology'];

  const lowCount = flattenedRows.filter(r => r.isLowStock || r.currentStock <= 10).length;
  const expiringCount = flattenedRows.filter(r => r.isExpiring).length;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Bar: Tabs & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
          <button
            onClick={() => setInventoryTab('current')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              inventoryTab === 'current'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5 text-primary-600" />
            <span>Current Stock</span>
            <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full font-mono">
              {flattenedRows.length}
            </span>
          </button>

          <button
            onClick={() => setInventoryTab('low')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              inventoryTab === 'low'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock</span>
            {lowCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                inventoryTab === 'low' ? 'bg-amber-700 text-white' : 'bg-amber-100 text-amber-800'
              }`}>
                {lowCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setInventoryTab('expiring')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              inventoryTab === 'expiring'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Expiring Soon</span>
            {expiringCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                inventoryTab === 'expiring' ? 'bg-rose-700 text-white' : 'bg-rose-100 text-rose-800'
              }`}>
                {expiringCount}
              </span>
            )}
          </button>
        </div>

        {/* Adjust Stock Button */}
        <button
          onClick={() => {
            setAdjustDefaultMedId(undefined);
            setIsAdjustModalOpen(true);
          }}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Adjust Stock</span>
        </button>
      </div>

      {/* Filter & Search Ribbon */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by drug name, batch, or rack..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs text-slate-400 font-semibold flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" /> Category:
          </span>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-4">Medicine Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Batch No</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4">Rack Location</th>
                <th className="p-4 text-center">Current Qty</th>
                <th className="p-4 text-right">MRP (₹)</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {finalFiltered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 text-sm">
                    No matching stock items found for the current filter.
                  </td>
                </tr>
              ) : (
                finalFiltered.map(row => {
                  const isCriticalExpiry = row.isExpiring;

                  return (
                    <tr 
                      key={`${row.medicineId}-${row.batchId}`}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCriticalExpiry ? 'bg-rose-50/20' : ''
                      }`}
                    >
                      {/* Medicine Name */}
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{row.medicineName}</div>
                        <div className="text-[11px] text-slate-500 font-normal">{row.genericName}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{row.unit}</span>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {row.category}
                        </span>
                      </td>

                      {/* Batch No */}
                      <td className="p-4 font-mono font-semibold text-slate-700">
                        {row.batchNo}
                      </td>

                      {/* Expiry Date (Highlighted in red if < 30 days) */}
                      <td className="p-4">
                        {isCriticalExpiry ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-bold">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{formatDate(row.expiryDate)}</span>
                            <span className="text-[10px] font-normal">({row.daysToExpiry}d left)</span>
                          </div>
                        ) : (
                          <span className="text-slate-700">{formatDate(row.expiryDate)}</span>
                        )}
                      </td>

                      {/* Rack Location */}
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-slate-600 font-mono">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{row.rackLocation}</span>
                        </div>
                      </td>

                      {/* Current Qty */}
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                          row.currentStock <= 10
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700 font-bold'
                        }`}>
                          {row.currentStock}
                        </span>
                      </td>

                      {/* MRP */}
                      <td className="p-4 text-right font-extrabold text-slate-900">
                        {formatCurrency(row.mrp)}
                      </td>

                      {/* Action: View Ledger Button */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setActiveLedgerMedicineId(row.medicineId)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-sky-50 hover:bg-primary-100 text-primary-700 rounded-xl text-xs font-bold transition-colors shadow-2xs"
                            title="View Stock Ledger History"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>View Ledger</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      <AdjustStockModal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        defaultMedicineId={adjustDefaultMedId}
      />
    </div>
  );
};
