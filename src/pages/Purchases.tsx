import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Filter, 
  CheckCircle, 
  Clock, 
  Truck, 
  Building2, 
  ArrowDownCircle, 
  Receipt,
  Search
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { CreatePurchaseOrderModal } from '../components/purchases/CreatePurchaseOrderModal';

export const Purchases: React.FC = () => {
  const { purchaseOrders, suppliers, receivePurchaseOrder } = usePharmacy();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [supplierFilter, setSupplierFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Received'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Flattened Combined PO layout: row per item or row per PO with item details
  // User spec: "Table (Combined PO layout): PO Number, Supplier, Order Date, Medicine, Batch, Qty, Cost, Status."
  interface FlattenedPORow {
    poId: string;
    poNumber: string;
    supplierName: string;
    orderDate: string;
    medicineName: string;
    batchNo: string;
    quantity: number;
    costPrice: number;
    itemTotalCost: number;
    status: 'Pending' | 'Received' | 'Cancelled';
    receivedDate?: string;
  }

  const flattenedRows: FlattenedPORow[] = [];

  purchaseOrders.forEach(po => {
    po.items.forEach(item => {
      flattenedRows.push({
        poId: po.id,
        poNumber: po.poNumber,
        supplierName: po.supplierName,
        orderDate: po.orderDate,
        medicineName: item.medicineName,
        batchNo: item.batchNo,
        quantity: item.quantity,
        costPrice: item.costPrice,
        itemTotalCost: item.costPrice * item.quantity,
        status: po.status,
        receivedDate: po.receivedDate
      });
    });
  });

  const filteredRows = flattenedRows.filter(row => {
    const matchesSupplier = supplierFilter === 'All' || row.supplierName === supplierFilter;
    const matchesStatus = statusFilter === 'All' || row.status === statusFilter;
    const matchesSearch = searchQuery.trim() === '' || 
      row.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.batchNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.supplierName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSupplier && matchesStatus && matchesSearch;
  });

  const pendingPOs = purchaseOrders.filter(p => p.status === 'Pending');

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Purchase Orders & Inward Stock</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Procure medicines from pharmaceutical distributors and receive them directly into inventory
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold shadow-md shadow-primary-500/20 transition-all active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Purchase Order</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search PO#, medicine, or batch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Filter by Supplier */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 font-semibold">Supplier:</span>
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="All">All Suppliers</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Filter by Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 font-semibold">Status:</span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(['All', 'Pending', 'Received'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Table: Combined PO layout */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-4">PO Number</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Order Date</th>
                <th className="p-4">Medicine</th>
                <th className="p-4">Batch No</th>
                <th className="p-4 text-center">Qty</th>
                <th className="p-4 text-right">Cost (₹)</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Inward Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 text-sm">
                    No purchase order items match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => {
                  const isPending = row.status === 'Pending';

                  return (
                    <tr key={`${row.poId}-${row.batchNo}-${idx}`} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-bold text-primary-700">
                        {row.poNumber}
                      </td>
                      <td className="p-4 font-bold text-slate-800">
                        {row.supplierName}
                      </td>
                      <td className="p-4 text-slate-600">
                        {formatDate(row.orderDate)}
                      </td>
                      <td className="p-4 font-bold text-slate-900">
                        {row.medicineName}
                      </td>
                      <td className="p-4 font-mono text-slate-700">
                        {row.batchNo}
                      </td>
                      <td className="p-4 text-center font-extrabold text-slate-900">
                        {row.quantity}
                      </td>
                      <td className="p-4 text-right font-extrabold text-slate-900">
                        {formatCurrency(row.itemTotalCost)}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          @{row.costPrice.toFixed(2)}/unit
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isPending
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {isPending ? <Clock className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                          {row.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {isPending ? (
                          <button
                            onClick={() => receivePurchaseOrder(row.poId)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95"
                            title="Receive goods and credit to Inventory stock & ledger"
                          >
                            <ArrowDownCircle className="w-3.5 h-3.5" />
                            <span>Receive Stock</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                            Added to Stock
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Purchase Order Modal */}
      <CreatePurchaseOrderModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};
