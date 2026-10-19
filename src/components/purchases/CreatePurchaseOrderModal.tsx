import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Plus, Trash2, ShoppingCart } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { PurchaseOrderItem } from '../../types/pharmacy';
import { formatCurrency } from '../../utils/formatters';

interface CreatePurchaseOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreatePurchaseOrderModal: React.FC<CreatePurchaseOrderModalProps> = ({
  isOpen,
  onClose
}) => {
  const { suppliers, medicines, createPurchaseOrder } = usePharmacy();

  const [supplierId, setSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [items, setItems] = useState<PurchaseOrderItem[]>([
    {
      medicineId: medicines[0]?.id || 'MED-001',
      medicineName: medicines[0]?.name || 'Augmentin 625 Duo',
      batchNo: `POB-${Math.floor(1000 + Math.random() * 9000)}`,
      expiryDate: '2028-06-30',
      quantity: 50,
      costPrice: 175,
      mrp: 220,
      rackLocation: 'Rack A-01'
    }
  ]);

  const handleAddItem = () => {
    const med = medicines[0];
    const newItem: PurchaseOrderItem = {
      medicineId: med?.id || 'MED-001',
      medicineName: med?.name || '',
      batchNo: `POB-${Math.floor(1000 + Math.random() * 9000)}`,
      expiryDate: '2028-06-30',
      quantity: 50,
      costPrice: 100,
      mrp: 140,
      rackLocation: 'Rack A-01'
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof PurchaseOrderItem, value: any) => {
    const updated = [...items];
    if (field === 'medicineId') {
      const selectedMed = medicines.find(m => m.id === value);
      if (selectedMed) {
        updated[index].medicineId = selectedMed.id;
        updated[index].medicineName = selectedMed.name;
        if (selectedMed.batches.length > 0) {
          updated[index].mrp = selectedMed.batches[0].mrp;
          updated[index].costPrice = selectedMed.batches[0].costPrice;
          updated[index].rackLocation = selectedMed.batches[0].rackLocation;
        }
      }
    } else {
      (updated[index] as any)[field] = value;
    }
    setItems(updated);
  };

  const totalCost = items.reduce((sum, item) => sum + (item.costPrice * item.quantity), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || items.length === 0) return;
    createPurchaseOrder(supplierId, items);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Purchase Order (PO)"
      subtitle="Issue an order for incoming medicines to authorized pharmaceutical distributors."
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Distributor / Supplier</label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
            required
          >
            {suppliers.map(sup => (
              <option key={sup.id} value={sup.id}>
                {sup.name} (GSTIN: {sup.gstin})
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Multi-row table */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-700">Order Items ({items.length})</label>
            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Medicine Row
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto max-h-72">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold sticky top-0">
                  <tr>
                    <th className="p-2.5">Medicine</th>
                    <th className="p-2.5">New Batch No</th>
                    <th className="p-2.5">Expiry Date</th>
                    <th className="p-2.5 text-center">Qty</th>
                    <th className="p-2.5 text-right">Cost (₹)</th>
                    <th className="p-2.5 text-right">MRP (₹)</th>
                    <th className="p-2.5 text-right">Total (₹)</th>
                    <th className="p-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-2 min-w-[180px]">
                        <select
                          value={item.medicineId}
                          onChange={(e) => handleItemChange(idx, 'medicineId', e.target.value)}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                        >
                          {medicines.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 min-w-[110px]">
                        <input
                          type="text"
                          value={item.batchNo}
                          onChange={(e) => handleItemChange(idx, 'batchNo', e.target.value)}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                          required
                        />
                      </td>
                      <td className="p-2 min-w-[130px]">
                        <input
                          type="date"
                          value={item.expiryDate}
                          onChange={(e) => handleItemChange(idx, 'expiryDate', e.target.value)}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                          required
                        />
                      </td>
                      <td className="p-2 w-20">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs text-center font-bold"
                          required
                        />
                      </td>
                      <td className="p-2 w-24">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={item.costPrice}
                          onChange={(e) => handleItemChange(idx, 'costPrice', parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs text-right font-medium"
                          required
                        />
                      </td>
                      <td className="p-2 w-24">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={item.mrp}
                          onChange={(e) => handleItemChange(idx, 'mrp', parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs text-right font-medium"
                          required
                        />
                      </td>
                      <td className="p-2 text-right font-bold text-slate-800">
                        {formatCurrency(item.costPrice * item.quantity)}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          disabled={items.length <= 1}
                          className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 disabled:hover:text-slate-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* PO Summary & Submit */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Total Purchase Cost (Estimated)</span>
            <p className="text-xl font-black text-slate-900">{formatCurrency(totalCost)}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
            >
              <ShoppingCart className="w-4 h-4" /> Save as Pending PO
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
